/* ══════════════════════════════════════════════════════
   Cihazdaki kayıtlar. Uygulamanın asıl veri kaynağı burasıdır;
   sunucu yalnızca bu kayıtların eşitlenen bir kopyasını tutar.
   `ns`: girişsiz kullanımda "local", girişliyken kullanıcı id'si.
   ══════════════════════════════════════════════════════ */

import { fromLegacy, mergeDocs, restoreDoc, sanitizeDoc } from './doc.js';

export const LOCAL_NS = 'local';
const PREFIX = 'iuc';
const LEGACY_DONE = `${PREFIX}:legacy-imported`;

const docPrefix = (ns) => `${PREFIX}:doc:${ns}:`;
const prefKey = (ns) => `${PREFIX}:program:${ns}`;
const pendingKey = (ns) => `${PREFIX}:pending:${ns}`;

export function readJson(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

/** Depolama dolu ya da kapalıysa false döner. */
export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function keysWith(prefix) {
  return Object.keys(localStorage).filter((k) => k.startsWith(prefix));
}

// ── Not belgeleri ──
export const isDocKey = (key, ns, programId) => key === docPrefix(ns) + programId;
export const readDoc = (ns, programId) => sanitizeDoc(readJson(docPrefix(ns) + programId));
export const writeDoc = (ns, programId, doc) => writeJson(docPrefix(ns) + programId, doc);

export function readAllDocs(ns) {
  const prefix = docPrefix(ns);
  return Object.fromEntries(keysWith(prefix).map((k) => [k.slice(prefix.length), sanitizeDoc(readJson(k))]));
}

// ── Seçili bölüm: { id, t } ──
export const readProgram = (ns) => readJson(prefKey(ns));
export const writeProgram = (ns, pref) => writeJson(prefKey(ns), pref);

// ── Sunucuya henüz ulaşmamış değişiklik işareti ──
export const isPending = (ns) => localStorage.getItem(pendingKey(ns)) === '1';
export function setPending(ns, value) {
  if (value) writeJson(pendingKey(ns), 1);
  else localStorage.removeItem(pendingKey(ns));
}

/** Giriş yapılınca cihazdaki hesapsız kayıtları hesaba katar. */
export function adoptLocalData(ns) {
  const docs = readAllDocs(LOCAL_NS);
  const pref = readProgram(LOCAL_NS);
  for (const [programId, doc] of Object.entries(docs)) {
    // r: 0 → hesapsızken yapılan bir sıfırlama, hesaptaki notları silmesin
    if (writeDoc(ns, programId, mergeDocs(readDoc(ns, programId), { ...doc, r: 0 }))) {
      localStorage.removeItem(docPrefix(LOCAL_NS) + programId);
    }
  }
  if (pref && (readProgram(ns)?.t ?? 0) < pref.t) writeProgram(ns, pref);
  localStorage.removeItem(prefKey(LOCAL_NS));
  if (Object.keys(docs).length > 0 || pref) setPending(ns, true);
}

export function clearNamespace(ns) {
  for (const key of keysWith(docPrefix(ns))) localStorage.removeItem(key);
  localStorage.removeItem(prefKey(ns));
  localStorage.removeItem(pendingKey(ns));
}

/**
 * Appwrite'lı eski sürümün bu cihazda bıraktığı notları devralır.
 * Cihazı birden fazla hesap kullandıysa notlar karışmasın diye dokunmaz.
 * Eski anahtarlar silinmez.
 */
export function importLegacy(programIds) {
  if (localStorage.getItem(LEGACY_DONE)) return;

  const owners = new Map();
  for (const key of keysWith('gpa-v2-')) {
    const programId = programIds.find((id) => key.endsWith(`-${id}`));
    if (!programId) continue;
    const owner = key.slice('gpa-v2-'.length, -(programId.length + 1));
    const selections = readJson(key);
    if (!selections || Object.keys(selections).length === 0) continue;
    const doc = fromLegacy(selections, readJson(`overrides-v2-${owner}-${programId}`));
    owners.set(owner, { ...owners.get(owner), [programId]: doc });
  }

  if (owners.size === 1) {
    const [[owner, docs]] = owners;
    for (const [programId, doc] of Object.entries(docs)) {
      writeDoc(LOCAL_NS, programId, mergeDocs(readDoc(LOCAL_NS, programId), doc));
    }
    const active = localStorage.getItem(`pref-program-${owner}`);
    const id = programIds.includes(active) ? active : Object.keys(docs)[0];
    if (!readProgram(LOCAL_NS)) writeProgram(LOCAL_NS, { id, t: 1 });
  }
  writeJson(LEGACY_DONE, 1);
}

// ── Yedek dosyası ──
export function exportBackup(ns) {
  return { app: 'iuc-gpa', version: 1, program: readProgram(ns), docs: readAllDocs(ns) };
}

/** @returns {number} içe aktarılan bölüm sayısı */
export function importBackup(ns, data, programIds) {
  if (data?.app !== 'iuc-gpa' || typeof data.docs !== 'object' || data.docs === null) {
    throw new Error('Bu dosya bir İÜC GPA yedeği değil.');
  }
  let count = 0;
  for (const [programId, raw] of Object.entries(data.docs)) {
    if (!programIds.includes(programId)) continue;
    writeDoc(ns, programId, restoreDoc(readDoc(ns, programId), sanitizeDoc(raw)));
    count += 1;
  }
  if (!readProgram(ns) && programIds.includes(data.program?.id)) {
    writeProgram(ns, { id: data.program.id, t: Date.now() });
  }
  setPending(ns, true);
  return count;
}
