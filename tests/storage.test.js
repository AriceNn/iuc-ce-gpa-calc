import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { emptyDoc, patchCourses, resetDoc, toSelections } from '../src/lib/doc.js';
import {
  adoptLocalData, exportBackup, importBackup, importLegacy, isPending, LOCAL_NS, readDoc, readProgram, writeDoc, writeProgram,
} from '../src/lib/storage.js';

class Storage {
  getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; }
  setItem(k, v) { this[k] = String(v); }
  removeItem(k) { delete this[k]; }
}
const PROGRAMS = ['Computer_Engineering_Program', 'Electrical-Electronics_Engineering_Program', 'Engineering_Program'];
const [CE, EE] = PROGRAMS;
const AA = { A: { selected: true, grade: 'AA' } };

beforeEach(() => {
  globalThis.localStorage = new Storage();
});

test('Appwrite sürümünden kalan notlar ve bölüm tercihi devralınır', () => {
  localStorage.setItem(`gpa-v2-65f0abc-${EE}`, JSON.stringify(AA));
  localStorage.setItem(`overrides-v2-65f0abc-${EE}`, JSON.stringify({ A: { originalSemester: 1, targetSemester: 2 } }));
  localStorage.setItem('pref-program-65f0abc', EE);
  importLegacy(PROGRAMS);
  assert.deepEqual(toSelections(readDoc(LOCAL_NS, EE)), AA);
  assert.equal(readDoc(LOCAL_NS, EE).m.A.to, 2);
  assert.equal(readProgram(LOCAL_NS).id, EE);
  assert.ok(localStorage.getItem(`gpa-v2-65f0abc-${EE}`), 'eski kayıt silinmemeli');
});

test('cihazda birden çok eski hesap varsa notlar karıştırılmaz', () => {
  localStorage.setItem(`gpa-v2-u1-${CE}`, JSON.stringify(AA));
  localStorage.setItem(`gpa-v2-u2-${CE}`, JSON.stringify(AA));
  importLegacy(PROGRAMS);
  assert.deepEqual(readDoc(LOCAL_NS, CE), emptyDoc());
});

test('girişte cihazdaki notlar hesaba eklenir, hesapsız sıfırlama hesabı silmez', () => {
  writeDoc('u1', CE, patchCourses(emptyDoc(), { B: { s: true, g: 'BB' } }, 100));
  writeDoc(LOCAL_NS, CE, patchCourses(resetDoc(emptyDoc(), 500), { A: { s: true, g: 'AA' } }, 600));
  writeProgram(LOCAL_NS, { id: CE, t: 600 });
  adoptLocalData('u1');
  assert.deepEqual(Object.keys(readDoc('u1', CE).c), ['A', 'B']);
  assert.equal(readProgram('u1').id, CE);
  assert.deepEqual(readDoc(LOCAL_NS, CE), emptyDoc());
  assert.equal(readProgram(LOCAL_NS), null);
  assert.equal(isPending('u1'), true);
});

test('yedek indirilip geri yüklenir', () => {
  writeDoc(LOCAL_NS, CE, patchCourses(emptyDoc(), { A: { s: true, g: 'AA' } }, 100));
  writeProgram(LOCAL_NS, { id: CE, t: 1 });
  const backup = JSON.parse(JSON.stringify(exportBackup(LOCAL_NS)));
  globalThis.localStorage = new Storage();
  assert.equal(importBackup(LOCAL_NS, backup, PROGRAMS), 1);
  assert.deepEqual(toSelections(readDoc(LOCAL_NS, CE)), AA);
  assert.equal(readProgram(LOCAL_NS).id, CE);
  assert.throws(() => importBackup(LOCAL_NS, { foo: 1 }, PROGRAMS), /yedeği değil/);
});
