// GET /auth/me
// Who is signed in, if anyone. Never returns the token.
//
// Unlinking from Core Account must show up here, so the session is re-checked
// with Core Account at most once per CORE_REVALIDATE_SECONDS (default 15 min).

import { userinfo, publicUser } from '../_lib/account.js';
import { cookie, readSession, seal, json, SESSION_COOKIE } from '../_lib/session.js';

function revalidateSeconds(env) {
  const value = Number(env.CORE_REVALIDATE_SECONDS || 900);
  return value > 0 ? value : 900;
}

export async function onRequestGet({ request, env }) {
  const session = await readSession(env, request);
  if (!session) return json({ ok: true, signed_in: false });

  const now = Math.floor(Date.now() / 1000);
  const stale = !session.checked || now - session.checked > revalidateSeconds(env);

  if (stale) {
    const profile = await userinfo(env, session.token);

    if (profile.error === 'unauthorized') {
      return json({ ok: true, signed_in: false, reason: 'unlinked' }, 200, {
        'Set-Cookie': cookie(request, SESSION_COOKIE, '', { path: '/', maxAge: 0 }),
      });
    }

    if (!profile.error) {
      const refreshed = {
        ...session,
        username: profile.username,
        name: profile.name,
        picture: profile.picture,
        checked: now,
      };
      return json({ ok: true, signed_in: true, user: publicUser(refreshed) }, 200, {
        'Set-Cookie': cookie(request, SESSION_COOKIE, await seal(env, refreshed), {
          path: '/',
          maxAge: Math.max(60, (session.exp || now + 2592000) - now),
        }),
      });
    }
    // Network hiccup: keep the session rather than signing the visitor out.
  }

  return json({ ok: true, signed_in: true, user: publicUser(session) });
}
