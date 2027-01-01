/**
 * Ham müfredat JSON'unu { [yarıyıl]: [ders] } yapısına çevirir.
 * Hazırlık (yarıyıl 0) dahil edilmez.
 *
 * Müfredatta aynı ders kodu bazen birbirinden farklı derslerde kullanılıyor
 * (örn. KIMU3028). Bu yüzden her dersin ayrıca bir `id`si var: kodun ilk
 * geçtiği ders kodu aynen kullanır (eski kayıtlarla uyumlu), aynı kodu taşıyan
 * farklı adlı dersler "KOD#2" gibi bir id alır.
 */
export function buildCurriculum(raw) {
  const namesByCode = new Map();
  const curriculum = {};

  for (const sem of raw.yariyillar) {
    if (sem.yariyil_no === 0) continue;
    const seen = new Set();
    curriculum[sem.yariyil_no] = [];

    for (const d of sem.dersler) {
      const names = namesByCode.get(d.ders_kodu) ?? [];
      let index = names.indexOf(d.ders_adi);
      if (index === -1) {
        index = names.length;
        namesByCode.set(d.ders_kodu, [...names, d.ders_adi]);
      }
      const id = index === 0 ? d.ders_kodu : `${d.ders_kodu}#${index + 1}`;
      if (seen.has(id)) continue; // aynı dönemde birebir tekrar
      seen.add(id);

      curriculum[sem.yariyil_no].push({
        id,
        name: d.ders_adi,
        code: d.ders_kodu,
        type: d.tip,
        category: d.ders_turu,
        T: d.T,
        U: d.U,
        L: d.L,
        TK: d.TK,
        AKTS: d.AKTS,
      });
    }
  }
  return curriculum;
}

/** Taşınan dersler uygulanmış müfredat. Taşınan derste `movedFrom` dolu olur. */
export function applyOverrides(curriculum, overrides) {
  const result = {};
  for (const sem of Object.keys(curriculum)) result[sem] = [];

  const moved = [];
  for (const [semKey, courses] of Object.entries(curriculum)) {
    const sem = Number(semKey);
    for (const course of courses) {
      const ov = overrides[course.id];
      if (!ov || !result[ov.targetSemester]) {
        result[sem].push(course);
      } else if (sem === ov.originalSemester) {
        moved.push([ov.targetSemester, { ...course, movedFrom: sem }]);
      }
    }
  }
  for (const [sem, course] of moved) result[sem].push(course);
  return result;
}
