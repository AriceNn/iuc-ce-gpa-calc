/* ══════════════════════════════════════════════════════
   Cihazdaki kayıtlar. Uygulamanın tek veri kaynağı burasıdır;
   hiçbir şey sunucuya gönderilmez.
   ══════════════════════════════════════════════════════ */

import { fromLegacy, mergeDocs, restoreDoc, sanitizeDoc } from './doc.js';

const PREFIX = 'iuc';
const LEGACY_DONE = `${PREFIX}:legacy-imported`;
const ACCOUNT_DONE = `${PREFIX}:account-imported`;
const ACCOUNT_USER = `${PREFIX}:user`;
// "local": hesaplı sürümden kalan ad, mevcut kayıtlar okunabilsin diye değişmedi
const DOC_PREFIX = `${PREFIX}:doc:local:`;
const PROGRAM_KEY = `${PREFIX}:program:local`;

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
export const isDocKey = (key, programId) => key === DOC_PREFIX + programId;
export const readDoc = (programId) => sanitizeDoc(readJson(DOC_PREFIX + programId));
export const writeDoc = (programId, doc) => writeJson(DOC_PREFIX + programId, doc);

function readAllDocs() {
  return Object.fromEntries(
    keysWith(DOC_PREFIX).map((k) => [k.slice(DOC_PREFIX.length), sanitizeDoc(readJson(k))]),
  );
}

// ── Seçili bölüm: { id, t } ──
export const readProgram = () => readJson(PROGRAM_KEY);
export const writeProgram = (pref) => writeJson(PROGRAM_KEY, pref);

/**
 * Hesaplı sürümde giriş yapılmış cihazdaki notları hesapsız kayda ekler.
 * Açık oturum yoksa ve cihazı birden fazla hesap kullandıysa dokunmaz.
 * Hesap kayıtları silinmez.
 */
export function importAccountData(programIds) {
  if (localStorage.getItem(ACCOUNT_DONE)) return;

  const accounts = new Map();
  for (const key of keysWith(`${PREFIX}:doc:`)) {
    const programId = programIds.find((id) => key.endsWith(`:${id}`));
    if (!programId || key.startsWith(DOC_PREFIX)) continue;
    const owner = key.slice(`${PREFIX}:doc:`.length, -(programId.length + 1));
    accounts.set(owner, { ...accounts.get(owner), [programId]: sanitizeDoc(readJson(key)) });
  }

  const signedIn = readJson(ACCOUNT_USER)?.id;
  const owner = signedIn ?? (accounts.size === 1 ? [...accounts.keys()][0] : null);
  let ok = true;
  if (owner) {
    for (const [programId, doc] of Object.entries(accounts.get(owner) ?? {})) {
      // r: 0 → bir taraftaki eski sıfırlama diğer taraftaki notları silmesin
      const merged = mergeDocs({ ...readDoc(programId), r: 0 }, { ...doc, r: 0 });
      ok = writeDoc(programId, merged) && ok;
    }
    const pref = readJson(`${PREFIX}:program:${owner}`);
    if (programIds.includes(pref?.id) && pref.t >= (readProgram()?.t ?? 0)) writeProgram(pref);
  }
  if (ok) writeJson(ACCOUNT_DONE, 1);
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
      writeDoc(programId, mergeDocs(readDoc(programId), doc));
    }
    const active = localStorage.getItem(`pref-program-${owner}`);
    const id = programIds.includes(active) ? active : Object.keys(docs)[0];
    if (!readProgram()) writeProgram({ id, t: 1 });
  }
  writeJson(LEGACY_DONE, 1);
}

// ── Yedek dosyası ──
export function exportBackup() {
  return { app: 'iuc-gpa', version: 1, program: readProgram(), docs: readAllDocs() };
}

/** @returns {number} içe aktarılan bölüm sayısı */
export function importBackup(data, programIds) {
  if (data?.app !== 'iuc-gpa' || typeof data.docs !== 'object' || data.docs === null) {
    throw new Error('Bu dosya bir İÜC GPA yedeği değil.');
  }
  let count = 0;
  for (const [programId, raw] of Object.entries(data.docs)) {
    if (!programIds.includes(programId)) continue;
    writeDoc(programId, restoreDoc(readDoc(programId), sanitizeDoc(raw)));
    count += 1;
  }
  if (!readProgram() && programIds.includes(data.program?.id)) {
    writeProgram({ id: data.program.id, t: Date.now() });
  }
  return count;
}
