/* --- modules/app/24-proxy-registry.js --- */
const PROXY_CACHE_TTL = 5 * 60 * 1000;
const PROXY_FETCH_TIMEOUT_MS = 12000;
const PROXY_CACHE_PREFIX = 'core:proxy:cache:v1:';
const PROXY_ALLOWED_PROTOCOLS = new Set(['http', 'https', 'socks4', 'socks5']);

function createProxySourceEntry(cfg) {
  return {
    id: cfg.id,
    name: cfg.name,
    matrix: cfg.matrix,
    format: cfg.format,
    url: cfg.url,
    mirror: cfg.mirror || null,
    proxyType: cfg.proxyType,
    scope: cfg.scope || (cfg.proxyType === 'all' ? 'all' : 'protocol-specific'),
    country: cfg.country || null,
    transportType: cfg.transportType || 'raw-proxy-list',
    parserHint: cfg.parserHint || cfg.format,
    refreshMinutes: Number(cfg.refreshMinutes) > 0 ? Number(cfg.refreshMinutes) : 5,
    enabled: cfg.enabled !== false,
    operational: true,
    status: 'unknown',
    listStatus: 'unknown',
    browserFetchProxyUsable: false,
    requiresRelay: true,
    lastChecked: 0,
    lastSuccess: 0,
    lastFailure: 0,
    retryAfterUntil: 0,
    latencyMs: null,
    statusCode: null,
    corsReadable: null,
    usedMirror: false,
    fromCache: false,
    rawCount: 0,
    itemCount: 0,
    duplicatesRemoved: 0,
    failureCount: 0,
    successCount: 0,
    lastError: '',
  };
}

const CORE_PROXY_SOURCES = {
  primary: [
    // 1. Proxifly
    createProxySourceEntry({
      id: 'proxifly-all-json',
      name: 'Proxifly',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/all/data.json',
      mirror: 'https://cdn.jsdelivr.net/gh/proxifly/free-proxy-list@main/proxies/all/data.json',
      proxyType: 'all',
      scope: 'all',
      parserHint: 'proxifly-json',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxifly-all-txt',
      name: 'Proxifly',
      matrix: 'primary',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/all/data.txt',
      mirror: null,
      proxyType: 'all',
      scope: 'all',
      parserHint: 'scheme-ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxifly-http-json',
      name: 'Proxifly',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/protocols/http/data.json',
      mirror: null,
      proxyType: 'http',
      scope: 'protocol-specific',
      parserHint: 'proxifly-json',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxifly-https-json',
      name: 'Proxifly',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/protocols/https/data.json',
      mirror: null,
      proxyType: 'https',
      scope: 'protocol-specific',
      parserHint: 'proxifly-json',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxifly-socks4-json',
      name: 'Proxifly',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/protocols/socks4/data.json',
      mirror: null,
      proxyType: 'socks4',
      scope: 'protocol-specific',
      parserHint: 'proxifly-json',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxifly-socks5-json',
      name: 'Proxifly',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/protocols/socks5/data.json',
      mirror: null,
      proxyType: 'socks5',
      scope: 'protocol-specific',
      parserHint: 'proxifly-json',
      refreshMinutes: 5,
    }),

    // 2. ProxyScrape
    createProxySourceEntry({
      id: 'proxyscrape-all-json',
      name: 'ProxyScrape',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxyscrape/free-proxy-list/main/proxies/all/data.json',
      mirror: 'https://cdn.jsdelivr.net/gh/proxyscrape/free-proxy-list@main/proxies/all/data.json',
      proxyType: 'all',
      scope: 'all',
      parserHint: 'proxyscrape-json',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxyscrape-all-txt',
      name: 'ProxyScrape',
      matrix: 'primary',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/proxyscrape/free-proxy-list/main/proxies/all/data.txt',
      mirror: null,
      proxyType: 'all',
      scope: 'all',
      parserHint: 'scheme-ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxyscrape-http-json',
      name: 'ProxyScrape',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxyscrape/free-proxy-list/main/proxies/protocols/http/data.json',
      mirror: null,
      proxyType: 'http',
      scope: 'protocol-specific',
      parserHint: 'proxyscrape-json',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxyscrape-socks4-json',
      name: 'ProxyScrape',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxyscrape/free-proxy-list/main/proxies/protocols/socks4/data.json',
      mirror: null,
      proxyType: 'socks4',
      scope: 'protocol-specific',
      parserHint: 'proxyscrape-json',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'proxyscrape-socks5-json',
      name: 'ProxyScrape',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/proxyscrape/free-proxy-list/main/proxies/protocols/socks5/data.json',
      mirror: null,
      proxyType: 'socks5',
      scope: 'protocol-specific',
      parserHint: 'proxyscrape-json',
      refreshMinutes: 5,
    }),

    // 3. vakhov/fresh-proxy-list
    createProxySourceEntry({
      id: 'vakhov-http-txt',
      name: 'vakhov/fresh-proxy-list',
      matrix: 'primary',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/vakhov/fresh-proxy-list/master/http.txt',
      mirror: 'https://vakhov.github.io/fresh-proxy-list/http.txt',
      proxyType: 'http',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'vakhov-https-txt',
      name: 'vakhov/fresh-proxy-list',
      matrix: 'primary',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/vakhov/fresh-proxy-list/master/https.txt',
      mirror: null,
      proxyType: 'https',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'vakhov-socks4-txt',
      name: 'vakhov/fresh-proxy-list',
      matrix: 'primary',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/vakhov/fresh-proxy-list/master/socks4.txt',
      mirror: null,
      proxyType: 'socks4',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'vakhov-socks5-txt',
      name: 'vakhov/fresh-proxy-list',
      matrix: 'primary',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/vakhov/fresh-proxy-list/master/socks5.txt',
      mirror: null,
      proxyType: 'socks5',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'vakhov-all-json',
      name: 'vakhov/fresh-proxy-list',
      matrix: 'primary',
      format: 'json',
      url: 'https://raw.githubusercontent.com/vakhov/fresh-proxy-list/master/proxylist.json',
      mirror: null,
      proxyType: 'all',
      scope: 'all',
      parserHint: 'vakhov-json',
      refreshMinutes: 5,
    }),
  ],

  fallbackA: [
    createProxySourceEntry({
      id: 'iplocate-http-txt',
      name: 'iplocate/free-proxy-list',
      matrix: 'fallbackA',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/iplocate/free-proxy-list/main/protocols/http.txt',
      mirror: null,
      proxyType: 'http',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'monosans-http-txt',
      name: 'monosans/proxy-list',
      matrix: 'fallbackA',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/monosans/proxy-list/main/proxies/http.txt',
      mirror: null,
      proxyType: 'http',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
  ],

  fallbackB: [
    createProxySourceEntry({
      id: 'thespeedx-http-txt',
      name: 'TheSpeedX/SOCKS-List',
      matrix: 'fallbackB',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/TheSpeedX/SOCKS-List/master/http.txt',
      mirror: null,
      proxyType: 'http',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'thespeedx-socks4-txt',
      name: 'TheSpeedX/SOCKS-List',
      matrix: 'fallbackB',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/TheSpeedX/SOCKS-List/master/socks4.txt',
      mirror: null,
      proxyType: 'socks4',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
    createProxySourceEntry({
      id: 'thespeedx-socks5-txt',
      name: 'TheSpeedX/SOCKS-List',
      matrix: 'fallbackB',
      format: 'txt',
      url: 'https://raw.githubusercontent.com/TheSpeedX/SOCKS-List/master/socks5.txt',
      mirror: null,
      proxyType: 'socks5',
      scope: 'protocol-specific',
      parserHint: 'ip-port-txt',
      refreshMinutes: 5,
    }),
  ],
};

const _proxyMemCache = new Map();
const _proxyInFlight = new Map();

function _proxyIsIPv4(str) {
  if (typeof str !== 'string') return false;
  const parts = str.split('.');
  if (parts.length !== 4) return false;
  let allZero = true;
  for (let i = 0; i < 4; i++) {
    const p = parts[i];
    if (!/^(0|[1-9]\d{0,2})$/.test(p)) return false;
    const n = Number(p);
    if (n < 0 || n > 255) return false;
    if (n !== 0) allZero = false;
  }
  return !allZero;
}

function _proxyIsIPv6(str) {
  if (typeof str !== 'string') return false;
  const s = str.startsWith('[') && str.endsWith(']') ? str.slice(1, -1) : str;
  if (!s.includes(':') || s.length < 2 || s.length > 45) return false;
  if (/[^0-9a-fA-F:.]/.test(s)) return false;
  const doubleColons = s.split('::');
  if (doubleColons.length > 2) return false;
  const groups = s.split(':').filter(Boolean);
  if (doubleColons.length === 1 && groups.length !== 8) return false;
  if (doubleColons.length === 2 && groups.length > 7) return false;
  return groups.every((g) => /^[0-9a-fA-F]{1,4}$/.test(g) || _proxyIsIPv4(g));
}

function _proxyParsePort(val) {
  if (typeof val === 'number') {
    return Number.isInteger(val) && val >= 1 && val <= 65535 ? val : null;
  }
  if (typeof val === 'string') {
    const t = val.trim();
    if (!/^\d{1,5}$/.test(t)) return null;
    const n = Number(t);
    return Number.isInteger(n) && n >= 1 && n <= 65535 ? n : null;
  }
  return null;
}

function _proxyNormalizeProto(raw) {
  if (typeof raw !== 'string') return null;
  const p = raw.trim().toLowerCase();
  return PROXY_ALLOWED_PROTOCOLS.has(p) ? p : null;
}

function _proxyFlagTrue(v) {
  return v === true || v === 1 || v === '1' || String(v || '').toLowerCase() === 'true';
}

function _proxyFiniteNum(v, min, max) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  if (min !== undefined && n < min) return null;
  if (max !== undefined && n > max) return null;
  return n;
}

function _proxyCleanStr(v) {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  return s ? s : null;
}

function _proxyLooksLikeHtml(text) {
  if (typeof text !== 'string') return false;
  const head = text.trimStart().slice(0, 256).toLowerCase();
  return (
    head.startsWith('<!doctype html') ||
    head.startsWith('<html') ||
    head.startsWith('<head') ||
    head.startsWith('<body') ||
    /<title[\s>]/i.test(head)
  );
}

function _proxyParseEndpointString(str) {
  if (typeof str !== 'string') return null;
  const trimmed = str.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  let protocol = null;
  let rest = trimmed;
  const schemeMatch = rest.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/(.+)$/);
  if (schemeMatch) {
    protocol = _proxyNormalizeProto(schemeMatch[1]);
    if (!protocol) return null;
    rest = schemeMatch[2];
  }
  // Reject paths, queries, credentials, or fragments in raw proxy endpoints
  if (/[/?#@]/.test(rest)) return null;

  let host = '';
  let portStr = '';
  if (rest.startsWith('[')) {
    const closeIdx = rest.indexOf(']:');
    if (closeIdx < 2) return null;
    host = rest.slice(1, closeIdx);
    portStr = rest.slice(closeIdx + 2);
    if (!_proxyIsIPv6(host)) return null;
  } else {
    const colonIdx = rest.lastIndexOf(':');
    if (colonIdx <= 0 || rest.indexOf(':') !== colonIdx) return null;
    host = rest.slice(0, colonIdx);
    portStr = rest.slice(colonIdx + 1);
    if (!_proxyIsIPv4(host)) return null;
  }

  const port = _proxyParsePort(portStr);
  if (port === null) return null;
  return { host, port, protocol };
}

function normalizeProxyRecord(value, source) {
  const sourceId = source && source.id ? String(source.id) : 'unknown';
  const sourceProto = source ? _proxyNormalizeProto(source.proxyType) : null;

  if (typeof value === 'string') {
    const parsed = _proxyParseEndpointString(value);
    if (!parsed) return null;
    return {
      host: parsed.host,
      port: parsed.port,
      protocol: parsed.protocol || sourceProto || 'unknown',
      sourceId,
      country: null,
      anonymity: null,
      latency: null,
      uptime: null,
      raw: null,
    };
  }

  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;

  let host = null;
  let port = null;
  let protocol = null;

  // Prefer explicit ip, then host, then structured proxy string
  const ipCandidate = _proxyCleanStr(value.ip);
  const hostCandidate = _proxyCleanStr(value.host);
  if (ipCandidate && (_proxyIsIPv4(ipCandidate) || _proxyIsIPv6(ipCandidate))) {
    host = ipCandidate.replace(/^\[|\]$/g, '');
  } else if (hostCandidate && (_proxyIsIPv4(hostCandidate) || _proxyIsIPv6(hostCandidate))) {
    host = hostCandidate.replace(/^\[|\]$/g, '');
  }

  port = _proxyParsePort(value.port);

  if (typeof value.proxy === 'string') {
    const parsed = _proxyParseEndpointString(value.proxy);
    if (parsed) {
      if (!host) host = parsed.host;
      if (port === null) port = parsed.port;
      if (parsed.protocol) protocol = parsed.protocol;
    }
  }

  if (!host || port === null) return null;

  if (!protocol) {
    protocol = _proxyNormalizeProto(value.protocol) || _proxyNormalizeProto(value.type);
  }
  if (!protocol) {
    if (_proxyFlagTrue(value.socks5)) protocol = 'socks5';
    else if (_proxyFlagTrue(value.socks4)) protocol = 'socks4';
    else if (_proxyFlagTrue(value.ssl) || _proxyFlagTrue(value.https)) protocol = 'https';
    else if (_proxyFlagTrue(value.http)) protocol = 'http';
  }
  if (!protocol) {
    protocol = sourceProto || 'unknown';
  }

  const country =
    _proxyCleanStr(value.country_code) ||
    _proxyCleanStr(value.geolocation && value.geolocation.country) ||
    _proxyCleanStr(value.country) ||
    null;

  const anonymity =
    _proxyCleanStr(value.anonymity) ||
    (value.anon !== undefined && value.anon !== null && String(value.anon).trim() !== ''
      ? String(value.anon).trim()
      : null);

  const latency =
    _proxyFiniteNum(value.latency, 0) ??
    _proxyFiniteNum(value.response_time, 0) ??
    _proxyFiniteNum(value.delay, 0) ??
    null;

  const uptime =
    _proxyFiniteNum(value.uptime_percent, 0, 100) ?? _proxyFiniteNum(value.uptime, 0, 100) ?? null;

  return {
    host,
    port,
    protocol,
    sourceId,
    country,
    anonymity,
    latency,
    uptime,
    raw: null,
  };
}

function getProxyCanonicalKey(record) {
  if (!record || !record.host || !record.port) return '';
  const hostPart = record.host.includes(':') ? `[${record.host}]` : record.host;
  if (record.protocol && record.protocol !== 'unknown') {
    return `${record.protocol}://${hostPart}:${record.port}`;
  }
  return `${hostPart}:${record.port}`;
}

function deduplicateProxies(records) {
  const map = new Map();
  let duplicatesRemoved = 0;
  for (const rec of Array.isArray(records) ? records : []) {
    if (!rec || !rec.host || !rec.port) continue;
    const key = getProxyCanonicalKey(rec);
    if (!key) continue;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        ...rec,
        raw: null,
        sources: Array.isArray(rec.sources) ? [...new Set(rec.sources)] : [rec.sourceId],
      });
    } else {
      duplicatesRemoved++;
      if (rec.sourceId && !existing.sources.includes(rec.sourceId)) {
        existing.sources.push(rec.sourceId);
      }
      if (Array.isArray(rec.sources)) {
        for (const sid of rec.sources) {
          if (sid && !existing.sources.includes(sid)) existing.sources.push(sid);
        }
      }
      if (existing.country === null && rec.country !== null) existing.country = rec.country;
      if (existing.anonymity === null && rec.anonymity !== null) existing.anonymity = rec.anonymity;
      if (existing.latency === null && rec.latency !== null) existing.latency = rec.latency;
      if (existing.uptime === null && rec.uptime !== null) existing.uptime = rec.uptime;
    }
  }
  return {
    items: Array.from(map.values()),
    duplicatesRemoved,
  };
}

function _proxyParseRetryAfterMs(headerVal, nowMs) {
  const defaultMs = 60 * 1000;
  if (!headerVal) return defaultMs;
  const trimmed = String(headerVal).trim();
  if (/^\d+$/.test(trimmed)) {
    const secs = Number(trimmed);
    return Math.max(1000, secs * 1000);
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const diff = dateMs - (nowMs || Date.now());
    return Math.max(1000, diff);
  }
  return defaultMs;
}

class ProxySourceError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ProxySourceError';
    this.code = details.code || 'FETCH_FAILED';
    this.statusCode = details.statusCode ?? null;
    this.corsReadable = details.corsReadable ?? null;
    this.retryAfterMs = details.retryAfterMs ?? null;
    this.retryAfterUntil = details.retryAfterUntil ?? 0;
  }
}

async function _proxyFetchText(url, externalSignal, options = {}) {
  const fetchFn = typeof options.fetchImpl === 'function' ? options.fetchImpl : fetch;
  const timeoutMs =
    Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : PROXY_FETCH_TIMEOUT_MS;
  const ctl = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => ctl.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      ctl.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    ctl.abort();
  }, timeoutMs);

  try {
    const response = await fetchFn(url, {
      method: 'GET',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      signal: ctl.signal,
    });

    const acao =
      response.headers && typeof response.headers.get === 'function'
        ? response.headers.get('access-control-allow-origin')
        : null;
    const corsReadable =
      acao !== null
        ? true
        : response.type === 'cors' || response.type === 'basic' || response.type === 'default';

    if (response.status === 429) {
      const retryHeader =
        response.headers && typeof response.headers.get === 'function'
          ? response.headers.get('retry-after')
          : null;
      const now = typeof options.now === 'function' ? options.now() : Date.now();
      const retryAfterMs = _proxyParseRetryAfterMs(retryHeader, now);
      throw new ProxySourceError(
        `HTTP 429 Too Many Requests (Retry-After: ${retryHeader || 'default 60s'})`,
        {
          code: 'RATE_LIMITED',
          statusCode: 429,
          corsReadable,
          retryAfterMs,
          retryAfterUntil: now + retryAfterMs,
        },
      );
    }

    if (!response.ok) {
      throw new ProxySourceError(`HTTP ${response.status}`, {
        code: 'HTTP_ERROR',
        statusCode: response.status,
        corsReadable,
      });
    }

    const text = await response.text();
    if (_proxyLooksLikeHtml(text)) {
      throw new ProxySourceError('Response body is HTML instead of proxy data', {
        code: 'INVALID_HTML',
        statusCode: response.status,
        corsReadable,
      });
    }

    return {
      statusCode: response.status,
      corsReadable,
      acao,
      text,
    };
  } catch (err) {
    if (err instanceof ProxySourceError) throw err;
    if (timedOut) {
      throw new ProxySourceError(`Request timed out after ${timeoutMs}ms`, {
        code: 'TIMEOUT',
        statusCode: null,
        corsReadable: null,
      });
    }
    if (err && err.name === 'AbortError') {
      throw new ProxySourceError('Request aborted', {
        code: 'ABORTED',
        statusCode: null,
        corsReadable: null,
      });
    }
    throw new ProxySourceError(err && err.message ? err.message : 'Network or CORS error', {
      code: 'NETWORK_ERROR',
      statusCode: null,
      corsReadable: false,
    });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

async function fetchProxyJSON(source, signal, options = {}) {
  const targetUrl = options.url || (source && source.url);
  if (!targetUrl) {
    throw new ProxySourceError('Missing source URL', { code: 'INVALID_SOURCE' });
  }
  const res = await _proxyFetchText(targetUrl, signal, options);
  const trimmed = res.text.trim();
  if (!trimmed) {
    throw new ProxySourceError('Empty JSON response body', {
      code: 'EMPTY_BODY',
      statusCode: res.statusCode,
      corsReadable: res.corsReadable,
    });
  }

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch (e) {
    throw new ProxySourceError('Invalid JSON syntax', {
      code: 'INVALID_JSON',
      statusCode: res.statusCode,
      corsReadable: res.corsReadable,
    });
  }

  let rawItems = null;
  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (parsed && typeof parsed === 'object') {
    for (const k of ['proxies', 'data', 'list', 'items', 'results']) {
      if (Array.isArray(parsed[k])) {
        rawItems = parsed[k];
        break;
      }
    }
  }

  if (!Array.isArray(rawItems)) {
    throw new ProxySourceError('JSON response does not contain a recognized array', {
      code: 'INVALID_JSON_SHAPE',
      statusCode: res.statusCode,
      corsReadable: res.corsReadable,
    });
  }

  return {
    statusCode: res.statusCode,
    corsReadable: res.corsReadable,
    acao: res.acao,
    rawItems,
  };
}

async function fetchProxyTXT(source, signal, options = {}) {
  const targetUrl = options.url || (source && source.url);
  if (!targetUrl) {
    throw new ProxySourceError('Missing source URL', { code: 'INVALID_SOURCE' });
  }
  const res = await _proxyFetchText(targetUrl, signal, options);
  const lines = res.text.split(/\r?\n/);
  const headerRe =
    /^(ip|host|proxy|address|server)(\s*[:,;\t]\s*(port|protocol|type|country|anonymity).*|\s*)$/i;
  const rawItems = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('#') || line.startsWith('//') || line.startsWith(';')) continue;
    if (headerRe.test(line)) continue;
    rawItems.push(line);
  }
  return {
    statusCode: res.statusCode,
    corsReadable: res.corsReadable,
    acao: res.acao,
    rawItems,
  };
}

function _proxyCacheKey(sourceId) {
  return PROXY_CACHE_PREFIX + sourceId;
}

function _proxyReadCache(sourceId, nowMs) {
  const now = nowMs || Date.now();
  let entry = _proxyMemCache.get(sourceId) || null;
  if (!entry) {
    try {
      const raw =
        typeof localStorage !== 'undefined' ? localStorage.getItem(_proxyCacheKey(sourceId)) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
          entry = parsed;
          _proxyMemCache.set(sourceId, entry);
        }
      }
    } catch (e) {
      // Storage unavailable or corrupted: continue with session memory only
    }
  }
  if (!entry) return null;
  return {
    ...entry,
    expired: now >= entry.expiresAt,
  };
}

function _proxyWriteCache(source, entry) {
  _proxyMemCache.set(source.id, entry);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(_proxyCacheKey(source.id), JSON.stringify(entry));
    }
    return { persisted: true, storage: 'localStorage+memory' };
  } catch (e) {
    // QuotaExceededError or SecurityError: stay alive in session memory only
    return {
      persisted: false,
      storage: 'memory-only',
      error: e && e.message ? e.message : 'storage unavailable',
    };
  }
}

function _proxyClearCache(sourceId) {
  if (sourceId) {
    _proxyMemCache.delete(sourceId);
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(_proxyCacheKey(sourceId));
    } catch (e) {}
    return;
  }
  _proxyMemCache.clear();
  try {
    if (typeof localStorage !== 'undefined') {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PROXY_CACHE_PREFIX)) keys.push(k);
      }
      for (const k of keys) localStorage.removeItem(k);
    }
  } catch (e) {}
}

function _proxyResolveSource(sourceOrId) {
  if (typeof sourceOrId === 'string') {
    for (const m of ['primary', 'fallbackA', 'fallbackB']) {
      const hit = CORE_PROXY_SOURCES[m].find((s) => s.id === sourceOrId);
      if (hit) return hit;
    }
    return null;
  }
  return sourceOrId && typeof sourceOrId === 'object' ? sourceOrId : null;
}

async function _proxyFetchAndNormalizeOne(source, targetUrl, signal, options) {
  const fetcher = source.format === 'json' ? fetchProxyJSON : fetchProxyTXT;
  const fetched = await fetcher(source, signal, { ...options, url: targetUrl });
  const normalized = [];
  let invalidItems = 0;
  for (const rawItem of fetched.rawItems) {
    const rec = normalizeProxyRecord(rawItem, source);
    if (rec) normalized.push(rec);
    else invalidItems++;
  }
  const deduped = deduplicateProxies(normalized);
  return {
    statusCode: fetched.statusCode,
    corsReadable: fetched.corsReadable,
    acao: fetched.acao,
    rawCount: fetched.rawItems.length,
    validBeforeDedup: normalized.length,
    invalidItems,
    duplicatesRemoved: deduped.duplicatesRemoved,
    items: deduped.items,
  };
}

async function testProxySource(sourceOrId, options = {}) {
  const source = _proxyResolveSource(sourceOrId);
  if (!source) {
    throw new ProxySourceError(`Unknown proxy source: ${String(sourceOrId)}`, {
      code: 'UNKNOWN_SOURCE',
    });
  }

  const nowFn = typeof options.now === 'function' ? options.now : Date.now;
  const now = nowFn();

  // Respect active HTTP 429 Retry-After window
  if (!options.ignoreRateLimit && source.retryAfterUntil && now < source.retryAfterUntil) {
    const waitMs = source.retryAfterUntil - now;
    source.status = 'rate-limited';
    source.fromCache = false;
    return {
      sourceId: source.id,
      matrix: source.matrix,
      startedAt: now,
      finishedAt: now,
      latencyMs: 0,
      statusCode: 429,
      corsReadable: source.corsReadable,
      ok: false,
      status: 'rate-limited',
      listStatus: 'rate-limited',
      rawCount: 0,
      itemCount: 0,
      duplicatesRemoved: 0,
      format: source.format,
      proxyType: source.proxyType,
      error: `Rate limited; retry after ${Math.ceil(waitMs / 1000)}s`,
      retryAfterUntil: source.retryAfterUntil,
      usedMirror: false,
      fromCache: false,
      browserFetchProxyUsable: false,
    };
  }

  // Return fresh cache unless forceRefresh is explicitly requested
  if (!options.forceRefresh) {
    const cached = _proxyReadCache(source.id, now);
    if (cached && !cached.expired) {
      source.status = cached.status;
      source.listStatus = cached.listStatus || 'ready';
      source.itemCount = cached.itemCount;
      source.rawCount = cached.rawCount ?? cached.itemCount;
      source.duplicatesRemoved = cached.duplicatesRemoved ?? 0;
      source.usedMirror = Boolean(cached.usedMirror);
      source.fromCache = true;
      source.corsReadable = cached.corsReadable ?? source.corsReadable;
      source.statusCode = cached.statusCode ?? source.statusCode;
      return {
        sourceId: source.id,
        matrix: source.matrix,
        startedAt: now,
        finishedAt: now,
        latencyMs: 0,
        statusCode: cached.statusCode ?? 200,
        corsReadable: cached.corsReadable ?? null,
        ok: cached.status === 'ready' || cached.status === 'catalog-only',
        status: cached.status,
        listStatus: cached.listStatus || 'ready',
        rawCount: cached.rawCount ?? cached.itemCount,
        itemCount: cached.itemCount,
        duplicatesRemoved: cached.duplicatesRemoved ?? 0,
        format: source.format,
        proxyType: source.proxyType,
        error: '',
        usedMirror: Boolean(cached.usedMirror),
        fromCache: true,
        browserFetchProxyUsable: Boolean(source.browserFetchProxyUsable),
      };
    } else if (cached && cached.expired) {
      source.status = 'stale';
    }
  }

  // Prevent concurrent duplicate requests for the same source
  if (_proxyInFlight.has(source.id)) {
    return _proxyInFlight.get(source.id);
  }

  const task = (async () => {
    const startedAt = nowFn();
    source.status = 'loading';
    source.fromCache = false;
    source.lastChecked = startedAt;

    let usedMirror = false;
    let primaryError = '';
    let outcome = null;
    let finalErr = null;

    // 1. Always try primary URL first (never jsDelivr mirror first)
    try {
      outcome = await _proxyFetchAndNormalizeOne(source, source.url, options.signal, options);
      if (outcome.items.length === 0) {
        finalErr = new ProxySourceError(
          outcome.rawCount === 0
            ? 'Source returned empty list'
            : 'No valid proxy entries after validation',
          {
            code: outcome.rawCount === 0 ? 'EMPTY_LIST' : 'NO_VALID_ITEMS',
            statusCode: outcome.statusCode,
            corsReadable: outcome.corsReadable,
          },
        );
        primaryError = finalErr.message;
        outcome = null;
      }
    } catch (err) {
      finalErr =
        err instanceof ProxySourceError
          ? err
          : new ProxySourceError(err && err.message ? err.message : 'Unknown error');
      primaryError = finalErr.message;
    }

    // 2. Try mirror ONLY if primary failed, not 429 rate-limited, and mirror exists
    if (
      !outcome &&
      source.mirror &&
      options.allowMirror !== false &&
      (!finalErr || finalErr.code !== 'RATE_LIMITED')
    ) {
      try {
        const mirrorOutcome = await _proxyFetchAndNormalizeOne(
          source,
          source.mirror,
          options.signal,
          options,
        );
        if (mirrorOutcome.items.length > 0) {
          outcome = mirrorOutcome;
          usedMirror = true;
          finalErr = null;
        } else {
          finalErr = new ProxySourceError('Mirror returned empty or invalid proxy list', {
            code: mirrorOutcome.rawCount === 0 ? 'EMPTY_LIST' : 'NO_VALID_ITEMS',
            statusCode: mirrorOutcome.statusCode,
            corsReadable: mirrorOutcome.corsReadable,
          });
        }
      } catch (mirrorErr) {
        finalErr =
          mirrorErr instanceof ProxySourceError
            ? mirrorErr
            : new ProxySourceError(
                mirrorErr && mirrorErr.message ? mirrorErr.message : 'Mirror failed',
              );
      }
    }

    const finishedAt = nowFn();
    const latencyMs = Math.max(0, finishedAt - startedAt);
    source.latencyMs = latencyMs;
    source.usedMirror = usedMirror;
    source.fromCache = false;

    if (outcome && outcome.items.length > 0) {
      const isRawProxyList = source.transportType !== 'http-relay';
      const resolvedStatus = isRawProxyList ? 'catalog-only' : 'ready';
      const ttlMs =
        Number(options.ttlMs) > 0
          ? Number(options.ttlMs)
          : source.refreshMinutes
            ? source.refreshMinutes * 60 * 1000
            : PROXY_CACHE_TTL;

      source.status = resolvedStatus;
      source.listStatus = 'ready';
      source.operational = true;
      source.browserFetchProxyUsable = !isRawProxyList;
      source.requiresRelay = isRawProxyList;
      source.lastSuccess = finishedAt;
      source.successCount++;
      source.statusCode = outcome.statusCode;
      source.corsReadable = outcome.corsReadable;
      source.rawCount = outcome.rawCount;
      source.itemCount = outcome.items.length;
      source.duplicatesRemoved = outcome.duplicatesRemoved;
      source.lastError = usedMirror ? `Primary failed (${primaryError}); succeeded via mirror` : '';

      const cacheEntry = {
        cachedAt: finishedAt,
        expiresAt: finishedAt + ttlMs,
        sourceId: source.id,
        sourceName: source.name,
        matrix: source.matrix,
        format: source.format,
        proxyType: source.proxyType,
        status: resolvedStatus,
        listStatus: 'ready',
        statusCode: outcome.statusCode,
        corsReadable: outcome.corsReadable,
        usedMirror,
        rawCount: outcome.rawCount,
        duplicatesRemoved: outcome.duplicatesRemoved,
        itemCount: outcome.items.length,
        items: outcome.items,
      };
      const storageInfo = _proxyWriteCache(source, cacheEntry);

      return {
        sourceId: source.id,
        matrix: source.matrix,
        startedAt,
        finishedAt,
        latencyMs,
        statusCode: outcome.statusCode,
        corsReadable: outcome.corsReadable,
        acao: outcome.acao ?? null,
        ok: true,
        status: resolvedStatus,
        listStatus: 'ready',
        rawCount: outcome.rawCount,
        validBeforeDedup: outcome.validBeforeDedup,
        invalidItems: outcome.invalidItems,
        itemCount: outcome.items.length,
        duplicatesRemoved: outcome.duplicatesRemoved,
        format: source.format,
        proxyType: source.proxyType,
        error: '',
        primaryError: usedMirror ? primaryError : '',
        usedMirror,
        fromCache: false,
        storage: storageInfo.storage,
        browserFetchProxyUsable: !isRawProxyList,
      };
    }

    // Failure path: preserve source definition, disable operationally, record error
    const errCode = finalErr ? finalErr.code : 'FETCH_FAILED';
    let failStatus = 'failed';
    if (errCode === 'RATE_LIMITED') failStatus = 'rate-limited';
    else if (errCode === 'EMPTY_LIST' || errCode === 'EMPTY_BODY') failStatus = 'empty';
    else if (
      errCode === 'INVALID_JSON' ||
      errCode === 'INVALID_JSON_SHAPE' ||
      errCode === 'INVALID_HTML' ||
      errCode === 'NO_VALID_ITEMS'
    )
      failStatus = 'invalid';

    source.status = failStatus;
    source.listStatus = failStatus;
    source.operational = false;
    source.lastFailure = finishedAt;
    source.failureCount++;
    source.statusCode = finalErr ? finalErr.statusCode : null;
    source.corsReadable = finalErr ? finalErr.corsReadable : false;
    source.rawCount = 0;
    source.itemCount = 0;
    source.duplicatesRemoved = 0;
    source.lastError = finalErr ? finalErr.message : 'Unknown error';
    if (failStatus === 'rate-limited' && finalErr && finalErr.retryAfterUntil) {
      source.retryAfterUntil = finalErr.retryAfterUntil;
    }

    return {
      sourceId: source.id,
      matrix: source.matrix,
      startedAt,
      finishedAt,
      latencyMs,
      statusCode: source.statusCode,
      corsReadable: source.corsReadable,
      ok: false,
      status: failStatus,
      listStatus: failStatus,
      rawCount: 0,
      itemCount: 0,
      duplicatesRemoved: 0,
      format: source.format,
      proxyType: source.proxyType,
      error: source.lastError,
      retryAfterUntil: source.retryAfterUntil || 0,
      usedMirror,
      fromCache: false,
      browserFetchProxyUsable: false,
    };
  })().finally(() => {
    _proxyInFlight.delete(source.id);
  });

  _proxyInFlight.set(source.id, task);
  return task;
}

const CoreProxyRegistry = (() => {
  const MATRICES = ['primary', 'fallbackA', 'fallbackB'];

  function allSources() {
    return [
      ...CORE_PROXY_SOURCES.primary,
      ...CORE_PROXY_SOURCES.fallbackA,
      ...CORE_PROXY_SOURCES.fallbackB,
    ];
  }

  function list(filter = {}) {
    return allSources()
      .filter((s) => {
        if (filter.matrix && s.matrix !== filter.matrix) return false;
        if (filter.format && s.format !== filter.format) return false;
        if (filter.proxyType && s.proxyType !== filter.proxyType) return false;
        if (filter.status && s.status !== filter.status) return false;
        if (filter.enabledOnly && !s.enabled) return false;
        return true;
      })
      .map((s) => ({
        id: s.id,
        name: s.name,
        matrix: s.matrix,
        format: s.format,
        url: s.url,
        mirror: s.mirror,
        proxyType: s.proxyType,
        scope: s.scope,
        country: s.country,
        refreshMinutes: s.refreshMinutes,
        enabled: s.enabled,
        operational: s.operational,
        status: s.status,
        listStatus: s.listStatus,
        browserFetchProxyUsable: s.browserFetchProxyUsable,
        requiresRelay: s.requiresRelay,
        lastChecked: s.lastChecked,
        lastSuccess: s.lastSuccess,
        lastFailure: s.lastFailure,
        latencyMs: s.latencyMs,
        statusCode: s.statusCode,
        corsReadable: s.corsReadable,
        usedMirror: s.usedMirror,
        fromCache: s.fromCache,
        rawCount: s.rawCount,
        itemCount: s.itemCount,
        duplicatesRemoved: s.duplicatesRemoved,
        failureCount: s.failureCount,
        successCount: s.successCount,
        lastError: s.lastError,
      }));
  }

  function getSource(id) {
    return _proxyResolveSource(id);
  }

  async function test(idOrSource, options = {}) {
    if (!idOrSource) {
      return testMatrix('primary', options);
    }
    if (typeof idOrSource === 'string' && MATRICES.includes(idOrSource)) {
      return testMatrix(idOrSource, options);
    }
    return testProxySource(idOrSource, options);
  }

  async function testMatrix(matrixName = 'primary', options = {}) {
    if (!MATRICES.includes(matrixName)) {
      throw new ProxySourceError(`Unknown matrix: ${String(matrixName)}`, {
        code: 'UNKNOWN_MATRIX',
      });
    }
    const sources = CORE_PROXY_SOURCES[matrixName].filter(
      (s) => options.includeDisabled || s.enabled,
    );
    const results = [];
    for (const src of sources) {
      results.push(await testProxySource(src, options));
    }
    return {
      matrix: matrixName,
      tested: results.length,
      succeeded: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
      results,
    };
  }

  async function testWithFallback(options = {}) {
    const primary = await testMatrix('primary', options);
    const out = { primary, fallbackA: null, fallbackB: null, activeMatrix: 'primary' };
    if (primary.succeeded > 0 && !options.forceFallbacks) {
      return out;
    }
    out.fallbackA = await testMatrix('fallbackA', options);
    if (out.fallbackA.succeeded > 0 && !options.forceFallbacks) {
      out.activeMatrix = 'fallbackA';
      return out;
    }
    out.fallbackB = await testMatrix('fallbackB', options);
    out.activeMatrix = out.fallbackB.succeeded > 0 ? 'fallbackB' : 'none';
    return out;
  }

  function getCached(idOrMatrix, options = {}) {
    const now = typeof options.now === 'function' ? options.now() : Date.now();
    if (!idOrMatrix) {
      const out = {};
      for (const s of allSources()) {
        const c = _proxyReadCache(s.id, now);
        if (c) out[s.id] = c;
      }
      return out;
    }
    if (MATRICES.includes(idOrMatrix)) {
      const out = {};
      for (const s of CORE_PROXY_SOURCES[idOrMatrix]) {
        const c = _proxyReadCache(s.id, now);
        if (c) out[s.id] = c;
      }
      return out;
    }
    return _proxyReadCache(idOrMatrix, now);
  }

  function getPool(options = {}) {
    // By default read ONLY primary matrix; never mix fallback matrices unless explicitly requested
    const matrices =
      Array.isArray(options.matrices) && options.matrices.length
        ? options.matrices.filter((m) => MATRICES.includes(m))
        : [options.matrix && MATRICES.includes(options.matrix) ? options.matrix : 'primary'];
    const now = typeof options.now === 'function' ? options.now() : Date.now();
    const collected = [];
    const includedSources = [];
    for (const m of matrices) {
      for (const s of CORE_PROXY_SOURCES[m]) {
        if (!s.enabled || !s.operational) continue;
        if (options.protocol && s.proxyType !== 'all' && s.proxyType !== options.protocol) continue;
        const c = _proxyReadCache(s.id, now);
        if (!c || (c.expired && !options.allowStale)) continue;
        if (c.status !== 'ready' && c.status !== 'catalog-only') continue;
        includedSources.push(s.id);
        for (const item of c.items) {
          if (options.protocol && item.protocol !== options.protocol) continue;
          collected.push(item);
        }
      }
    }
    const deduped = deduplicateProxies(collected);
    return {
      matrices,
      includedSources,
      totalBeforeDedup: collected.length,
      duplicatesRemoved: deduped.duplicatesRemoved,
      count: deduped.items.length,
      browserFetchProxyUsable: false,
      requiresRelay: true,
      items: deduped.items,
    };
  }

  function stats() {
    const byMatrix = { primary: 0, fallbackA: 0, fallbackB: 0 };
    const byStatus = {};
    const byFormat = {};
    const byProxyType = {};
    let totalItems = 0;
    let totalDuplicatesRemoved = 0;
    for (const s of allSources()) {
      byMatrix[s.matrix] = (byMatrix[s.matrix] || 0) + 1;
      byStatus[s.status] = (byStatus[s.status] || 0) + 1;
      byFormat[s.format] = (byFormat[s.format] || 0) + 1;
      byProxyType[s.proxyType] = (byProxyType[s.proxyType] || 0) + 1;
      totalItems += s.itemCount || 0;
      totalDuplicatesRemoved += s.duplicatesRemoved || 0;
    }
    return {
      version: '0.1.7',
      phase: 1,
      totalSources: allSources().length,
      cacheTtlMs: PROXY_CACHE_TTL,
      timeoutMs: PROXY_FETCH_TIMEOUT_MS,
      activeRoutingEnabled: false,
      byMatrix,
      byStatus,
      byFormat,
      byProxyType,
      totalItems,
      totalDuplicatesRemoved,
    };
  }

  return Object.freeze({
    version: '0.1.7',
    cacheTtlMs: PROXY_CACHE_TTL,
    timeoutMs: PROXY_FETCH_TIMEOUT_MS,
    matrices: MATRICES,
    sources: CORE_PROXY_SOURCES,
    list,
    getSource,
    test,
    testMatrix,
    testWithFallback,
    getCached,
    getPool,
    deduplicate: deduplicateProxies,
    normalize: normalizeProxyRecord,
    clearCache: _proxyClearCache,
    stats,
  });
})();

if (typeof globalThis !== 'undefined') {
  globalThis.CoreProxyRegistry = CoreProxyRegistry;
}
/* ===== END CORE PROXY SOURCE REGISTRY ===== */

/* ===== CORE REQUEST ROUTER (PHASE 2 — CORE 0.1.8) ===== */
/*
Phase 2 infrastructure layer: unified request router, per-service priority & fallback
matrices, timeout/abort/retry/429 handling, per-service cache, deduplication, and
privacy-safe internal telemetry.
NOT connected to existing CoreAI, CoreSearch, YouTube, Islamic, Reader, or Weather
flows in Phase 2 (deferred to Phase 3).
Public proxies are NEVER enabled by default (allowProxy = false) and NEVER permitted
for sensitive services (AI, Fatwa, Islamic texts, private Reader URLs, or user data).
*/
