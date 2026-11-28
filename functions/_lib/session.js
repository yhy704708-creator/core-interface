// Core — sealed cookies and session helpers (Cloudflare Pages Functions).
//
// Nothing here is readable by page scripts: cookies are HttpOnly, and the value
// is AES-GCM sealed so the Core Account token never leaves the backend readable.

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64u(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64u(text) {
  const s = String(text).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function key(env) {
  const secret = env.CORE_SESSION_SECRET || env.CORE_ACCOUNT_CLIENT_SECRET || 'core-local-dev-secret';
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(String(secret)));
  return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function seal(env, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(env), enc.encode(JSON.stringify(value)));
  return `${b64u(iv)}.${b64u(ct)}`;
}

export async function unseal(env, text) {
  try {
    const [iv, ct] = String(text || '').split('.');
    if (!iv || !ct) return null;
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(iv) }, await key(env), unb64u(ct));
    const data = JSON.parse(dec.decode(plain));
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

export function randomState(bytes = 32) {
  return b64u(crypto.getRandomValues(new Uint8Array(bytes)));
}

export function cookies(request) {
  const out = {};
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

export function cookie(request, name, value, opts = {}) {
  const secure = new URL(request.url).protocol === 'https:';
  const bits = [`${name}=${value}`, `Path=${opts.path || '/'}`, 'HttpOnly', 'SameSite=Lax'];
  if (secure) bits.push('Secure');
  if (opts.maxAge !== undefined) bits.push(`Max-Age=${opts.maxAge}`);
  return bits.join('; ');
}

export const STATE_COOKIE = 'core_oauth_state';
export const SESSION_COOKIE = 'core_session';

export async function readSession(env, request) {
  const raw = cookies(request)[SESSION_COOKIE];
  if (!raw) return null;
  const data = await unseal(env, raw);
  if (!data || !data.sub) return null;
  if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
  return data;
}

function buildHeaders(headers) {
  const out = new Headers();
  for (const [key, value] of Object.entries(headers)) {
    if (Array.isArray(value)) for (const item of value) out.append(key, item);
    else out.set(key, value);
  }
  return out;
}

export function json(data, status = 200, headers = {}) {
  const all = buildHeaders({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  return new Response(JSON.stringify(data), { status, headers: all });
}

export function redirect(location, headers = {}) {
  const all = buildHeaders({ Location: location, 'Cache-Control': 'no-store', ...headers });
  return new Response(null, { status: 302, headers: all });
}
