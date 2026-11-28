// Core — Core Account OAuth client (Pages Functions side).
//
// Flow: Core redirects the visitor to Core Account, Core Account comes back with
// a one time code, and only this backend swaps it for a token. The browser never
// sees the client secret and never sees the token.

const DEFAULT_BASE = 'https://core-account.yhy704708.workers.dev';
const DEFAULT_REDIRECT = 'https://core.kz.ci/auth/callback';

export function config(env) {
  const base = String(env.CORE_ACCOUNT_BASE || DEFAULT_BASE).replace(/\/+$/, '');
  return {
    clientId: String(env.CORE_ACCOUNT_CLIENT_ID || ''),
    clientSecret: String(env.CORE_ACCOUNT_CLIENT_SECRET || ''),
    base,
    authorize: String(env.CORE_ACCOUNT_AUTHORIZE_URL || `${base}/oauth/authorize`).replace(/\/+$/, ''),
    account: String(env.CORE_ACCOUNT_ACCOUNT_URL || `${base}/account`).replace(/\/+$/, ''),
    redirect: String(env.CORE_REDIRECT_URI || DEFAULT_REDIRECT),
  };
}

export function configured(env) {
  const c = config(env);
  return Boolean(c.clientId && c.clientSecret);
}

export function authorizeUrl(env, state) {
  const c = config(env);
  const query = new URLSearchParams({
    client_id: c.clientId,
    redirect_uri: c.redirect,
    state,
  });
  return `${c.authorize}?${query.toString()}`;
}

export async function exchangeCode(env, code) {
  const c = config(env);
  const form = new URLSearchParams({
    client_id: c.clientId,
    client_secret: c.clientSecret,
    redirect_uri: c.redirect,
    code,
  });
  let res;
  try {
    res = await fetch(`${c.base}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: form.toString(),
    });
  } catch {
    return { error: 'network' };
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok || !data.access_token) {
    const reason = String(data.error || '');
    if (reason === 'invalid_client') return { error: 'invalid_client' };
    if (reason === 'invalid_grant') return { error: 'invalid_grant' };
    return { error: res.status === 400 ? 'invalid_grant' : 'network' };
  }

  return {
    token: String(data.access_token),
    expiresIn: Number(data.expires_in) || 2592000,
  };
}

export async function userinfo(env, token) {
  const c = config(env);
  let res;
  try {
    res = await fetch(`${c.base}/oauth/userinfo`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
  } catch {
    return { error: 'network' };
  }
  if (res.status === 401) return { error: 'unauthorized' };
  if (!res.ok) return { error: 'network' };

  let data = {};
  try {
    data = await res.json();
  } catch {
    return { error: 'network' };
  }
  if (!data || !data.sub) return { error: 'unauthorized' };

  return {
    sub: String(data.sub),
    username: data.username ? String(data.username) : null,
    name: data.name ? String(data.name) : null,
    picture: data.picture ? String(data.picture) : null,
  };
}

// Shape handed to the browser. Identity only, never the token.
export function publicUser(session) {
  if (!session) return null;
  return {
    sub: session.sub,
    username: session.username || null,
    name: session.name || null,
    picture: session.picture || null,
  };
}
