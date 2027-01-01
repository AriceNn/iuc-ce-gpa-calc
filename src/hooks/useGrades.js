import { useCallback, useEffect, useMemo, useState } from 'react';
import { PROGRAM_IDS } from '../data/programRegistry';
import { emptyDoc, mergeDocs, moveCourse, patchCourses, resetDoc, toOverrides, toSelections } from '../lib/doc';
import { isDocKey, readDoc, readProgram, writeDoc, writeProgram } from '../lib/storage';

const validProgram = () => {
  const id = readProgram()?.id;
  return PROGRAM_IDS.includes(id) ? id : null;
};

/** Seçili bölüm ve notları. Her değişiklik anında cihaza yazılır. */
export function useGrades() {
  const [programId, setProgramId] = useState(validProgram);
  const [doc, setDoc] = useState(() => (programId ? readDoc(programId) : emptyDoc()));
  const [storageFull, setStorageFull] = useState(false);

  const reload = useCallback(() => {
    const id = validProgram();
    setProgramId(id);
    setDoc(id ? readDoc(id) : emptyDoc());
  }, []);

  // Başka sekmede yapılan değişiklikler
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === null || isDocKey(e.key, programId)) reload();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [programId, reload]);

  const update = useCallback(
    (change) => {
      // Cihazdaki kopyayla birleştir: diğer sekmenin yazdığı kaybolmasın
      const next = change(mergeDocs(doc, readDoc(programId)));
      setDoc(next);
      setStorageFull(!writeDoc(programId, next));
    },
    [doc, programId],
  );

  const setProgram = useCallback((id) => {
    setStorageFull(!writeProgram({ id, t: Date.now() }));
    setProgramId(id);
    setDoc(readDoc(id));
  }, []);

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
    storageFull,
  };
}
