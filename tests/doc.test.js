import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  emptyDoc, fromLegacy, hasNews, mergeDocs, moveCourse, patchCourses, resetDoc, restoreDoc, sanitizeDoc, toOverrides, toSelections,
} from '../src/lib/doc.js';

const grade = (doc, id, g, now) => patchCourses(doc, { [id]: { s: true, g } }, now);

test('iki cihazın farklı derslerdeki değişiklikleri birlikte korunur', () => {
  const a = grade(emptyDoc(), 'A', 'AA', 100);
  const b = grade(emptyDoc(), 'B', 'BB', 200);
  const merged = mergeDocs(a, b);
  assert.deepEqual(toSelections(merged), { A: { selected: true, grade: 'AA' }, B: { selected: true, grade: 'BB' } });
  assert.deepEqual(merged, mergeDocs(b, a));
});

test('aynı derste son yazılan not kazanır, sıra fark etmez', () => {
  const a = grade(emptyDoc(), 'A', 'AA', 100);
  const b = grade(emptyDoc(), 'A', 'FF', 200);
  assert.equal(mergeDocs(a, b).c.A.g, 'FF');
  assert.equal(mergeDocs(b, a).c.A.g, 'FF');
});

test('aynı zaman damgasında iki taraf aynı sonuca varır', () => {
  const a = grade(emptyDoc(), 'A', 'AA', 100);
  const b = grade(emptyDoc(), 'A', 'CC', 100);
  assert.deepEqual(mergeDocs(a, b), mergeDocs(b, a));
});

test('saati geri kalmış cihazın yeni değişikliği de kazanır', () => {
  const doc = grade(emptyDoc(), 'A', 'AA', 5000);
  const later = grade(doc, 'A', 'BA', 10);
  assert.equal(mergeDocs(doc, later).c.A.g, 'BA');
});

test('sıfırlama eski notları siler, sonrakileri silmez', () => {
  const old = grade(emptyDoc(), 'A', 'AA', 100);
  const reset = resetDoc(old, 150);
  assert.deepEqual(toSelections(mergeDocs(reset, old)), {});
  const after = grade(reset, 'A', 'BB', 150);
  assert.equal(mergeDocs(after, old).c.A.g, 'BB');
});

test('taşıma geri alınınca diğer cihazda da geri alınır', () => {
  const moved = moveCourse(emptyDoc(), 'A', 3, 5, 100);
  assert.deepEqual(toOverrides(moved), { A: { originalSemester: 3, targetSemester: 5 } });
  const undone = moveCourse(moved, 'A', 3, 3, 200);
  assert.deepEqual(toOverrides(mergeDocs(moved, undone)), {});
});

test('hasNews yalnızca karşı tarafın bilmediği değişiklikte doğru döner', () => {
  const server = grade(emptyDoc(), 'B', 'AA', 50);
  const local = grade(server, 'A', 'AA', 100);
  assert.equal(hasNews(local, server), true);
  assert.equal(hasNews(server, local), false);
  assert.equal(hasNews(local, sanitizeDoc(JSON.parse(JSON.stringify(local)))), false);
});

test('yedek, sonradan sıfırlanmış olsa bile geri gelir', () => {
  const backup = grade(emptyDoc(), 'A', 'AA', 100);
  const restored = restoreDoc(resetDoc(backup, 500), backup, 600);
  assert.equal(mergeDocs(restored, resetDoc(backup, 500)).c.A.g, 'AA');
});

test('bozuk veri ayıklanır', () => {
  const doc = sanitizeDoc({
    r: 'x',
    c: { A: { s: 1, g: 'ZZ', t: 5 }, B: { t: Infinity }, C: null, D: { s: true, g: 'toString', t: 1 } },
    m: { A: { from: 1, to: 99, t: 1 }, B: { from: 1, to: 2, t: 1 } },
  });
  assert.deepEqual(doc, {
    r: 0,
    c: { A: { s: false, g: '', t: 5 }, D: { s: true, g: '', t: 1 } },
    m: { B: { from: 1, to: 2, t: 1 } },
  });
  assert.deepEqual(sanitizeDoc(null), emptyDoc());
});

test('eski sürüm kaydı çevrilir ve yeni değişikliğe yenilir', () => {
  const legacy = fromLegacy({ A: { selected: true, grade: 'CC' }, B: { selected: false, grade: '' } }, { A: { originalSemester: 1, targetSemester: 2 } });
  assert.deepEqual(toSelections(legacy), { A: { selected: true, grade: 'CC' } });
  assert.deepEqual(toOverrides(legacy), { A: { originalSemester: 1, targetSemester: 2 } });
  assert.equal(mergeDocs(legacy, grade(emptyDoc(), 'A', 'AA', 100)).c.A.g, 'AA');
});
