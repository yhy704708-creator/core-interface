// GET /auth/start?next=/some/page
// Creates a 32 byte state, remembers it with the page the visitor came from,
// and sends them to Core Account. The state cookie is short lived and one shot.

import { authorizeUrl, configured } from '../_lib/account.js';
import { cookie, randomState, seal, redirect, STATE_COOKIE } from '../_lib/session.js';

function safeNext(value) {
  const next = String(value || '/');
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/auth')) return '/';
  return next;
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get('next'));

  if (!configured(env)) {
    return redirect(`/auth/callback?error=not_configured&next=${encodeURIComponent(next)}`);
  }

  const state = randomState(32);
  const sealed = await seal(env, { s: state, n: next, t: Math.floor(Date.now() / 1000) });

  return redirect(authorizeUrl(env, state), {
    'Set-Cookie': cookie(request, STATE_COOKIE, sealed, { path: '/auth', maxAge: 600 }),
  });
}
