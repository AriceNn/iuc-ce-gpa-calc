/* ══════════════════════════════════════════════════════
   Not belgesi — bir bölüme ait tüm seçim ve taşımalar.

   Hem tarayıcıda hem sunucuda kullanılır. Her kaydın kendi zaman
   damgası (t) vardır; iki kopya birleştirilirken ders bazında en yeni
   kayıt kazanır. Birleştirme sırası sonucu değiştirmez, bu yüzden
   cihazlar çevrimdışı çalışıp sonradan güvenle eşitlenebilir.

   { r: sıfırlama zamanı,
     c: { [dersId]: { s: seçili mi, g: harf notu, t } },
     m: { [dersId]: { from, to, t } } }   // to: null → taşıma geri alındı
   ══════════════════════════════════════════════════════ */

import { GRADE_MAP } from '../data/gradeMap.js';

const MAX_ENTRIES = 1000;
const MAX_TIME = 8.64e15;

export const emptyDoc = () => ({ r: 0, c: {}, m: {} });

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isTime = (v) => Number.isFinite(v) && v >= 0 && v <= MAX_TIME;
const isSemester = (v) => Number.isInteger(v) && v >= 0 && v <= 20;
const isId = (v) => v.length > 0 && v.length <= 64 && v !== '__proto__';

/** Dışarıdan gelen veriyi (ağ, yedek dosyası, localStorage) güvenli hale getirir. */
export function sanitizeDoc(raw) {
  const doc = emptyDoc();
  if (!isObject(raw)) return doc;
  if (isTime(raw.r)) doc.r = raw.r;

  if (isObject(raw.c)) {
    for (const [id, e] of Object.entries(raw.c).slice(0, MAX_ENTRIES)) {
      if (!isId(id) || !isObject(e) || !isTime(e.t) || e.t <= doc.r) continue;
      const g = typeof e.g === 'string' && Object.hasOwn(GRADE_MAP, e.g) ? e.g : '';
      doc.c[id] = { s: e.s === true, g, t: e.t };
    }
  }
  if (isObject(raw.m)) {
    for (const [id, e] of Object.entries(raw.m).slice(0, MAX_ENTRIES)) {
      if (!isId(id) || !isObject(e) || !isTime(e.t) || e.t <= doc.r) continue;
      if (!isSemester(e.from) || !(e.to === null || isSemester(e.to))) continue;
      doc.m[id] = { from: e.from, to: e.to, t: e.t };
    }
  }
  return doc;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function newer(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (a.t !== b.t) return a.t > b.t ? a : b;
  // Eşit zaman: iki cihaz da aynı sonuca varsın diye sabit bir kural
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

function mergeMap(a, b, resetAt) {
  const out = {};
  for (const id of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
    const win = newer(a[id], b[id]);
    if (win.t > resetAt) out[id] = win;
  }
  return out;
}

export function mergeDocs(a, b) {
  const r = Math.max(a.r, b.r);
  return { r, c: mergeMap(a.c, b.c, r), m: mergeMap(a.m, b.m, r) };
}

/** `local` içinde `remote`'un henüz bilmediği bir değişiklik var mı? */
export function hasNews(local, remote) {
  return !same(mergeDocs(local, remote), mergeDocs(remote, remote));
}

/** Cihaz saati geride olsa bile yeni kayıt her zaman eskisini geçer. */
function nextTime(doc, entry, now) {
  return Math.max(now, doc.r + 1, (entry?.t ?? 0) + 1);
}

/** patches: { [dersId]: { s?, g? } } */
export function patchCourses(doc, patches, now = Date.now()) {
  const c = { ...doc.c };
  for (const [id, patch] of Object.entries(patches)) {
    const cur = c[id];
    c[id] = { s: cur?.s ?? false, g: cur?.g ?? '', ...patch, t: nextTime(doc, cur, now) };
  }
  return { ...doc, c };
}

export function moveCourse(doc, id, from, to, now = Date.now()) {
  const target = to === from ? null : to;
  return { ...doc, m: { ...doc.m, [id]: { from, to: target, t: nextTime(doc, doc.m[id], now) } } };
}

export function resetDoc(doc, now = Date.now()) {
  const times = [...Object.values(doc.c), ...Object.values(doc.m)].map((e) => e.t);
  return { ...emptyDoc(), r: Math.max(now, doc.r + 1, ...times) };
}

/** Yedekteki kayıtları yeni yapılmış değişiklik gibi uygular (arada sıfırlama olsa da geri gelirler). */
export function restoreDoc(doc, backup, now = Date.now()) {
  const c = { ...doc.c };
  const m = { ...doc.m };
  for (const [id, e] of Object.entries(backup.c)) c[id] = { ...e, t: nextTime(doc, doc.c[id], now) };
  for (const [id, e] of Object.entries(backup.m)) m[id] = { ...e, t: nextTime(doc, doc.m[id], now) };
  return { ...doc, c, m };
}

export function toSelections(doc) {
  const out = {};
  for (const [id, e] of Object.entries(doc.c)) out[id] = { selected: e.s, grade: e.g };
  return out;
}

export function toOverrides(doc) {
  const out = {};
  for (const [id, e] of Object.entries(doc.m)) {
    if (e.to !== null) out[id] = { originalSemester: e.from, targetSemester: e.to };
  }
  return out;
}

/** Eski sürümün { selections, overrides } biçimini belgeye çevirir. */
export function fromLegacy(selections, overrides) {
  const doc = emptyDoc();
  // t = 1: yeni sürümde yapılan her değişiklik eski kaydı geçer
  for (const [id, e] of Object.entries(isObject(selections) ? selections : {})) {
    if (isObject(e) && (e.selected || e.grade)) doc.c[id] = { s: Boolean(e.selected), g: e.grade || '', t: 1 };
  }
  for (const [id, e] of Object.entries(isObject(overrides) ? overrides : {})) {
    if (isObject(e)) doc.m[id] = { from: e.originalSemester, to: e.targetSemester, t: 1 };
  }
  return sanitizeDoc(doc);
}
