import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PROGRAM_IDS } from '../data/programRegistry';
import { api } from '../lib/api';
import {
  emptyDoc,
  hasNews,
  mergeDocs,
  moveCourse,
  patchCourses,
  resetDoc,
  sanitizeDoc,
  toOverrides,
  toSelections,
} from '../lib/doc';
import {
  isDocKey,
  isPending,
  LOCAL_NS,
  readAllDocs,
  readDoc,
  readProgram,
  setPending,
  writeDoc,
  writeProgram,
} from '../lib/storage';

const SAVE_DELAY = 800;
const RETRY_MIN = 15_000;
const RETRY_MAX = 300_000;

const validProgram = (ns) => {
  const id = readProgram(ns)?.id;
  return PROGRAM_IDS.includes(id) ? id : null;
};

/**
 * Seçili bölüm ve notları.
 *
 * Her değişiklik önce cihaza yazılır; giriş yapılmışsa ardından sunucuyla
 * birleştirilir. Sunucu kapalıysa değişiklikler "bekliyor" işaretiyle cihazda
 * durur, bağlantı gelince kendiliğinden gönderilir.
 *
 * status: 'device' (giriş yok) | 'syncing' | 'synced' | 'waiting' | 'expired'
 */
export function useGrades({ user, expired, markExpired }) {
  const ns = user?.id ?? LOCAL_NS;
  const userId = user?.id;

  const [programId, setProgramId] = useState(() => validProgram(ns));
  const [doc, setDoc] = useState(() => (programId ? readDoc(ns, programId) : emptyDoc()));
  const [status, setStatus] = useState(userId ? 'syncing' : 'device');
  const [storageFull, setStorageFull] = useState(false);

  const timer = useRef(null);
  const retryDelay = useRef(RETRY_MIN);
  const running = useRef(false);
  const syncRef = useRef(() => {});

  const reload = useCallback(() => {
    const id = validProgram(ns);
    setProgramId(id);
    setDoc(id ? readDoc(ns, id) : emptyDoc());
  }, [ns]);

  const schedule = useCallback((delay) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => syncRef.current(), delay);
  }, []);

  // ── Sunucuyla birleştirme ──
  useEffect(() => {
    let active = true;
    reload();

    if (!userId) {
      setStatus('device');
      syncRef.current = () => {};
      return undefined;
    }
    if (expired) {
      setStatus('expired');
      syncRef.current = () => {};
      return undefined;
    }

    const sync = async () => {
      if (running.current) return schedule(SAVE_DELAY);
      running.current = true;
      setStatus('syncing');
      try {
        const pending = isPending(ns);
        const remote = await api('/sync', {
          body: pending ? { docs: readAllDocs(ns), program: readProgram(ns) } : {},
        });
        if (!active) return undefined;

        let news = false;
        for (const [id, raw] of Object.entries(remote.docs)) {
          const server = sanitizeDoc(raw);
          // Cihaz, istek sürerken değişmiş olabilir; en güncel hali tekrar okunur
          const local = readDoc(ns, id);
          news ||= hasNews(local, server);
          writeDoc(ns, id, mergeDocs(local, server));
        }
        for (const [id, local] of Object.entries(readAllDocs(ns))) {
          if (!remote.docs[id]) news ||= hasNews(local, emptyDoc());
        }
        const localProgram = readProgram(ns);
        if (remote.program && remote.program.t >= (localProgram?.t ?? 0)) writeProgram(ns, remote.program);
        else if (localProgram) news = true;

        setPending(ns, news);
        reload();
        retryDelay.current = RETRY_MIN;
        if (news) {
          schedule(SAVE_DELAY);
        } else {
          setStatus('synced');
        }
      } catch (err) {
        if (!active) return undefined;
        if (err.kind === 'expired') {
          markExpired();
          return undefined;
        }
        setStatus('waiting');
        schedule(retryDelay.current);
        retryDelay.current = Math.min(retryDelay.current * 2, RETRY_MAX);
      } finally {
        running.current = false;
      }
      return undefined;
    };

    syncRef.current = sync;
    sync();

    const wake = () => {
      if (document.visibilityState !== 'visible') return;
      retryDelay.current = RETRY_MIN;
      schedule(0);
    };
    window.addEventListener('online', wake);
    document.addEventListener('visibilitychange', wake);
    return () => {
      active = false;
      clearTimeout(timer.current);
      window.removeEventListener('online', wake);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [userId, ns, expired, markExpired, reload, schedule]);

  // ── Başka sekmede yapılan değişiklikler ──
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === null || isDocKey(e.key, ns, programId)) reload();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [ns, programId, reload]);

  const afterWrite = useCallback(
    (ok) => {
      setStorageFull(!ok);
      if (!userId) return;
      setPending(ns, true);
      if (!expired) schedule(SAVE_DELAY);
    },
    [ns, userId, expired, schedule],
  );

  const update = useCallback(
    (change) => {
      // `doc` yerine cihazdaki kopyayla birleştir: diğer sekmenin yazdığı kaybolmasın
      const next = change(mergeDocs(doc, readDoc(ns, programId)));
      setDoc(next);
      afterWrite(writeDoc(ns, programId, next));
    },
    [doc, ns, programId, afterWrite],
  );

  const setProgram = useCallback(
    (id) => {
      const t = Math.max(Date.now(), (readProgram(ns)?.t ?? 0) + 1);
      const ok = writeProgram(ns, { id, t });
      setProgramId(id);
      setDoc(readDoc(ns, id));
      afterWrite(ok);
    },
    [ns, afterWrite],
  );

  return {
    programId,
    setProgram,
    selections: useMemo(() => toSelections(doc), [doc]),
    overrides: useMemo(() => toOverrides(doc), [doc]),
    patch: useCallback((patches) => update((d) => patchCourses(d, patches)), [update]),
    move: useCallback((id, from, to) => update((d) => moveCourse(d, id, from, to)), [update]),
    undoMove: useCallback(
      (id) => update((d) => (d.m[id] ? moveCourse(d, id, d.m[id].from, null) : d)),
      [update],
    ),
    reset: useCallback(() => update((d) => resetDoc(d)), [update]),
    reload,
    requestSync: useCallback(() => schedule(0), [schedule]),
    status,
    storageFull,
  };
}
