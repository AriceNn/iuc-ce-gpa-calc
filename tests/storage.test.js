import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { emptyDoc, patchCourses, resetDoc, toSelections } from '../src/lib/doc.js';
import {
  exportBackup, importAccountData, importBackup, importLegacy, readDoc, readProgram, writeDoc, writeProgram,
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
  assert.deepEqual(toSelections(readDoc(EE)), AA);
  assert.equal(readDoc(EE).m.A.to, 2);
  assert.equal(readProgram().id, EE);
  assert.ok(localStorage.getItem(`gpa-v2-65f0abc-${EE}`), 'eski kayıt silinmemeli');
});

test('cihazda birden çok eski hesap varsa notlar karıştırılmaz', () => {
  localStorage.setItem(`gpa-v2-u1-${CE}`, JSON.stringify(AA));
  localStorage.setItem(`gpa-v2-u2-${CE}`, JSON.stringify(AA));
  importLegacy(PROGRAMS);
  assert.deepEqual(readDoc(CE), emptyDoc());
});

test('girişli cihazdaki hesap notları hesapsız kayda geçer, sıfırlama not silmez', () => {
  const account = patchCourses(emptyDoc(), { A: { s: true, g: 'AA' }, B: { s: true, g: 'BB' } }, 100);
  localStorage.setItem('iuc:user', JSON.stringify({ id: 'u1', email: 'x@example.com' }));
  localStorage.setItem(`iuc:doc:u1:${CE}`, JSON.stringify(account));
  localStorage.setItem(`iuc:doc:u2:${CE}`, JSON.stringify(patchCourses(emptyDoc(), { C: { s: true, g: 'FF' } }, 900)));
  localStorage.setItem('iuc:program:u1', JSON.stringify({ id: CE, t: 50 }));
  writeDoc(CE, patchCourses(resetDoc(emptyDoc(), 500), { A: { s: true, g: 'CC' } }, 600));
  importAccountData(PROGRAMS);
  assert.deepEqual(toSelections(readDoc(CE)), {
    A: { selected: true, grade: 'CC' },
    B: { selected: true, grade: 'BB' },
  });
  assert.equal(readProgram().id, CE);
  assert.ok(localStorage.getItem(`iuc:doc:u1:${CE}`), 'hesap kaydı silinmemeli');

  writeDoc(CE, resetDoc(readDoc(CE)));
  importAccountData(PROGRAMS);
  assert.deepEqual(toSelections(readDoc(CE)), {}, 'taşıma yalnızca bir kez yapılmalı');
});

test('çıkış yapılmış cihazda tek hesap varsa taşınır, birden fazlaysa dokunulmaz', () => {
  const doc = JSON.stringify(patchCourses(emptyDoc(), { A: { s: true, g: 'AA' } }, 100));
  localStorage.setItem(`iuc:doc:u1:${EE}`, doc);
  importAccountData(PROGRAMS);
  assert.deepEqual(toSelections(readDoc(EE)), AA);

  globalThis.localStorage = new Storage();
  localStorage.setItem(`iuc:doc:u1:${EE}`, doc);
  localStorage.setItem(`iuc:doc:u2:${EE}`, doc);
  importAccountData(PROGRAMS);
  assert.deepEqual(readDoc(EE), emptyDoc());
});

test('yedek indirilip geri yüklenir', () => {
  writeDoc(CE, patchCourses(emptyDoc(), { A: { s: true, g: 'AA' } }, 100));
  writeProgram({ id: CE, t: 1 });
  const backup = JSON.parse(JSON.stringify(exportBackup()));
  globalThis.localStorage = new Storage();
  assert.equal(importBackup(backup, PROGRAMS), 1);
  assert.deepEqual(toSelections(readDoc(CE)), AA);
  assert.equal(readProgram().id, CE);
  assert.throws(() => importBackup({ foo: 1 }, PROGRAMS), /yedeği değil/);
});
