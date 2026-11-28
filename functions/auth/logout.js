// POST /auth/logout
// Drops the sealed session cookie. The visitor is back to being a guest.

import { cookie, json, SESSION_COOKIE } from '../_lib/session.js';

export async function onRequestPost({ request }) {
  return json({ ok: true, signed_in: false }, 200, {
    'Set-Cookie': cookie(request, SESSION_COOKIE, '', { path: '/', maxAge: 0 }),
  });
}
