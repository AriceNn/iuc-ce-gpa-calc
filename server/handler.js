import { getAuth, isGoogleConfigured } from './auth.js';
import { ensureSchema, isServerConfigured } from './db.js';
import { isMailConfigured } from './mail.js';
import { syncUser } from './sync.js';

const MAX_BODY = 1_000_000;

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** /api altındaki tüm istekler (web standardı Request → Response). */
export async function handleApi(request) {
  const url = new URL(request.url);
  // vercel.json her /api/* isteğini tek fonksiyona yönlendirir; asıl yol burada geri kurulur
  const rewritten = url.searchParams.get('__path');
  if (rewritten !== null) {
    url.searchParams.delete('__path');
    url.pathname = `/api/${rewritten}`;
    request = new Request(url, request);
  }

  const { pathname } = url;
  const configured = isServerConfigured();

  if (pathname === '/api/config') {
    return json({
      accounts: configured,
      google: configured && isGoogleConfigured(),
      passwordReset: configured && isMailConfigured(),
    });
  }
  if (!configured) return json({ code: 'NOT_CONFIGURED' }, 503);

  try {
    await ensureSchema();
    if (pathname.startsWith('/api/auth/')) return await getAuth().handler(request);
    if (pathname === '/api/sync' && request.method === 'POST') return await handleSync(request);
    return json({ code: 'NOT_FOUND' }, 404);
  } catch (err) {
    console.error(`${request.method} ${pathname}:`, err);
    return json({ code: 'SERVER_ERROR' }, 503);
  }
}

async function handleSync(request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return json({ code: 'BAD_REQUEST' }, 415);
  }
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) return json({ code: 'UNAUTHORIZED' }, 401);

  const text = await request.text();
  if (text.length > MAX_BODY) return json({ code: 'TOO_LARGE' }, 413);
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ code: 'BAD_REQUEST' }, 400);
  }
  return json(await syncUser(session.user.id, body));
}
