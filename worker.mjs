// Standalone Cloudflare entry point. The original published Worker remains in dist/server.
// This layer prevents callers from spoofing the Sites-managed authentication header.
import original from './dist/server/index.js';

async function equal(a, b) {
  const enc = new TextEncoder();
  const ha = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(a)));
  const hb = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(b)));
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

async function isAuthorised(request, env) {
  const password = env.INBOX_PASSWORD;
  if (typeof password !== 'string' || password.length < 24) return false;
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Basic ')) return false;
  try {
    const value = atob(auth.slice(6));
    const colon = value.indexOf(':');
    if (colon < 0) return false;
    const user = value.slice(0, colon).toLowerCase();
    const email = (env.INBOX_EMAIL || 'info@harekrishnarefinery.com').toLowerCase();
    const [userOk, passwordOk] = await Promise.all([
      equal(user, email),
      equal(value.slice(colon + 1), password)
    ]);
    return userOk && passwordOk;
  } catch { return false; }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const inbox = /^\/inbox(?:\.html|\/)?$/i.test(path);
    const api = path.startsWith('/api/');
    const publicEnquiry = path === '/api/enquiries' && request.method === 'POST';
    const headers = new Headers(request.headers);
    headers.delete('oai-authenticated-user-email');
    if ((api && !publicEnquiry) || inbox) {
      if (!(await isAuthorised(request, env))) {
        return new Response('Inbox authentication required.', {
          status: 401,
          headers: { 'WWW-Authenticate': 'Basic realm="Refinery Inbox", charset="UTF-8"', 'Cache-Control': 'no-store' }
        });
      }
      headers.set('oai-authenticated-user-email', (env.INBOX_EMAIL || 'info@harekrishnarefinery.com').toLowerCase());
    }
    headers.delete('Authorization');
    return original.fetch(new Request(request, { headers }), env);
  }
};
