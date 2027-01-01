// Gerçek bir Postgres ister: TEST_DATABASE_URL=postgres://... npm test
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { emptyDoc, patchCourses, resetDoc } from '../src/lib/doc.js';

const url = process.env.TEST_DATABASE_URL;
const ORIGIN = 'http://localhost:5173';
const CE = 'Computer_Engineering_Program';

describe('sunucu', { skip: !url && 'TEST_DATABASE_URL tanımlı değil' }, () => {
  let handleApi;
  let pool;
  const mails = [];
  const realFetch = globalThis.fetch;

  const call = async (path, { body, cookie, method = body ? 'POST' : 'GET', ip = '10.0.0.1' } = {}) => {
    const res = await handleApi(
      new Request(`${ORIGIN}/api${path}`, {
        method,
        headers: {
          origin: ORIGIN,
          host: 'localhost:5173',
          'x-forwarded-for': ip,
          ...(body && { 'content-type': 'application/json' }),
          ...(cookie && { cookie }),
        },
        body: body && JSON.stringify(body),
      }),
    );
    const cookies = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
    const text = await res.text();
    return { status: res.status, cookies, data: text ? JSON.parse(text) : null, headers: res.headers };
  };

  const signUp = async (email) => {
    const res = await call('/auth/sign-up/email', { body: { email, password: 'parola-123', name: 'Ali Yılmaz' } });
    assert.equal(res.status, 200, JSON.stringify(res.data));
    return res.cookies;
  };

  before(async () => {
    Object.assign(process.env, {
      DATABASE_URL: url,
      BETTER_AUTH_SECRET: 'test-anahtari-test-anahtari-test-anahtari',
      RESEND_API_KEY: 'test',
      MAIL_FROM: 'test@example.com',
      GOOGLE_CLIENT_ID: 'id',
      GOOGLE_CLIENT_SECRET: 'secret',
    });
    globalThis.fetch = async (target, init) => {
      assert.equal(String(target), 'https://api.resend.com/emails');
      mails.push(JSON.parse(init.body));
      return Response.json({ id: '1' });
    };
    ({ handleApi } = await import('../server/handler.js'));
    const db = await import('../server/db.js');
    pool = db.getPool();
    await pool.query('drop schema public cascade; create schema public');
  });
  after(async () => {
    globalThis.fetch = realFetch;
    await pool.end();
  });

  test('tablolar ilk eşzamanlı isteklerde sorunsuz oluşur', async () => {
    const results = await Promise.all([1, 2, 3].map(() => call('/auth/get-session')));
    assert.deepEqual(results.map((r) => r.status), [200, 200, 200]);
  });

  test('yapılandırma durumu bildirilir', async () => {
    assert.deepEqual((await call('/config')).data, { accounts: true, google: true, passwordReset: true });
  });

  test('oturumsuz eşitleme reddedilir', async () => {
    assert.equal((await call('/sync', { body: {} })).status, 401);
  });

  test('iki cihaz aynı anda eşitlenince hiçbir not kaybolmaz', async () => {
    const cookie = await signUp('iki@example.com');
    const ids = Array.from({ length: 8 }, (_, i) => `D${i}`);
    await Promise.all(
      ids.map((id, i) => {
        const doc = patchCourses(emptyDoc(), { [id]: { s: true, g: 'AA' } }, 1000 + i);
        return call('/sync', { cookie, body: { docs: { [CE]: doc }, program: { id: CE, t: 1000 + i } } });
      }),
    );
    const { data } = await call('/sync', { cookie, body: {} });
    assert.deepEqual(Object.keys(data.docs[CE].c).sort(), ids);
    assert.deepEqual(data.program, { id: CE, t: 1007 });

    const reset = await call('/sync', { cookie, body: { docs: { [CE]: resetDoc(data.docs[CE], 5000) } } });
    assert.deepEqual(reset.data.docs[CE], { r: 5000, c: {}, m: {} });
  });

  test('kullanıcılar birbirinin notunu görmez', async () => {
    const a = await signUp('a@example.com');
    const b = await signUp('b@example.com');
    await call('/sync', { cookie: a, body: { docs: { [CE]: patchCourses(emptyDoc(), { X: { s: true, g: 'FF' } }) } } });
    assert.deepEqual((await call('/sync', { cookie: b, body: {} })).data, { docs: {}, program: null });
  });

  test('bozuk istekler sunucuyu düşürmez', async () => {
    const cookie = await signUp('bozuk@example.com');
    for (const body of [{ docs: null }, { docs: { '../x': {}, [CE]: 'abc' }, program: { id: 5, t: 'x' } }, { docs: [] }]) {
      assert.equal((await call('/sync', { cookie, body })).status, 200);
    }
  });

  test('şifre sıfırlama e-postası yeni şifreyi belirletir', async () => {
    await signUp('unuttum@example.com');
    await call('/auth/request-password-reset', { body: { email: 'unuttum@example.com', redirectTo: '/reset-password' } });
    const link = new URL(mails.at(-1).text.match(/http\S+/)[0]);
    const redirect = await call(link.pathname.replace('/api', '') + link.search);
    const target = new URL(redirect.headers.get('location'), ORIGIN);
    assert.equal(target.pathname, '/reset-password');
    const token = target.searchParams.get('token');
    assert.equal((await call('/auth/reset-password', { body: { token, newPassword: 'yeni-parola-1' } })).status, 200);
    const old = await call('/auth/sign-in/email', { body: { email: 'unuttum@example.com', password: 'parola-123' }, ip: '10.0.0.2' });
    assert.equal(old.data.code, 'INVALID_EMAIL_OR_PASSWORD');
    const fresh = await call('/auth/sign-in/email', { body: { email: 'unuttum@example.com', password: 'yeni-parola-1' }, ip: '10.0.0.2' });
    assert.equal(fresh.status, 200);
  });

  test('Google girişi doğru geri dönüş adresiyle başlar', async () => {
    const { data } = await call('/auth/sign-in/social', { body: { provider: 'google', callbackURL: '/app' }, ip: '10.0.0.3' });
    const google = new URL(data.url);
    assert.equal(google.hostname, 'accounts.google.com');
    assert.equal(google.searchParams.get('redirect_uri'), `${ORIGIN}/api/auth/callback/google`);
  });

  test('aynı ağdan art arda girişler kabul edilir, kaba kuvvet denemesi durdurulur', async () => {
    const attempt = () => call('/auth/sign-in/email', { body: { email: 'yok@example.com', password: 'yanlis-parola' }, ip: '10.0.0.9' });
    const statuses = [];
    for (let i = 0; i < 45; i += 1) statuses.push((await attempt()).status);
    assert.ok(statuses.slice(0, 20).every((s) => s === 401));
    assert.equal(statuses.at(-1), 429);
  });

  test('hesap silinince notları da silinir', async () => {
    const cookie = await signUp('sil@example.com');
    await call('/sync', { cookie, body: { docs: { [CE]: emptyDoc() } } });
    const count = async () =>
      (await pool.query(`select count(*)::int n from program_doc where user_id in (select id from "user" where email = 'sil@example.com')`)).rows[0].n;
    assert.equal(await count(), 1);
    const before = (await pool.query('select count(*)::int n from program_doc')).rows[0].n;
    assert.equal((await call('/auth/delete-user', { cookie, body: {} })).status, 200);
    assert.equal((await pool.query('select count(*)::int n from program_doc')).rows[0].n, before - 1);
    assert.equal((await call('/sync', { cookie, body: {} })).status, 401);
  });

  test('bakım yalnızca süresi geçmiş kayıtları siler', async () => {
    const { runMaintenance } = await import('../server/maintenance.js');
    const cookie = await signUp('bakim@example.com');
    await call('/sync', { cookie, body: { docs: { [CE]: emptyDoc() } } });
    await pool.query(`update "session" set "expiresAt" = now() - interval '1 day' where "userId" in (select id from "user" where email = 'a@example.com')`);
    const docs = async () => (await pool.query('select count(*)::int n from program_doc')).rows[0].n;
    const before = await docs();
    assert.equal((await runMaintenance()).sessions, 1);
    assert.equal(await docs(), before);
    assert.equal((await call('/sync', { cookie, body: {} })).status, 200);
  });

  test('Vercel yönlendirmesinden geçen yol geri kurulur', async () => {
    const res = await handleApi(new Request(`${ORIGIN}/api?__path=config`));
    assert.equal(res.status, 200);
    const session = await handleApi(
      new Request(`${ORIGIN}/api?__path=auth/get-session&disableCookieCache=true`, { headers: { host: 'localhost:5173' } }),
    );
    assert.equal(session.status, 200);
  });
});
