import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { applyOverrides, buildCurriculum } from '../src/lib/curriculum.js';
import { allowedGrades, computeStats } from '../src/lib/gpa.js';
import { fold } from '../src/lib/text.js';

const DIR = new URL('../src/data/programOutputJson/', import.meta.url);
const load = (name) => JSON.parse(readFileSync(new URL(name, DIR), 'utf8'));
const sel = (grades) => Object.fromEntries(Object.entries(grades).map(([id, grade]) => [id, { selected: true, grade }]));

const courses = [
  { id: 'A', TK: 5, AKTS: 6 },
  { id: 'B', TK: 3, AKTS: 2 },
  { id: 'S', TK: 0, AKTS: 4 },
];

test('ağırlık AKTS veya kredi olabilir', () => {
  const s = sel({ A: 'AA', B: 'CC' });
  assert.equal(computeStats(courses, s, 'akts').gpa, (6 * 4 + 2 * 2) / 8);
  assert.equal(computeStats(courses, s, 'kredi').gpa, (5 * 4 + 3 * 2) / 8);
});

test('G, M ve kredisiz ders toplama girer, ortalamaya girmez; K sıfır sayılır', () => {
  const pass = computeStats(courses, sel({ A: 'BB', B: 'G', S: 'K' }), 'akts');
  assert.deepEqual(pass, { gpa: 3, akts: 12, credits: 8, selected: 3, graded: 1 });
  assert.equal(computeStats(courses, sel({ A: 'BB', B: 'K' }), 'akts').gpa, 18 / 8);
});

test('seçimi kaldırılan dersin notu sayılmaz', () => {
  assert.equal(computeStats(courses, { A: { selected: false, grade: 'AA' } }, 'akts').graded, 0);
});

test('kredisiz derse yalnızca G, M, K verilebilir', () => {
  assert.deepEqual(allowedGrades(courses[2]), ['G', 'M', 'K']);
  assert.equal(allowedGrades(courses[0]).length, 12);
});

test('aynı kodu taşıyan farklı dersler ayrı sayılır', () => {
  const c = buildCurriculum(load('Chemical_Engineering_Program.json'));
  const all = Object.values(c).flat().filter((x) => x.code === 'KIMU3028');
  assert.deepEqual(all.map((x) => x.id), ['KIMU3028', 'KIMU3028#2']);
  const stats = computeStats(all, sel({ KIMU3028: 'AA', 'KIMU3028#2': 'CC' }), 'akts');
  assert.equal(stats.selected, 2);
  assert.equal(stats.gpa, (3 * 4 + 4 * 2) / 7);
});

test('tüm müfredatlarda dönem içi id tekrarı ve hazırlık dönemi yok', () => {
  const files = readdirSync(DIR);
  assert.equal(files.length, 24);
  for (const file of files) {
    const c = buildCurriculum(load(file));
    assert.equal(c[0], undefined);
    for (const list of Object.values(c)) {
      assert.ok(list.length > 0, file);
      assert.equal(new Set(list.map((x) => x.id)).size, list.length, file);
    }
  }
});

test('taşınan ders yalnızca hedef dönemde görünür, genel ortalama değişmez', () => {
  const c = buildCurriculum(load('Computer_Engineering_Program.json'));
  const moved = applyOverrides(c, { BIMU1059: { originalSemester: 1, targetSemester: 3 } });
  assert.ok(!moved[1].some((x) => x.id === 'BIMU1059'));
  assert.equal(moved[3].at(-1).movedFrom, 1);
  const s = sel({ BIMU1059: 'BB', BIMU1017: 'AA' });
  assert.deepEqual(
    computeStats(Object.values(moved).flat(), s, 'akts'),
    computeStats(Object.values(c).flat(), s, 'akts'),
  );
});

test('arama Türkçe büyük/küçük harfe takılmaz', () => {
  assert.equal(fold('BİLGİSAYAR MÜHENDİSLİĞİ'), fold('bilgisayar  muhendisligi'));
  assert.ok(fold('ELECTROCHEMİSTRY').includes(fold('electrochemistry')));
  assert.ok(fold('DISCRETE MATHEMATICS').includes(fold('discrete')));
});
