// POST /auth/exchange  { code, state }
// Swaps the one time code for a token, reads the profile, and starts the session.
// The token is stored sealed inside an HttpOnly cookie. The browser never reads it.

import { exchangeCode, userinfo, publicUser, configured } from '../_lib/account.js';
import {
  cookies,
  cookie,
  unseal,
  seal,
  json,
  STATE_COOKIE,
  SESSION_COOKIE,
} from '../_lib/session.js';

const MESSAGES = {
  missing: { ar: 'الرابط ناقص. ابدأ تسجيل الدخول من جديد.', en: 'The link is incomplete. Please start again.' },
  state: { ar: 'طلب الدخول غير صالح أو انتهت صلاحيته. جرّب تاني.', en: 'That sign in request is invalid or expired. Please try again.' },
  invalid_client: { ar: 'إعدادات الربط فيها مشكلة. كلّم مسؤول الموقع.', en: 'Sign in is misconfigured. Please contact the site owner.' },
  invalid_grant: { ar: 'انتهت صلاحية رابط الدخول أو اتستخدم قبل كده. جرّب تسجيل الدخول تاني.', en: 'That sign in link expired or was already used. Please try again.' },
  unauthorized: { ar: 'مقدرناش نأكد حسابك. جرّب تاني.', en: 'We could not confirm your account. Please try again.' },
  not_configured: { ar: 'تسجيل الدخول لسه مش متفعّل.', en: 'Sign in is not enabled yet.' },
  network: { ar: 'تعذّر الوصول لـ Core Account. جرّب تاني بعد شوية.', en: 'Could not reach Core Account. Please try again shortly.' },
};

function fail(request, env, reason, status = 400, extra = {}) {
  return json(
    { ok: false, error: reason, message: MESSAGES[reason] || MESSAGES.network, ...extra },
    status,
    {
      'Set-Cookie': cookie(request, STATE_COOKIE, '', { path: '/auth', maxAge: 0 }),
    },
  );
}

export async function onRequestPost({ request, env }) {
  const payload = await request.json().catch(() => ({}));
  const code = String(payload.code || '');
  const state = String(payload.state || '');

  if (!code || !state) return fail(request, env, 'missing');
  if (!configured(env)) return fail(request, env, 'not_configured', 503);

  const saved = await unseal(env, cookies(request)[STATE_COOKIE] || '');
  if (!saved || !saved.s || saved.s !== state) return fail(request, env, 'state');

  const swapped = await exchangeCode(env, code);
  if (swapped.error) return fail(request, env, swapped.error);

  const profile = await userinfo(env, swapped.token);
  if (profile.error) return fail(request, env, profile.error === 'unauthorized' ? 'unauthorized' : 'network');

  const issued = Math.floor(Date.now() / 1000);
  const session = {
    sub: profile.sub,
    username: profile.username,
    name: profile.name,
    picture: profile.picture,
    token: swapped.token,
    iat: issued,
    exp: issued + swapped.expiresIn,
    checked: issued,
  };

  const sealed = await seal(env, session);

  return json(
    { ok: true, signed_in: true, user: publicUser(session), next: saved.n || '/' },
    200,
    {
      'Set-Cookie': [
        cookie(request, STATE_COOKIE, '', { path: '/auth', maxAge: 0 }),
        cookie(request, SESSION_COOKIE, sealed, { path: '/', maxAge: swapped.expiresIn }),
      ],
    },
  );
}
