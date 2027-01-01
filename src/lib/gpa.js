import { GRADE_MAP } from '../data/gradeMap.js';

export const EMPTY_SELECTION = Object.freeze({ selected: false, grade: '' });

/** Kredisiz derslere yalnızca G / M / K verilebilir. */
export const PASS_FAIL_GRADES = ['G', 'M', 'K'];
export const LETTER_GRADES = ['AA', 'BA', 'BB', 'CB', 'CC', 'DC', 'DD', 'FD', 'FF'];

export function allowedGrades(course) {
  return course.TK === 0 ? PASS_FAIL_GRADES : [...LETTER_GRADES, ...PASS_FAIL_GRADES];
}

/**
 * Seçili derslerin istatistikleri.
 * G, M ve kredisiz dersler toplamlara girer, ortalamaya girmez.
 * @param {'akts'|'kredi'} system
 */
export function computeStats(courses, selections, system) {
  let weighted = 0;
  let weight = 0;
  let akts = 0;
  let credits = 0;
  let selected = 0;
  let graded = 0;
  const seen = new Set();

  for (const course of courses) {
    if (seen.has(course.id)) continue;
    seen.add(course.id);

    const sel = selections[course.id];
    if (!sel?.selected) continue;
    selected += 1;
    akts += course.AKTS;
    credits += course.TK;

    const point = sel.grade ? GRADE_MAP[sel.grade]?.point : null;
    if (point != null && course.TK > 0) {
      const w = system === 'kredi' ? course.TK : course.AKTS;
      weighted += w * point;
      weight += w;
      graded += 1;
    }
  }
  return { gpa: weight > 0 ? weighted / weight : 0, akts, credits, selected, graded };
}

export function gpaLabel(gpa) {
  if (gpa >= 3.5) return 'Yüksek Onur';
  if (gpa >= 3.0) return 'Onur Öğrencisi';
  if (gpa >= 2.5) return 'Başarılı';
  if (gpa >= 2.0) return 'Orta';
  if (gpa >= 1.5) return 'Koşullu';
  if (gpa >= 1.0) return 'Düşük';
  return 'Başarısız';
}
