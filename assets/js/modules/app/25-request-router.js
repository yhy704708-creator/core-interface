/* --- modules/app/25-request-router.js --- */
const CORE_ROUTER_SCHEMA_VERSION = 1;
const CORE_ROUTER_DEFAULT_TIMEOUT_MS = 10000;
const CORE_ROUTER_RETRY_DELAYS_MS = Object.freeze([300, 800, 1500]);
const CORE_ROUTER_MAX_ATTEMPTS_PER_SOURCE = 2;
const CORE_ROUTER_MAX_INLINE_429_WAIT_MS = 1500;
const CORE_ROUTER_DEFAULT_429_BACKOFF_MS = 30000;
const CORE_ROUTER_STATS_LIMIT = 200;
const CORE_ROUTER_STATS_STORAGE_KEY = 'core:req:stats:v1';
const CORE_ROUTER_CACHE_PREFIX = 'core:svc:cache:v1:';

const CORE_REQUEST_STATUS_META = Object.freeze({
  'direct-success': Object.freeze({
    code: 'direct-success',
    tone: 'green',
    emergency: false,
    terminal: true,
  }),
  'direct-failure': Object.freeze({
    code: 'direct-failure',
    tone: 'failure',
    emergency: false,
    terminal: false,
  }),
  'fallback-success': Object.freeze({
    code: 'fallback-success',
    tone: 'orange-light',
    emergency: false,
    terminal: true,
  }),
  retrying: Object.freeze({
    code: 'retrying',
    tone: 'orange-dark',
    emergency: false,
    terminal: false,
  }),
  'emergency-success': Object.freeze({
    code: 'emergency-success',
    tone: 'red',
    emergency: true,
    terminal: true,
  }),
  'emergency-failure': Object.freeze({
    code: 'emergency-failure',
    tone: 'red-failure',
    emergency: true,
    terminal: true,
  }),
  cached: Object.freeze({ code: 'cached', tone: 'gray', emergency: false, terminal: true }),
  cancelled: Object.freeze({ code: 'cancelled', tone: 'gray', emergency: false, terminal: true }),
});

// Confirmed existing Worker endpoints already present in Core.0.1.7.html (registered strictly as emergency-only, never primary)
const CORE_CONFIRMED_WORKERS = Object.freeze({
  search: 'https://gentle-night-26b5.yhdtjkehcgns.workers.dev/',
  ai: 'https://misty-glade-4ddb.uq08aqyqf.workers.dev/',
  reader: 'https://young-tree-21bb.frhgfhuyhfh.workers.dev/',
});

function _routerCreateServiceConfig(cfg) {
  return {
    id: cfg.id,
    cacheKey: cfg.cacheKey,
    schemaVersion: cfg.schemaVersion || CORE_ROUTER_SCHEMA_VERSION,
    timeoutMs: cfg.timeoutMs || CORE_ROUTER_DEFAULT_TIMEOUT_MS,
    cacheTtlMs: cfg.cacheTtlMs ?? 5 * 60 * 1000,
    cachePersistent: cfg.cachePersistent !== false,
    maxAttemptsPerSource: Math.min(
      2,
      Math.max(1, cfg.maxAttemptsPerSource || CORE_ROUTER_MAX_ATTEMPTS_PER_SOURCE),
    ),
    retryDelaysMs: Array.isArray(cfg.retryDelaysMs)
      ? cfg.retryDelaysMs.slice()
      : CORE_ROUTER_RETRY_DELAYS_MS.slice(),
    mode: cfg.mode === 'bounded-race' ? 'bounded-race' : 'sequential',
    allowBoundedRace: Boolean(cfg.allowBoundedRace),
    maxParallel: Math.min(2, Math.max(1, cfg.maxParallel || 1)),
    emptyIsInvalid: cfg.emptyIsInvalid !== false,
    allowProxyDefault: false,
    proxyEligible: Boolean(cfg.proxyEligible),
    sensitive: Boolean(cfg.sensitive),
    activeInPhase2: false,
    emergencyWorker: cfg.emergencyWorker || null,
    sources: {
      directPrimary: [],
      directSecondary: [],
      fallback: [],
      emergency: cfg.emergencyWorker
        ? [
            {
              id: `${cfg.id}-confirmed-worker`,
              service: cfg.id,
              stage: 'emergency',
              url: cfg.emergencyWorker,
              confirmedInFile: true,
              adapterDeferredToPhase3: true,
              execute: null,
            },
          ]
        : [],
    },
  };
}

const CORE_REQUEST_SERVICES = {
  ai: _routerCreateServiceConfig({
    id: 'ai',
    cacheKey: 'CORE_CACHE_AI',
    timeoutMs: 15000,
    cacheTtlMs: 0,
    cachePersistent: false,
    proxyEligible: false,
    sensitive: true,
    emergencyWorker: CORE_CONFIRMED_WORKERS.ai,
  }),
  'general-search': _routerCreateServiceConfig({
    id: 'general-search',
    cacheKey: 'CORE_CACHE_SEARCH',
    timeoutMs: 10000,
    cacheTtlMs: 5 * 60 * 1000,
    allowBoundedRace: true,
    maxParallel: 2,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: CORE_CONFIRMED_WORKERS.search,
  }),
  wikipedia: _routerCreateServiceConfig({
    id: 'wikipedia',
    cacheKey: 'CORE_CACHE_WIKIPEDIA',
    timeoutMs: 10000,
    cacheTtlMs: 30 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  youtube: _routerCreateServiceConfig({
    id: 'youtube',
    cacheKey: 'CORE_CACHE_YOUTUBE',
    timeoutMs: 10000,
    cacheTtlMs: 10 * 60 * 1000,
    allowBoundedRace: true,
    maxParallel: 2,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  images: _routerCreateServiceConfig({
    id: 'images',
    cacheKey: 'CORE_CACHE_IMAGES',
    timeoutMs: 10000,
    cacheTtlMs: 15 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  audio: _routerCreateServiceConfig({
    id: 'audio',
    cacheKey: 'CORE_CACHE_AUDIO',
    timeoutMs: 10000,
    cacheTtlMs: 15 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  books: _routerCreateServiceConfig({
    id: 'books',
    cacheKey: 'CORE_CACHE_BOOKS',
    timeoutMs: 10000,
    cacheTtlMs: 15 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  islamic: _routerCreateServiceConfig({
    id: 'islamic',
    cacheKey: 'CORE_CACHE_ISLAMIC',
    timeoutMs: 10000,
    cacheTtlMs: 15 * 60 * 1000,
    proxyEligible: false,
    sensitive: true,
    emergencyWorker: null,
  }),
  quran: _routerCreateServiceConfig({
    id: 'quran',
    cacheKey: 'CORE_CACHE_QURAN',
    timeoutMs: 10000,
    cacheTtlMs: 60 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  hadith: _routerCreateServiceConfig({
    id: 'hadith',
    cacheKey: 'CORE_CACHE_HADITH',
    timeoutMs: 10000,
    cacheTtlMs: 60 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  tafsir: _routerCreateServiceConfig({
    id: 'tafsir',
    cacheKey: 'CORE_CACHE_TAFSIR',
    timeoutMs: 10000,
    cacheTtlMs: 60 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  fatwa: _routerCreateServiceConfig({
    id: 'fatwa',
    cacheKey: 'CORE_CACHE_FATWA',
    timeoutMs: 10000,
    cacheTtlMs: 15 * 60 * 1000,
    proxyEligible: false,
    sensitive: true,
    emergencyWorker: null,
  }),
  adhkar: _routerCreateServiceConfig({
    id: 'adhkar',
    cacheKey: 'CORE_CACHE_ADHKAR',
    timeoutMs: 10000,
    cacheTtlMs: 60 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  reader: _routerCreateServiceConfig({
    id: 'reader',
    cacheKey: 'CORE_CACHE_READER',
    timeoutMs: 12000,
    cacheTtlMs: 15 * 60 * 1000,
    proxyEligible: false,
    sensitive: true,
    emergencyWorker: CORE_CONFIRMED_WORKERS.reader,
  }),
  weather: _routerCreateServiceConfig({
    id: 'weather',
    cacheKey: 'CORE_CACHE_WEATHER',
    timeoutMs: 10000,
    cacheTtlMs: 10 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  research: _routerCreateServiceConfig({
    id: 'research',
    cacheKey: 'CORE_CACHE_RESEARCH',
    timeoutMs: 12000,
    cacheTtlMs: 30 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
  news: _routerCreateServiceConfig({
    id: 'news',
    cacheKey: 'CORE_CACHE_NEWS',
    timeoutMs: 10000,
    cacheTtlMs: 5 * 60 * 1000,
    proxyEligible: false,
    sensitive: false,
    emergencyWorker: null,
  }),
};

function _routerHashString(input) {
  const s = String(input ?? '');
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (c + i) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return 'qh_' + h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

function _routerStableSerialize(val) {
  if (val === null || val === undefined) return '';
  if (typeof val !== 'object') return String(val);
  if (Array.isArray(val)) return '[' + val.map(_routerStableSerialize).join(',') + ']';
  const keys = Object.keys(val).sort();
  return (
    '{' + keys.map((k) => JSON.stringify(k) + ':' + _routerStableSerialize(val[k])).join(',') + '}'
  );
}

function _routerBuildCacheKey(req, serviceCfg) {
  const service = serviceCfg.id;
  const locale =
    String(req.locale || 'en')
      .trim()
      .toLowerCase() || 'en';
  const query = String(req.query || '')
    .trim()
    .toLowerCase();
  const scope =
    String(req.scope || 'default')
      .trim()
      .toLowerCase() || 'default';
  const resultType =
    String(req.resultType || 'default')
      .trim()
      .toLowerCase() || 'default';
  const filters = _routerStableSerialize(req.filters || null);
  const sourceScope = req.sourceId ? String(req.sourceId) : 'any';
  const schema = req.schemaVersion || serviceCfg.schemaVersion || CORE_ROUTER_SCHEMA_VERSION;
  return `${service}|${locale}|${query}|${scope}|${resultType}|${filters}|${sourceScope}|v${schema}`;
}

function _routerContainsSensitiveData(obj) {
  if (!obj || typeof obj !== 'object') return false;
  const forbiddenKeys = new Set([
    'password',
    'passwd',
    'token',
    'accessToken',
    'refreshToken',
    'apiKey',
    'apikey',
    'authorization',
    'creditCard',
    'cvv',
    'secret',
  ]);
  const stack = [obj];
  let visited = 0;
  while (stack.length && visited < 200) {
    const cur = stack.pop();
    visited++;
    if (!cur || typeof cur !== 'object') continue;
    for (const k of Object.keys(cur)) {
      if (forbiddenKeys.has(k) || forbiddenKeys.has(k.toLowerCase())) return true;
      const v = cur[k];
      if (v && typeof v === 'object') stack.push(v);
    }
  }
  return false;
}

const CoreServiceCache = (() => {
  const buckets = new Map();
  let storageMode = 'localStorage+memory';

  function _bucket(service) {
    let b = buckets.get(service);
    if (!b) {
      b = new Map();
      buckets.set(service, b);
    }
    return b;
  }

  function _storageKey(service, cacheKey) {
    return `${CORE_ROUTER_CACHE_PREFIX}${service}:${_routerHashString(cacheKey)}`;
  }

  function get(service, cacheKey, options = {}) {
    const now = typeof options.now === 'function' ? options.now() : Date.now();
    const bucket = _bucket(service);
    let entry = bucket.get(cacheKey) || null;
    if (!entry && storageMode !== 'memory-only') {
      try {
        if (typeof localStorage !== 'undefined') {
          const raw = localStorage.getItem(_storageKey(service, cacheKey));
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.service === service && parsed.cacheKey === cacheKey) {
              entry = parsed;
              bucket.set(cacheKey, entry);
            }
          }
        }
      } catch (e) {
        storageMode = 'memory-only';
      }
    }
    if (!entry) return null;
    if (options.schemaVersion && entry.schemaVersion !== options.schemaVersion) return null;
    const expired = now >= entry.expiresAt;
    if (expired && !options.allowStale) return null;
    return { ...entry, expired };
  }

  function set(service, cacheKey, payload, options = {}) {
    const svc = CORE_REQUEST_SERVICES[service];
    if (!svc) return { stored: false, reason: 'unknown-service', storageMode };
    const ttlMs = Number(options.ttlMs ?? svc.cacheTtlMs);
    if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
      return { stored: false, reason: 'ttl-disabled', storageMode };
    }
    if (options.sensitive || options.privateContext || _routerContainsSensitiveData(payload.data)) {
      return { stored: false, reason: 'sensitive-excluded', storageMode };
    }
    const now = typeof options.now === 'function' ? options.now() : Date.now();
    const entry = {
      service,
      cacheKey,
      data: payload.data,
      cachedAt: now,
      expiresAt: now + ttlMs,
      sourceId: payload.sourceId || 'unknown',
      stage: payload.stage || 'direct-primary',
      status: payload.status || 200,
      schemaVersion: payload.schemaVersion || svc.schemaVersion || CORE_ROUTER_SCHEMA_VERSION,
    };
    _bucket(service).set(cacheKey, entry);

    const persistAllowed = svc.cachePersistent !== false && options.persist !== false;
    if (persistAllowed) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(_storageKey(service, cacheKey), JSON.stringify(entry));
        }
      } catch (e) {
        storageMode = 'memory-only';
        return { stored: true, persisted: false, storageMode };
      }
    }
    return {
      stored: true,
      persisted: persistAllowed && storageMode !== 'memory-only',
      storageMode,
    };
  }

  function invalidate(service, cacheKey) {
    if (service && cacheKey) {
      _bucket(service).delete(cacheKey);
      try {
        if (typeof localStorage !== 'undefined')
          localStorage.removeItem(_storageKey(service, cacheKey));
      } catch (e) {
        storageMode = 'memory-only';
      }
      return;
    }
    if (service) {
      _bucket(service).clear();
      try {
        if (typeof localStorage !== 'undefined') {
          const prefix = `${CORE_ROUTER_CACHE_PREFIX}${service}:`;
          const del = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith(prefix)) del.push(k);
          }
          for (const k of del) localStorage.removeItem(k);
        }
      } catch (e) {
        storageMode = 'memory-only';
      }
      return;
    }
    buckets.clear();
    try {
      if (typeof localStorage !== 'undefined') {
        const del = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(CORE_ROUTER_CACHE_PREFIX)) del.push(k);
        }
        for (const k of del) localStorage.removeItem(k);
      }
    } catch (e) {
      storageMode = 'memory-only';
    }
  }

  function getStorageMode() {
    return storageMode;
  }

  function resetStorageModeForTest() {
    storageMode = 'localStorage+memory';
  }

  // Named per-service handles (CORE_CACHE_AI, CORE_CACHE_SEARCH, CORE_CACHE_YOUTUBE, etc.)
  const handles = {};
  for (const svc of Object.values(CORE_REQUEST_SERVICES)) {
    handles[svc.cacheKey] = Object.freeze({
      service: svc.id,
      ttlMs: svc.cacheTtlMs,
      get: (key, opts) => get(svc.id, key, opts),
      set: (key, payload, opts) => set(svc.id, key, payload, opts),
      invalidate: (key) => invalidate(svc.id, key),
    });
  }

  return Object.freeze({
    prefix: CORE_ROUTER_CACHE_PREFIX,
    handles: Object.freeze(handles),
    buildKey: _routerBuildCacheKey,
    get,
    set,
    invalidate,
    getStorageMode,
    _resetStorageMode: resetStorageModeForTest,
  });
})();

const CoreRequestStats = (() => {
  let records = [];
  let storageMode = 'localStorage+memory';
  let loaded = false;

  function _ensureLoaded() {
    if (loaded) return;
    loaded = true;
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(CORE_ROUTER_STATS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            records = parsed.slice(-CORE_ROUTER_STATS_LIMIT);
          }
        }
      }
    } catch (e) {
      storageMode = 'memory-only';
    }
  }

  function _persist() {
    if (storageMode === 'memory-only') return;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CORE_ROUTER_STATS_STORAGE_KEY, JSON.stringify(records));
      }
    } catch (e) {
      storageMode = 'memory-only';
    }
  }

  function record(rawEntry) {
    _ensureLoaded();
    const statusKey = CORE_REQUEST_STATUS_META[rawEntry.status]
      ? rawEntry.status
      : 'direct-failure';
    const meta = CORE_REQUEST_STATUS_META[statusKey];
    // Strictly whitelist safe telemetry fields — NEVER store query text, chat content, tokens, keys, or raw proxy addresses
    const safe = {
      requestId: String(rawEntry.requestId || ''),
      service: String(rawEntry.service || 'unknown'),
      sourceId: String(rawEntry.sourceId || 'none'),
      queryHash: rawEntry.queryHash
        ? String(rawEntry.queryHash)
        : rawEntry.query !== undefined
          ? _routerHashString(rawEntry.query)
          : null,
      startedAt: Number(rawEntry.startedAt) || 0,
      finishedAt: Number(rawEntry.finishedAt) || 0,
      latencyMs: Math.max(0, Number(rawEntry.latencyMs) || 0),
      status: statusKey,
      tone: meta.tone,
      stage: String(rawEntry.stage || 'none'),
      fromCache: Boolean(rawEntry.fromCache),
      retryCount: Math.max(0, Number(rawEntry.retryCount) || 0),
      httpStatus:
        rawEntry.httpStatus === null || rawEntry.httpStatus === undefined
          ? null
          : Number(rawEntry.httpStatus),
      errorCode: rawEntry.errorCode ? String(rawEntry.errorCode) : null,
      resultCount:
        rawEntry.resultCount === null || rawEntry.resultCount === undefined
          ? null
          : Number(rawEntry.resultCount),
      usedMirror: Boolean(rawEntry.usedMirror),
      usedFallback: Boolean(rawEntry.usedFallback),
      usedEmergency: Boolean(rawEntry.usedEmergency),
      cancelled: Boolean(rawEntry.cancelled),
    };
    records.push(safe);
    if (records.length > CORE_ROUTER_STATS_LIMIT) {
      records.splice(0, records.length - CORE_ROUTER_STATS_LIMIT);
    }
    _persist();
    return safe;
  }

  function list(filter = {}) {
    _ensureLoaded();
    return records
      .filter((r) => {
        if (filter.service && r.service !== filter.service) return false;
        if (filter.status && r.status !== filter.status) return false;
        if (filter.sourceId && r.sourceId !== filter.sourceId) return false;
        if (filter.requestId && r.requestId !== filter.requestId) return false;
        return true;
      })
      .map((r) => ({ ...r }));
  }

  function summary() {
    _ensureLoaded();
    const byStatus = {};
    const byService = {};
    for (const r of records) {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
      byService[r.service] = (byService[r.service] || 0) + 1;
    }
    return {
      total: records.length,
      limit: CORE_ROUTER_STATS_LIMIT,
      storageMode,
      byStatus,
      byService,
    };
  }

  function getTrackSnapshot() {
    _ensureLoaded();
    return {
      schemaVersion: CORE_ROUTER_SCHEMA_VERSION,
      statuses: CORE_REQUEST_STATUS_META,
      summary: summary(),
      recent: records.slice(-50).map((r) => ({ ...r })),
    };
  }

  function clear() {
    records = [];
    loaded = true;
    try {
      if (typeof localStorage !== 'undefined')
        localStorage.removeItem(CORE_ROUTER_STATS_STORAGE_KEY);
    } catch (e) {
      storageMode = 'memory-only';
    }
  }

  return Object.freeze({
    limit: CORE_ROUTER_STATS_LIMIT,
    statuses: CORE_REQUEST_STATUS_META,
    record,
    list,
    summary,
    getTrackSnapshot,
    clear,
    getStorageMode: () => storageMode,
  });
})();

// Phase 2 non-duplicating bridge over Core.0.1.7 CoreProxyRegistry
// Supports both list(filterObj) and list(matrix, type), plus invalidate(sourceId)
const CoreProxyBridge = (() => {
  const base = typeof CoreProxyRegistry !== 'undefined' ? CoreProxyRegistry : null;
  function list(matrixOrFilter, type) {
    if (!base) return [];
    if (typeof matrixOrFilter === 'string') {
      const filter = { matrix: matrixOrFilter };
      if (type) filter.proxyType = type;
      return base.list(filter);
    }
    return base.list(matrixOrFilter || {});
  }
  return Object.freeze({
    version: '0.1.8-bridge',
    baseVersion: base ? base.version : null,
    list,
    getSource: (id) => (base ? base.getSource(id) : null),
    getCached: (idOrMatrix, opts) => (base ? base.getCached(idOrMatrix, opts) : null),
    test: (idOrSource, opts) => (base ? base.test(idOrSource, opts) : Promise.resolve(null)),
    testMatrix: (m, opts) => (base ? base.testMatrix(m, opts) : Promise.resolve(null)),
    testWithFallback: (opts) => (base ? base.testWithFallback(opts) : Promise.resolve(null)),
    getPool: (opts) => (base ? base.getPool(opts) : null),
    stats: () => (base ? base.stats() : null),
    clearCache: (id) => (base ? base.clearCache(id) : undefined),
    invalidate: (id) => (base ? base.clearCache(id) : undefined),
    sources: base ? base.sources : null,
  });
})();

if (typeof globalThis !== 'undefined' && CoreProxyBridge.baseVersion) {
  globalThis.CoreProxyRegistry = CoreProxyBridge;
}

const CoreRequestRouter = (() => {
  let reqSeq = 0;
  const activeLanes = new Map(); // lane -> { generation, requestId, dedupeKey, controller }
  const inFlightByKey = new Map(); // dedupeKey -> { promise, requestId, lane, controller }
  const sourceRateLimits = new Map(); // sourceId -> { retryAfterUntil, headerPresent, last429At }

  function _nextRequestId(service) {
    reqSeq++;
    return `req_${service}_${Date.now().toString(36)}_${reqSeq}`;
  }

  function _abortableSleep(ms, signal) {
    if (ms <= 0) return Promise.resolve();
    return new Promise((resolve, reject) => {
      if (signal && signal.aborted) {
        const e = new Error('aborted');
        e.name = 'AbortError';
        reject(e);
        return;
      }
      const timer = setTimeout(() => {
        if (signal) signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      function onAbort() {
        clearTimeout(timer);
        const e = new Error('aborted');
        e.name = 'AbortError';
        reject(e);
      }
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
    });
  }

  function _parseRetryAfterSafe(headerVal, nowMs) {
    if (headerVal === null || headerVal === undefined || String(headerVal).trim() === '') {
      return { ms: CORE_ROUTER_DEFAULT_429_BACKOFF_MS, headerPresent: false };
    }
    const t = String(headerVal).trim();
    if (/^\d+$/.test(t)) {
      const secs = Math.min(3600, Math.max(1, Number(t)));
      return { ms: secs * 1000, headerPresent: true };
    }
    const parsed = Date.parse(t);
    if (Number.isFinite(parsed)) {
      const diff = Math.min(3600 * 1000, Math.max(1000, parsed - nowMs));
      return { ms: diff, headerPresent: true };
    }
    return { ms: CORE_ROUTER_DEFAULT_429_BACKOFF_MS, headerPresent: false };
  }

  function _isEmptyData(data, expectType) {
    if (data === null || data === undefined) return true;
    if (typeof data === 'string') return data.trim().length === 0;
    if (Array.isArray(data)) return data.length === 0;
    if (typeof data === 'object') {
      if (expectType === 'json' && Object.keys(data).length === 0) return true;
      if (Array.isArray(data.items) && data.items.length === 0 && Object.keys(data).length === 1)
        return true;
    }
    return false;
  }

  function _countResults(data) {
    if (Array.isArray(data)) return data.length;
    if (data && typeof data === 'object') {
      if (Array.isArray(data.items)) return data.items.length;
      if (Array.isArray(data.results)) return data.results.length;
      if (Array.isArray(data.data)) return data.data.length;
    }
    return data !== null && data !== undefined ? 1 : 0;
  }

  function _isRetryableError(errCode, httpStatus) {
    if (errCode === 'TIMEOUT' || errCode === 'NETWORK_ERROR' || errCode === 'HTTP_408') return true;
    if (typeof httpStatus === 'number' && httpStatus >= 500 && httpStatus <= 599) return true;
    return false;
  }

  function _isFallbackTrigger(errCode, httpStatus) {
    if (errCode === 'ABORTED' || errCode === 'CANCELLED') return false;
    if (
      errCode === 'TIMEOUT' ||
      errCode === 'NETWORK_ERROR' ||
      errCode === 'HTTP_408' ||
      errCode === 'RATE_LIMITED' ||
      errCode === 'INVALID_JSON' ||
      errCode === 'EMPTY_RESPONSE' ||
      errCode === 'EMPTY_HTML' ||
      errCode === 'SERVICE_MISMATCH' ||
      errCode === 'SOURCE_UNCONFIGURED'
    ) {
      return true;
    }
    if (
      typeof httpStatus === 'number' &&
      (httpStatus === 408 || httpStatus === 429 || (httpStatus >= 500 && httpStatus <= 599))
    ) {
      return true;
    }
    return false;
  }

  function _resolveCandidates(serviceCfg, req) {
    const custom = Array.isArray(req.sources) ? req.sources : null;
    const rawList = custom
      ? custom
      : [
          ...serviceCfg.sources.directPrimary,
          ...serviceCfg.sources.directSecondary,
          ...serviceCfg.sources.fallback,
          ...serviceCfg.sources.emergency,
        ];

    const stageOrder = {
      'direct-primary': 1,
      'direct-secondary': 2,
      fallback: 3,
      emergency: 4,
    };

    const filtered = [];
    for (const src of rawList) {
      if (!src || typeof src !== 'object') continue;
      const stage = src.stage || 'direct-primary';
      if (stage === 'fallback' && req.allowFallback === false) continue;
      if (stage === 'direct-secondary' && req.allowFallback === false) continue;
      if (
        stage === 'emergency' &&
        (req.allowEmergency === false ||
          req.allowFallback === false ||
          (req.sensitive === true && !src.confirmedInFile))
      )
        continue;
      filtered.push({ ...src, stage });
    }

    // Preserve explicit stage order (1. directPrimary -> 2. directSecondary -> 3. fallback -> 4. emergency)
    filtered.sort((a, b) => (stageOrder[a.stage] || 9) - (stageOrder[b.stage] || 9));
    return filtered;
  }

  async function _invokeSourceOnce(src, req, serviceCfg, outerSignal, nowFn) {
    // Reject mismatched service sources
    if (src.service && src.service !== serviceCfg.id) {
      return {
        ok: false,
        httpStatus: null,
        errorCode: 'SERVICE_MISMATCH',
        errorMessage: `Source ${src.id} belongs to ${src.service}, not ${serviceCfg.id}`,
        data: null,
      };
    }

    // Never invoke unimplemented Phase-3 deferred placeholders
    if (typeof src.execute !== 'function' && !src.url) {
      return {
        ok: false,
        httpStatus: null,
        errorCode: 'SOURCE_UNCONFIGURED',
        errorMessage: `Source ${src.id} has no executor configured`,
        data: null,
      };
    }
    if (src.adapterDeferredToPhase3 && typeof src.execute !== 'function') {
      return {
        ok: false,
        httpStatus: null,
        errorCode: 'SOURCE_UNCONFIGURED',
        errorMessage: `Source ${src.id} is deferred to Phase 3`,
        data: null,
      };
    }

    const timeoutMs = Number(
      req.timeoutMs || src.timeoutMs || serviceCfg.timeoutMs || CORE_ROUTER_DEFAULT_TIMEOUT_MS,
    );
    const ctl = new AbortController();
    let timedOut = false;

    const onOuterAbort = () => ctl.abort();
    if (outerSignal) {
      if (outerSignal.aborted) {
        ctl.abort();
      } else {
        outerSignal.addEventListener('abort', onOuterAbort, { once: true });
      }
    }

    const timer = setTimeout(() => {
      timedOut = true;
      ctl.abort();
    }, timeoutMs);

    try {
      let response;
      if (typeof src.execute === 'function') {
        response = await src.execute(req, ctl.signal);
      } else {
        const fetchFn = typeof req.fetchImpl === 'function' ? req.fetchImpl : fetch;
        const targetUrl = typeof src.buildUrl === 'function' ? src.buildUrl(req) : src.url;
        response = await fetchFn(targetUrl, {
          method: src.method || 'GET',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          cache: 'no-store',
          signal: ctl.signal,
        });
      }

      if (outerSignal && outerSignal.aborted) {
        return {
          ok: false,
          httpStatus: null,
          errorCode: 'ABORTED',
          errorMessage: 'Request cancelled',
          data: null,
        };
      }

      // Support both standard Response-like objects and structured adapter results
      if (response && typeof response === 'object' && typeof response.text === 'function') {
        const status = Number(response.status) || 0;
        if (status === 429) {
          const retryHeader =
            response.headers && typeof response.headers.get === 'function'
              ? response.headers.get('retry-after')
              : null;
          const now = nowFn();
          const parsed = _parseRetryAfterSafe(retryHeader, now);
          return {
            ok: false,
            httpStatus: 429,
            errorCode: 'RATE_LIMITED',
            errorMessage: `HTTP 429 (${parsed.headerPresent ? 'Retry-After=' + parsed.ms + 'ms' : 'no Retry-After header'})`,
            retryAfterMs: parsed.ms,
            retryAfterHeaderPresent: parsed.headerPresent,
            data: null,
          };
        }
        if (status === 408) {
          return {
            ok: false,
            httpStatus: 408,
            errorCode: 'HTTP_408',
            errorMessage: 'HTTP 408 Request Timeout',
            data: null,
          };
        }
        if (!response.ok) {
          return {
            ok: false,
            httpStatus: status,
            errorCode: status >= 500 ? `HTTP_${status}` : `HTTP_CLIENT_${status}`,
            errorMessage: `HTTP ${status}`,
            data: null,
          };
        }

        const text = await response.text();
        if (!text || !text.trim()) {
          return {
            ok: false,
            httpStatus: status,
            errorCode: 'EMPTY_RESPONSE',
            errorMessage: 'Empty response body',
            data: null,
          };
        }

        const expect = src.format || 'json';
        let parsedData = text;
        if (expect === 'json') {
          try {
            parsedData = JSON.parse(text);
          } catch (e) {
            return {
              ok: false,
              httpStatus: status,
              errorCode: 'INVALID_JSON',
              errorMessage: 'Invalid JSON response',
              data: null,
            };
          }
        } else if (expect === 'html') {
          const stripped = text.replace(/<[^>]*>/g, '').trim();
          if (!stripped) {
            return {
              ok: false,
              httpStatus: status,
              errorCode: 'EMPTY_HTML',
              errorMessage: 'Empty HTML response',
              data: null,
            };
          }
        }

        if (serviceCfg.emptyIsInvalid && _isEmptyData(parsedData, expect)) {
          return {
            ok: false,
            httpStatus: status,
            errorCode: 'EMPTY_RESPONSE',
            errorMessage: 'Empty result payload',
            data: null,
          };
        }

        return {
          ok: true,
          httpStatus: status,
          errorCode: null,
          errorMessage: null,
          usedMirror: Boolean(src.usedMirror),
          data: parsedData,
        };
      }

      // Structured mock/adapter return: { ok, status, data, error, retryAfter }
      if (response && typeof response === 'object' && ('ok' in response || 'data' in response)) {
        const status = Number(response.status ?? (response.ok === false ? 500 : 200));
        if (status === 429 || response.error === 'rate-limited') {
          const now = nowFn();
          const parsed = _parseRetryAfterSafe(response.retryAfter, now);
          return {
            ok: false,
            httpStatus: 429,
            errorCode: 'RATE_LIMITED',
            errorMessage: response.error || 'HTTP 429',
            retryAfterMs: parsed.ms,
            retryAfterHeaderPresent: parsed.headerPresent,
            data: null,
          };
        }
        if (response.ok === false) {
          return {
            ok: false,
            httpStatus: status,
            errorCode:
              response.errorCode ||
              (status === 408 ? 'HTTP_408' : status >= 500 ? `HTTP_${status}` : 'SOURCE_ERROR'),
            errorMessage: response.error || `HTTP ${status}`,
            data: null,
          };
        }
        if (serviceCfg.emptyIsInvalid && _isEmptyData(response.data, src.format || 'json')) {
          return {
            ok: false,
            httpStatus: status,
            errorCode: 'EMPTY_RESPONSE',
            errorMessage: 'Empty result payload',
            data: null,
          };
        }
        return {
          ok: true,
          httpStatus: status,
          errorCode: null,
          errorMessage: null,
          usedMirror: Boolean(response.usedMirror || src.usedMirror),
          data: response.data,
        };
      }

      return {
        ok: false,
        httpStatus: null,
        errorCode: 'EMPTY_RESPONSE',
        errorMessage: 'Unrecognized empty response',
        data: null,
      };
    } catch (err) {
      if (timedOut) {
        return {
          ok: false,
          httpStatus: 504,
          errorCode: 'TIMEOUT',
          errorMessage: `timeout (${timeoutMs}ms)`,
          data: null,
        };
      }
      if ((err && err.name === 'AbortError') || (outerSignal && outerSignal.aborted)) {
        return {
          ok: false,
          httpStatus: null,
          errorCode: 'ABORTED',
          errorMessage: 'Request cancelled',
          data: null,
        };
      }
      return {
        ok: false,
        httpStatus: null,
        errorCode: 'NETWORK_ERROR',
        errorMessage: err && err.message ? err.message : 'Network error',
        data: null,
      };
    } finally {
      clearTimeout(timer);
      if (outerSignal) outerSignal.removeEventListener('abort', onOuterAbort);
    }
  }

  async function _runSourceWithRetries(src, req, serviceCfg, signal, requestId, queryHash, nowFn) {
    const now = nowFn();
    const rl = sourceRateLimits.get(src.id);
    if (rl && now < rl.retryAfterUntil) {
      const remaining = rl.retryAfterUntil - now;
      if (remaining > CORE_ROUTER_MAX_INLINE_429_WAIT_MS) {
        return {
          ok: false,
          sourceId: src.id,
          stage: src.stage,
          httpStatus: 429,
          errorCode: 'RATE_LIMITED',
          errorMessage: `Source rate-limited for ${Math.ceil(remaining / 1000)}s`,
          retryCount: 0,
          data: null,
        };
      }
    }

    const maxAttempts = Math.min(
      2,
      Math.max(
        1,
        Number(
          req.maxAttemptsPerSource ||
            serviceCfg.maxAttemptsPerSource ||
            CORE_ROUTER_MAX_ATTEMPTS_PER_SOURCE,
        ),
      ),
    );
    const delays = Array.isArray(req.retryDelaysMs) ? req.retryDelaysMs : serviceCfg.retryDelaysMs;
    let attempt = 0;
    let lastAttempt = null;

    while (attempt < maxAttempts) {
      if (signal.aborted) {
        return {
          ok: false,
          sourceId: src.id,
          stage: src.stage,
          httpStatus: null,
          errorCode: 'ABORTED',
          errorMessage: 'cancelled',
          retryCount: Math.max(0, attempt - 1),
          data: null,
        };
      }

      if (attempt > 0) {
        const delayMs = Number(delays[Math.min(attempt - 1, delays.length - 1)] ?? 300);
        const retryStarted = nowFn();
        CoreRequestStats.record({
          requestId,
          service: serviceCfg.id,
          sourceId: src.id,
          queryHash,
          startedAt: retryStarted,
          finishedAt: retryStarted,
          latencyMs: 0,
          status: 'retrying',
          stage: src.stage,
          fromCache: false,
          retryCount: attempt,
          httpStatus: lastAttempt ? lastAttempt.httpStatus : null,
          errorCode: lastAttempt ? lastAttempt.errorCode : null,
          usedFallback: src.stage !== 'direct-primary',
          usedEmergency: src.stage === 'emergency',
          cancelled: false,
        });
        try {
          await _abortableSleep(delayMs, signal);
        } catch (abortErr) {
          return {
            ok: false,
            sourceId: src.id,
            stage: src.stage,
            httpStatus: null,
            errorCode: 'ABORTED',
            errorMessage: 'cancelled',
            retryCount: attempt,
            data: null,
          };
        }
      }

      const res = await _invokeSourceOnce(src, req, serviceCfg, signal, nowFn);
      lastAttempt = res;

      if (res.ok) {
        return {
          ok: true,
          sourceId: src.id,
          stage: src.stage,
          httpStatus: res.httpStatus,
          errorCode: null,
          errorMessage: null,
          retryCount: attempt,
          usedMirror: Boolean(res.usedMirror),
          data: res.data,
        };
      }

      if (res.errorCode === 'ABORTED') {
        return {
          ok: false,
          sourceId: src.id,
          stage: src.stage,
          httpStatus: null,
          errorCode: 'ABORTED',
          errorMessage: 'cancelled',
          retryCount: attempt,
          data: null,
        };
      }

      if (res.errorCode === 'RATE_LIMITED') {
        const tNow = nowFn();
        const waitMs = res.retryAfterMs || CORE_ROUTER_DEFAULT_429_BACKOFF_MS;
        sourceRateLimits.set(src.id, {
          retryAfterUntil: tNow + waitMs,
          headerPresent: Boolean(res.retryAfterHeaderPresent),
          last429At: tNow,
        });
        // Respect 429: do NOT hammer immediately; only wait inline if very short and retry budget remains
        if (waitMs <= CORE_ROUTER_MAX_INLINE_429_WAIT_MS && attempt + 1 < maxAttempts) {
          try {
            await _abortableSleep(waitMs, signal);
            attempt++;
            continue;
          } catch (abortErr) {
            return {
              ok: false,
              sourceId: src.id,
              stage: src.stage,
              httpStatus: 429,
              errorCode: 'ABORTED',
              errorMessage: 'cancelled',
              retryCount: attempt,
              data: null,
            };
          }
        }
        return {
          ok: false,
          sourceId: src.id,
          stage: src.stage,
          httpStatus: 429,
          errorCode: 'RATE_LIMITED',
          errorMessage: res.errorMessage,
          retryCount: attempt,
          data: null,
        };
      }

      attempt++;
      if (!_isRetryableError(res.errorCode, res.httpStatus) || attempt >= maxAttempts) {
        break;
      }
    }

    return {
      ok: false,
      sourceId: src.id,
      stage: src.stage,
      httpStatus: lastAttempt ? lastAttempt.httpStatus : null,
      errorCode: lastAttempt ? lastAttempt.errorCode : 'SOURCE_ERROR',
      errorMessage: lastAttempt ? lastAttempt.errorMessage : 'Source failed',
      retryCount: Math.max(0, attempt - 1),
      data: null,
    };
  }

  async function _runBoundedRace(candidates, req, serviceCfg, signal, requestId, queryHash, nowFn) {
    const maxPar = Math.min(2, Math.max(1, Number(req.maxParallel || serviceCfg.maxParallel || 2)));
    const batch = candidates.slice(0, maxPar);
    const subCtls = batch.map(() => new AbortController());
    const onParentAbort = () => subCtls.forEach((c) => c.abort());
    signal.addEventListener('abort', onParentAbort, { once: true });

    try {
      return await new Promise((resolve) => {
        let settled = false;
        let remaining = batch.length;
        let lastFailure = null;
        if (remaining === 0) {
          resolve(null);
          return;
        }
        batch.forEach((src, idx) => {
          _runSourceWithRetries(
            src,
            req,
            serviceCfg,
            subCtls[idx].signal,
            requestId,
            queryHash,
            nowFn,
          ).then((res) => {
            if (settled) return;
            if (res.ok) {
              settled = true;
              subCtls.forEach((c, j) => {
                if (j !== idx) c.abort();
              });
              resolve(res);
              return;
            }
            lastFailure = res;
            remaining--;
            if (remaining === 0) {
              settled = true;
              resolve(lastFailure);
            }
          });
        });
      });
    } finally {
      signal.removeEventListener('abort', onParentAbort);
    }
  }

  function registerSource(serviceId, sourceDef) {
    const svc = CORE_REQUEST_SERVICES[serviceId];
    if (!svc) throw new Error(`Unknown service: ${String(serviceId)}`);
    if (!sourceDef || typeof sourceDef !== 'object' || !sourceDef.id) {
      throw new Error('Invalid source definition: missing id');
    }
    if (sourceDef.service && sourceDef.service !== serviceId) {
      throw new Error(
        `Service mismatch: source belongs to ${sourceDef.service}, cannot register under ${serviceId}`,
      );
    }
    const stageMap = {
      'direct-primary': 'directPrimary',
      'direct-secondary': 'directSecondary',
      fallback: 'fallback',
      emergency: 'emergency',
    };
    const stage = sourceDef.stage || 'direct-primary';
    const bucketKey = stageMap[stage];
    if (!bucketKey) throw new Error(`Invalid stage: ${String(stage)}`);

    const normalized = { ...sourceDef, service: serviceId, stage };
    const arr = svc.sources[bucketKey];
    const existingIdx = arr.findIndex((s) => s.id === normalized.id);
    if (existingIdx >= 0) arr[existingIdx] = normalized;
    else arr.push(normalized);
    return normalized;
  }

  function cancelLane(lane) {
    const active = activeLanes.get(lane);
    if (active) {
      active.generation++;
      try {
        active.controller.abort();
      } catch (e) {}
      inFlightByKey.delete(active.dedupeKey);
      return true;
    }
    return false;
  }

  function clearRateLimits(sourceId) {
    if (sourceId) sourceRateLimits.delete(sourceId);
    else sourceRateLimits.clear();
  }

  async function request(rawReq = {}) {
    const serviceId = String(rawReq.service || '');
    const serviceCfg = CORE_REQUEST_SERVICES[serviceId];
    const nowFn = typeof rawReq.now === 'function' ? rawReq.now : Date.now;
    const startedAt = nowFn();

    if (!serviceCfg) {
      return {
        ok: false,
        service: serviceId || 'unknown',
        sourceId: 'none',
        stage: 'none',
        telemetryStatus: 'direct-failure',
        fromCache: false,
        status: 400,
        latencyMs: 0,
        retryCount: 0,
        usedFallback: false,
        usedEmergency: false,
        cancelled: false,
        data: null,
        error: `Unknown service: ${serviceId}`,
        requestId: rawReq.requestId || _nextRequestId('unknown'),
      };
    }

    // Security policy: allowProxy is ALWAYS false by default; public proxies forbidden on sensitive/non-eligible services
    const allowProxyRequested = rawReq.allowProxy === true;
    const allowProxyEffective = false; // Phase 2 never routes through public proxies

    const req = {
      ...rawReq,
      service: serviceId,
      query: rawReq.query ?? '',
      locale: rawReq.locale || 'en',
      scope: rawReq.scope || 'default',
      resultType: rawReq.resultType || 'default',
      priority: rawReq.priority || 'normal',
      allowFallback: rawReq.allowFallback !== false,
      allowEmergency: rawReq.allowEmergency !== false,
      allowProxy: allowProxyEffective,
      allowProxyRequested,
      cache: rawReq.cache !== false,
      sensitive: Boolean(rawReq.sensitive || serviceCfg.sensitive),
      requestId: rawReq.requestId || _nextRequestId(serviceId),
    };

    const queryHash = _routerHashString(req.query);
    const cacheKey = CoreServiceCache.buildKey(req, serviceCfg);

    // 1. Check per-service cache first (unless disabled or forceRefresh)
    if (req.cache && !req.forceRefresh && serviceCfg.cacheTtlMs > 0) {
      const cached = CoreServiceCache.get(serviceId, cacheKey, {
        now: nowFn,
        schemaVersion: req.schemaVersion || serviceCfg.schemaVersion,
      });
      if (cached) {
        const finishedAt = nowFn();
        CoreRequestStats.record({
          requestId: req.requestId,
          service: serviceId,
          sourceId: cached.sourceId,
          queryHash,
          startedAt,
          finishedAt,
          latencyMs: finishedAt - startedAt,
          status: 'cached',
          stage: 'cache',
          fromCache: true,
          retryCount: 0,
          httpStatus: cached.status || 200,
          errorCode: null,
          resultCount: _countResults(cached.data),
          usedMirror: false,
          usedFallback: false,
          usedEmergency: false,
          cancelled: false,
        });
        return {
          ok: true,
          service: serviceId,
          sourceId: cached.sourceId,
          stage: 'cache',
          telemetryStatus: 'cached',
          fromCache: true,
          status: cached.status || 200,
          latencyMs: Math.max(0, finishedAt - startedAt),
          retryCount: 0,
          usedFallback: false,
          usedEmergency: false,
          cancelled: false,
          data: cached.data,
          error: null,
          requestId: req.requestId,
        };
      }
    }

    // 2. Deduplicate identical concurrent in-flight requests
    const existingInFlight = inFlightByKey.get(cacheKey);
    if (existingInFlight && !req.skipDedupe) {
      return existingInFlight.promise;
    }

    // 3. Cancel previous outdated request on the same lane when starting a new query
    const lane = req.lane || serviceId;
    const prevLane = activeLanes.get(lane);
    const nextGen = prevLane ? prevLane.generation + 1 : 1;
    if (prevLane && req.cancelPrevious !== false && prevLane.dedupeKey !== cacheKey) {
      try {
        prevLane.controller.abort();
      } catch (e) {}
      inFlightByKey.delete(prevLane.dedupeKey);
    }

    const ctl = new AbortController();
    const onExternalAbort = () => ctl.abort();
    if (req.signal) {
      if (req.signal.aborted) ctl.abort();
      else req.signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    const laneState = {
      generation: nextGen,
      requestId: req.requestId,
      dedupeKey: cacheKey,
      controller: ctl,
    };
    activeLanes.set(lane, laneState);

    const isStaleOrAborted = () => {
      if (ctl.signal.aborted) return true;
      const cur = activeLanes.get(lane);
      return Boolean(req.cancelPrevious !== false && cur && cur.generation !== nextGen);
    };

    const execPromise = (async () => {
      try {
        const candidates = _resolveCandidates(serviceCfg, req);
        if (candidates.length === 0) {
          const finishedAt = nowFn();
          CoreRequestStats.record({
            requestId: req.requestId,
            service: serviceId,
            sourceId: 'none',
            queryHash,
            startedAt,
            finishedAt,
            latencyMs: finishedAt - startedAt,
            status: 'direct-failure',
            stage: 'none',
            fromCache: false,
            retryCount: 0,
            httpStatus: 503,
            errorCode: 'NO_SOURCES',
            usedFallback: false,
            usedEmergency: false,
            cancelled: false,
          });
          return {
            ok: false,
            service: serviceId,
            sourceId: 'none',
            stage: 'none',
            telemetryStatus: 'direct-failure',
            fromCache: false,
            status: 503,
            latencyMs: Math.max(0, finishedAt - startedAt),
            retryCount: 0,
            usedFallback: false,
            usedEmergency: false,
            cancelled: false,
            data: null,
            error: 'No sources configured for service',
            requestId: req.requestId,
          };
        }

        const useBoundedRace =
          req.mode === 'bounded-race' &&
          (serviceCfg.allowBoundedRace || req.forceBoundedRace === true) &&
          candidates.length > 1;

        let winning = null;
        let lastFailure = null;
        let totalRetries = 0;

        if (useBoundedRace) {
          const directGroup = candidates.filter(
            (c) => c.stage === 'direct-primary' || c.stage === 'direct-secondary',
          );
          const restGroup = candidates.filter(
            (c) => c.stage !== 'direct-primary' && c.stage !== 'direct-secondary',
          );
          if (directGroup.length > 0) {
            const raceRes = await _runBoundedRace(
              directGroup,
              req,
              serviceCfg,
              ctl.signal,
              req.requestId,
              queryHash,
              nowFn,
            );
            if (raceRes && raceRes.ok) {
              winning = raceRes;
            } else if (raceRes) {
              lastFailure = raceRes;
              totalRetries += raceRes.retryCount || 0;
            }
          }
          if (!winning && !isStaleOrAborted()) {
            for (const src of restGroup) {
              if (isStaleOrAborted()) break;
              const r = await _runSourceWithRetries(
                src,
                req,
                serviceCfg,
                ctl.signal,
                req.requestId,
                queryHash,
                nowFn,
              );
              totalRetries += r.retryCount || 0;
              if (r.ok) {
                winning = r;
                break;
              }
              lastFailure = r;
              if (!_isFallbackTrigger(r.errorCode, r.httpStatus)) break;
            }
          }
        } else {
          // Default mode: sequential fallback
          for (const src of candidates) {
            if (isStaleOrAborted()) break;
            const r = await _runSourceWithRetries(
              src,
              req,
              serviceCfg,
              ctl.signal,
              req.requestId,
              queryHash,
              nowFn,
            );
            totalRetries += r.retryCount || 0;
            if (r.ok) {
              winning = r;
              break;
            }
            lastFailure = r;
            if (r.errorCode === 'ABORTED') break;

            // Record non-terminal direct-failure before transitioning to fallback/emergency
            if (src.stage === 'direct-primary') {
              const tFail = nowFn();
              CoreRequestStats.record({
                requestId: req.requestId,
                service: serviceId,
                sourceId: src.id,
                queryHash,
                startedAt,
                finishedAt: tFail,
                latencyMs: tFail - startedAt,
                status: 'direct-failure',
                stage: src.stage,
                fromCache: false,
                retryCount: r.retryCount || 0,
                httpStatus: r.httpStatus,
                errorCode: r.errorCode,
                usedFallback: false,
                usedEmergency: false,
                cancelled: false,
              });
            }

            if (!_isFallbackTrigger(r.errorCode, r.httpStatus)) break;
          }
        }

        const finishedAt = nowFn();
        const latencyMs = Math.max(0, finishedAt - startedAt);

        // Guard against stale/cancelled responses — never accept or cache them!
        if (
          isStaleOrAborted() ||
          (lastFailure && lastFailure.errorCode === 'ABORTED' && !winning)
        ) {
          CoreRequestStats.record({
            requestId: req.requestId,
            service: serviceId,
            sourceId:
              (winning && winning.sourceId) || (lastFailure && lastFailure.sourceId) || 'none',
            queryHash,
            startedAt,
            finishedAt,
            latencyMs,
            status: 'cancelled',
            stage: (winning && winning.stage) || (lastFailure && lastFailure.stage) || 'none',
            fromCache: false,
            retryCount: totalRetries,
            httpStatus: null,
            errorCode: 'CANCELLED',
            usedFallback: false,
            usedEmergency: false,
            cancelled: true,
          });
          return {
            ok: false,
            service: serviceId,
            sourceId:
              (winning && winning.sourceId) || (lastFailure && lastFailure.sourceId) || 'none',
            stage: (winning && winning.stage) || (lastFailure && lastFailure.stage) || 'none',
            telemetryStatus: 'cancelled',
            fromCache: false,
            status: 0,
            latencyMs,
            retryCount: totalRetries,
            usedFallback: false,
            usedEmergency: false,
            cancelled: true,
            data: null,
            error: 'cancelled',
            requestId: req.requestId,
          };
        }

        if (winning) {
          const usedEmergency = winning.stage === 'emergency';
          const usedFallback =
            winning.stage === 'direct-secondary' || winning.stage === 'fallback' || usedEmergency;
          const telemetryStatus = usedEmergency
            ? 'emergency-success'
            : usedFallback
              ? 'fallback-success'
              : 'direct-success';

          if (req.cache && serviceCfg.cacheTtlMs > 0) {
            CoreServiceCache.set(
              serviceId,
              cacheKey,
              {
                data: winning.data,
                sourceId: winning.sourceId,
                stage: winning.stage,
                status: winning.httpStatus || 200,
                schemaVersion: req.schemaVersion || serviceCfg.schemaVersion,
              },
              {
                now: nowFn,
                ttlMs: req.cacheTtlMs ?? serviceCfg.cacheTtlMs,
                sensitive: req.sensitive,
                privateContext: req.privateContext,
              },
            );
          }

          CoreRequestStats.record({
            requestId: req.requestId,
            service: serviceId,
            sourceId: winning.sourceId,
            queryHash,
            startedAt,
            finishedAt,
            latencyMs,
            status: telemetryStatus,
            stage: winning.stage,
            fromCache: false,
            retryCount: totalRetries,
            httpStatus: winning.httpStatus || 200,
            errorCode: null,
            resultCount: _countResults(winning.data),
            usedMirror: Boolean(winning.usedMirror),
            usedFallback,
            usedEmergency,
            cancelled: false,
          });

          return {
            ok: true,
            service: serviceId,
            sourceId: winning.sourceId,
            stage: winning.stage,
            telemetryStatus,
            fromCache: false,
            status: winning.httpStatus || 200,
            latencyMs,
            retryCount: totalRetries,
            usedFallback,
            usedEmergency,
            cancelled: false,
            data: winning.data,
            error: null,
            requestId: req.requestId,
          };
        }

        // All allowed sources failed
        const failStage = lastFailure ? lastFailure.stage : 'direct-primary';
        const usedEmergency = failStage === 'emergency';
        const usedFallback = failStage !== 'direct-primary';
        const telemetryStatus = usedEmergency ? 'emergency-failure' : 'direct-failure';

        // Avoid double-logging if direct-primary already logged its failure and there were no fallbacks
        const alreadyLoggedPrimaryOnly = failStage === 'direct-primary' && candidates.length === 1;
        if (!alreadyLoggedPrimaryOnly) {
          CoreRequestStats.record({
            requestId: req.requestId,
            service: serviceId,
            sourceId: lastFailure ? lastFailure.sourceId : 'none',
            queryHash,
            startedAt,
            finishedAt,
            latencyMs,
            status: telemetryStatus,
            stage: failStage,
            fromCache: false,
            retryCount: totalRetries,
            httpStatus: lastFailure ? lastFailure.httpStatus : 503,
            errorCode: lastFailure ? lastFailure.errorCode : 'REQUEST_FAILED',
            usedFallback,
            usedEmergency,
            cancelled: false,
          });
        }

        return {
          ok: false,
          service: serviceId,
          sourceId: lastFailure ? lastFailure.sourceId : 'none',
          stage: failStage,
          telemetryStatus,
          fromCache: false,
          status: (lastFailure && lastFailure.httpStatus) || 503,
          latencyMs,
          retryCount: totalRetries,
          usedFallback,
          usedEmergency,
          cancelled: false,
          data: null,
          error: (lastFailure && (lastFailure.errorMessage || lastFailure.errorCode)) || 'failed',
          requestId: req.requestId,
        };
      } finally {
        if (req.signal) req.signal.removeEventListener('abort', onExternalAbort);
        const curInFlight = inFlightByKey.get(cacheKey);
        if (curInFlight && curInFlight.requestId === req.requestId) {
          inFlightByKey.delete(cacheKey);
        }
      }
    })();

    inFlightByKey.set(cacheKey, {
      promise: execPromise,
      requestId: req.requestId,
      lane,
      controller: ctl,
    });

    return execPromise;
  }

  return Object.freeze({
    version: '0.1.8',
    phase: 2,
    activeInPhase2: false,
    allowProxyDefault: false,
    services: CORE_REQUEST_SERVICES,
    statuses: CORE_REQUEST_STATUS_META,
    cache: CoreServiceCache,
    stats: CoreRequestStats,
    proxyRegistry: CoreProxyBridge,
    request,
    registerSource,
    cancelLane,
    clearRateLimits,
    listServices: () => Object.keys(CORE_REQUEST_SERVICES),
    getRateLimitState: (sourceId) =>
      sourceRateLimits.has(sourceId) ? { ...sourceRateLimits.get(sourceId) } : null,
  });
})();

if (typeof globalThis !== 'undefined') {
  globalThis.CoreRequestRouter = CoreRequestRouter;
  globalThis.CoreServiceCache = CoreServiceCache;
  globalThis.CoreRequestStats = CoreRequestStats;
  globalThis.CORE_REQUEST_SERVICES = CORE_REQUEST_SERVICES;
}
/* ===== END CORE REQUEST ROUTER ===== */

/* ===== CORE SERVICE ADAPTERS (PHASE 3 — CORE 0.1.9) ===== */
/*
Phase 3 adapter layer connecting real Core services to CoreRequestRouter without
duplicating timeout, retry, cache, abort, or stats logic.
- Public untrusted proxy lists from Core.0.1.7 remain catalog-only and are NEVER
  used for Core AI, Islamic content, Fatwa, Reader, or sensitive queries.
- Confirmed existing Workers are registered ONLY as emergency fallbacks:
  * AI:     https://misty-glade-4ddb.uq08aqyqf.workers.dev/
  * Search: https://gentle-night-26b5.yhdtjkehcgns.workers.dev/
  * Reader: https://young-tree-21bb.frhgfhuyhfh.workers.dev/
- No unverified Worker URLs or invented sources are added.
*/

const CORE_SERVICE_ADAPTERS = (() => {
  const BOT_BLOCK_RE =
    /^(access denied|just a moment|checking your browser|attention required|robot check)[\s.!…]*$/i;

  function isSafePublicHttpUrl(raw) {
    try {
      const u = new URL(String(raw || '').trim());
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
      const h = u.hostname.toLowerCase().replace(/\.$/, '');
      if (
        !h.includes('.') ||
        /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[::1\]|169\.254\.)/.test(
          h,
        )
      )
        return '';
      if (/(^|\.)(localhost|local|internal|home|lan|invalid)$/.test(h)) return '';
      return u.href;
    } catch {
      return '';
    }
  }

  function classifyIslamicServiceFromUrl(rawUrl) {
    const u = String(rawUrl || '').toLowerCase();
    if (u.includes('tafsir')) return 'tafsir';
    if (
      u.includes('alquran.cloud') ||
      u.includes('quran-api') ||
      u.includes('quran.com') ||
      u.includes('quranenc') ||
      u.includes('everyayah')
    )
      return 'quran';
    if (u.includes('hadith') || u.includes('hadeethenc') || u.includes('dorar.net'))
      return 'hadith';
    if (u.includes('adhkar') || u.includes('hisn_almuslim')) return 'adhkar';
    if (
      u.includes('turath.io') ||
      u.includes('waqfeya') ||
      u.includes('shamela') ||
      u.includes('openlibrary.org') ||
      u.includes('archive.org')
    )
      return 'books';
    return 'islamic';
  }

  function makeDescriptor(meta) {
    return Object.freeze({
      service: meta.service,
      sourceId: meta.sourceId,
      stage: meta.stage,
      transport: meta.stage === 'emergency' ? 'emergency' : 'direct',
      needsProxy: false,
      sensitive: Boolean(meta.sensitive),
      timeoutMs: meta.timeoutMs || 10000,
      sourceName: meta.sourceName,
      originUrl: meta.originUrl,
      requiredFields: Object.freeze(meta.requiredFields || []),
      confirmedInFile: Boolean(meta.confirmedInFile),
    });
  }

  /* ---------- 1. Core AI Adapter (Pollinations -> AI Horde -> Confirmed AI Worker) ---------- */
  const aiDescriptors = Object.freeze([
    makeDescriptor({
      service: 'ai',
      sourceId: 'pollinations-openai',
      stage: 'direct-primary',
      sensitive: true,
      timeoutMs: 15000,
      sourceName: 'Pollinations.ai',
      originUrl: 'https://text.pollinations.ai/openai',
      requiredFields: ['text', 'sourceName'],
    }),
    makeDescriptor({
      service: 'ai',
      sourceId: 'aihorde-text',
      stage: 'direct-secondary',
      sensitive: true,
      timeoutMs: 16000,
      sourceName: 'AI Horde',
      originUrl: 'https://aihorde.net/api/v2/generate/text/async',
      requiredFields: ['text', 'sourceName'],
    }),
    makeDescriptor({
      service: 'ai',
      sourceId: 'core-ai-worker',
      stage: 'emergency',
      sensitive: true,
      timeoutMs: 45000,
      sourceName: 'Core AI Worker',
      originUrl: CORE_CONFIRMED_WORKERS.ai,
      requiredFields: ['text', 'sourceName'],
      confirmedInFile: true,
    }),
  ]);

  function _validateAiText(txt, needsJson, asJSONFn) {
    const s = String(txt || '').trim();
    if (!s || s.length < 3 || /^<!doctype html/i.test(s)) return null;
    if (needsJson && typeof asJSONFn === 'function' && !asJSONFn(s)) return null;
    return s;
  }

  async function runAI(opts = {}) {
    const prompt = String(opts.query || '');
    const stage = opts.stage || 'model';
    const needsJson =
      stage === 'plan' || /^CORE_(?:EVIDENCE|NEXT|PAGE_SUMMARY|PAGE_PROOF)\b/.test(prompt);
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;

    const sources = Array.isArray(opts.sources)
      ? opts.sources
      : [
          {
            id: 'pollinations-openai',
            service: 'ai',
            stage: 'direct-primary',
            timeoutMs: opts.timeoutMs || 15000,
            execute: async (_req, signal) => {
              const r = await fetchFn('https://text.pollinations.ai/openai', {
                method: 'POST',
                mode: 'cors',
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  model: 'openai',
                  messages: [{ role: 'user', content: prompt }],
                  temperature: 0.2,
                }),
                signal,
              });
              if (!r.ok)
                return { ok: false, status: r.status, error: 'Pollinations HTTP ' + r.status };
              const d = await r.json().catch(() => null);
              const text = _validateAiText(
                d?.choices?.[0]?.message?.content || d?.reply || d?.content || '',
                needsJson,
                opts.asJSON,
              );
              if (!text)
                return {
                  ok: false,
                  status: 502,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Pollinations empty or invalid output',
                };
              return {
                ok: true,
                status: 200,
                data: {
                  text,
                  sourceId: 'pollinations-openai',
                  sourceName: 'Pollinations.ai',
                  originUrl: 'https://text.pollinations.ai/openai',
                  service: 'ai',
                },
              };
            },
          },
          {
            id: 'aihorde-text',
            service: 'ai',
            stage: 'direct-secondary',
            timeoutMs: opts.timeoutMs || 16000,
            execute: async (_req, signal) => {
              if (needsJson || prompt.length > 4200) {
                return {
                  ok: false,
                  status: 503,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'AI Horde skipped for JSON or long prompt',
                };
              }
              const hdr = {
                'Content-Type': 'application/json',
                apikey: '0000000000',
                'Client-Agent': 'CoreSearch:1.2:free-ai',
              };
              const a = await fetchFn('https://aihorde.net/api/v2/generate/text/async', {
                method: 'POST',
                mode: 'cors',
                credentials: 'omit',
                headers: hdr,
                body: JSON.stringify({
                  prompt,
                  params: { max_context_length: 2048, max_length: 380, temperature: 0.25, n: 1 },
                  trusted_workers: true,
                }),
                signal,
              });
              if (!a.ok)
                return { ok: false, status: a.status, error: 'AI Horde init HTTP ' + a.status };
              const ad = await a.json().catch(() => null);
              if (!ad?.id)
                return {
                  ok: false,
                  status: 502,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'AI Horde missing job id',
                };
              for (let i = 0; i < 3; i++) {
                await new Promise((res, rej) => {
                  const t = setTimeout(res, 2600);
                  signal?.addEventListener(
                    'abort',
                    () => {
                      clearTimeout(t);
                      const e = new Error('aborted');
                      e.name = 'AbortError';
                      rej(e);
                    },
                    { once: true },
                  );
                });
                const st = await fetchFn(
                  'https://aihorde.net/api/v2/generate/text/status/' + ad.id,
                  { mode: 'cors', credentials: 'omit', headers: hdr, signal },
                );
                if (!st.ok) continue;
                const sd = await st.json().catch(() => null);
                if (sd?.done) {
                  const text = _validateAiText(
                    sd?.generations?.[0]?.text || '',
                    needsJson,
                    opts.asJSON,
                  );
                  if (text)
                    return {
                      ok: true,
                      status: 200,
                      data: {
                        text,
                        sourceId: 'aihorde-text',
                        sourceName: 'AI Horde',
                        originUrl: 'https://aihorde.net/',
                        service: 'ai',
                      },
                    };
                }
                if (sd?.faulted || sd?.is_possible === false) break;
              }
              return {
                ok: false,
                status: 504,
                errorCode: 'TIMEOUT',
                error: 'AI Horde did not finish in time',
              };
            },
          },
          {
            id: 'core-ai-worker',
            service: 'ai',
            stage: 'emergency',
            confirmedInFile: true,
            timeoutMs: opts.workerTimeoutMs || 45000,
            execute: async (_req, signal) => {
              if (typeof opts.internalExec === 'function') {
                const txt = await opts.internalExec(signal);
                const clean = _validateAiText(txt, false);
                if (!clean)
                  return {
                    ok: false,
                    status: 502,
                    errorCode: 'EMPTY_RESPONSE',
                    error: 'Core AI Worker empty output',
                  };
                return {
                  ok: true,
                  status: 200,
                  data: {
                    text: clean,
                    sourceId: 'core-ai-worker',
                    sourceName: 'Core AI Worker',
                    originUrl: CORE_CONFIRMED_WORKERS.ai,
                    service: 'ai',
                  },
                };
              }
              const r = await fetchFn(CORE_CONFIRMED_WORKERS.ai, {
                method: 'POST',
                mode: 'cors',
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt }),
                signal,
              });
              if (!r.ok)
                return { ok: false, status: r.status, error: 'Core AI Worker HTTP ' + r.status };
              const d = await r.json().catch(() => null);
              const val = d?.reply ?? d?.response ?? d?.result?.response;
              const clean = _validateAiText(
                typeof val === 'string'
                  ? val
                  : val && typeof val === 'object'
                    ? JSON.stringify(val)
                    : '',
                false,
              );
              if (d?.success === false || !clean)
                return {
                  ok: false,
                  status: 502,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Core AI Worker invalid reply',
                };
              return {
                ok: true,
                status: 200,
                data: {
                  text: clean,
                  sourceId: 'core-ai-worker',
                  sourceName: 'Core AI Worker',
                  originUrl: CORE_CONFIRMED_WORKERS.ai,
                  service: 'ai',
                },
              };
            },
          },
        ];

    const routerRes = await CoreRequestRouter.request({
      service: 'ai',
      query: prompt,
      locale: opts.locale || 'en',
      signal: opts.signal,
      sensitive: true,
      allowProxy: false,
      cache: false,
      allowFallback: opts.allowFallback !== false,
      allowEmergency: opts.allowEmergency !== false,
      cancelPrevious: opts.cancelPrevious === true,
      lane: opts.lane || 'ai:' + stage,
      maxAttemptsPerSource: opts.maxAttemptsPerSource || 1,
      retryDelaysMs: opts.retryDelaysMs,
      timeoutMs: opts.timeoutMs,
      now: opts.now,
      sources,
    });
    if (!routerRes.ok && typeof CoreDiagnostics !== 'undefined') {
      CoreDiagnostics.record({
        level: 'error',
        module: 'RequestRouter',
        stage: 'ai:' + stage,
        message: 'All AI model sources failed (' + (routerRes.errorCode || 'ALL_FAILED') + ')',
        detail: JSON.stringify(routerRes.attempts || [], null, 2),
      });
    }
    return routerRes;
  }

  /* ---------- 2. General Search Adapter (Mwmbl -> Existing Web Relay -> Confirmed Search Worker) ---------- */
  const generalSearchDescriptors = Object.freeze([
    makeDescriptor({
      service: 'general-search',
      sourceId: 'mwmbl-direct',
      stage: 'direct-primary',
      sensitive: false,
      timeoutMs: 5000,
      sourceName: 'Mwmbl',
      originUrl: 'https://api.mwmbl.org/search/',
      requiredFields: ['title', 'url', 'via'],
    }),
    makeDescriptor({
      service: 'general-search',
      sourceId: 'web-relay-fallback',
      stage: 'fallback',
      sensitive: false,
      timeoutMs: 8500,
      sourceName: 'DuckDuckGo · Bing',
      originUrl: 'https://html.duckduckgo.com/html/',
      requiredFields: ['title', 'url', 'via'],
    }),
    makeDescriptor({
      service: 'general-search',
      sourceId: 'core-search-worker',
      stage: 'emergency',
      sensitive: false,
      timeoutMs: 17000,
      sourceName: 'Core Search · Bing',
      originUrl: CORE_CONFIRMED_WORKERS.search,
      requiredFields: ['title', 'url', 'via'],
      confirmedInFile: true,
    }),
  ]);

  function _normalizeWebRows(rows, fallbackVia) {
    const out = [];
    const seen = new Set();
    for (const r of Array.isArray(rows) ? rows : []) {
      const url = isSafePublicHttpUrl(r?.url);
      const title = String(r?.title || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!url || !title || seen.has(url)) continue;
      seen.add(url);
      out.push({
        title,
        url,
        snippet: String(r?.snippet || '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
        via: String(r?.via || fallbackVia || 'Web'),
        sourceId: String(r?.sourceId || fallbackVia || 'general-search'),
        service: 'general-search',
        stamp: String(r?.stamp || ''),
      });
    }
    return out;
  }

  async function runGeneralSearch(opts = {}) {
    const q = String(opts.query || '').trim();
    const fullTerm = String(opts.fullTerm || q).trim();
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;

    const sources = Array.isArray(opts.sources)
      ? opts.sources
      : [
          {
            id: 'mwmbl-direct',
            service: 'general-search',
            stage: 'direct-primary',
            timeoutMs: opts.timeoutMs || 5000,
            execute: async (_req, signal) => {
              let rows;
              if (typeof opts.mwmblExec === 'function') {
                rows = await opts.mwmblExec(signal);
              } else {
                const u = 'https://api.mwmbl.org/search/?s=' + encodeURIComponent(q);
                const r = await fetchFn(u, {
                  credentials: 'omit',
                  referrerPolicy: 'no-referrer',
                  signal,
                });
                if (!r.ok) return { ok: false, status: r.status, error: 'Mwmbl HTTP ' + r.status };
                const txt = await r.text();
                let d;
                try {
                  d = JSON.parse(txt);
                } catch {
                  return {
                    ok: false,
                    status: 502,
                    errorCode: 'INVALID_JSON',
                    error: 'Mwmbl invalid JSON',
                  };
                }
                if (!Array.isArray(d))
                  return {
                    ok: false,
                    status: 502,
                    errorCode: 'INVALID_JSON',
                    error: 'Mwmbl non-array',
                  };
                rows = d.slice(0, 30).map((v) => ({
                  title: Array.isArray(v.title)
                    ? v.title.map((o) => (typeof o === 'string' ? o : o?.value || '')).join('')
                    : String(v.title || ''),
                  url: v.url,
                  snippet: Array.isArray(v.extract)
                    ? v.extract.map((o) => (typeof o === 'string' ? o : o?.value || '')).join('')
                    : String(v.extract || v.description || ''),
                  via: 'Mwmbl',
                }));
              }
              const clean = _normalizeWebRows(rows, 'Mwmbl');
              if (!clean.length)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Mwmbl returned 0 valid rows',
                };
              return { ok: true, status: 200, data: clean };
            },
          },
          {
            id: 'web-relay-fallback',
            service: 'general-search',
            stage: 'fallback',
            timeoutMs: opts.timeoutMs || 8500,
            execute: async (_req, signal) => {
              if (typeof opts.relayExec !== 'function') {
                return {
                  ok: false,
                  status: 503,
                  errorCode: 'SOURCE_UNCONFIGURED',
                  error: 'Web relay executor not supplied',
                };
              }
              const rows = await opts.relayExec(signal);
              const clean = _normalizeWebRows(rows, 'DuckDuckGo · Bing');
              if (!clean.length)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Web relay returned 0 valid rows',
                };
              return { ok: true, status: 200, data: clean };
            },
          },
          {
            id: 'core-search-worker',
            service: 'general-search',
            stage: 'emergency',
            confirmedInFile: true,
            timeoutMs: opts.workerTimeoutMs || 17000,
            execute: async (_req, signal) => {
              let rows;
              if (typeof opts.workerExec === 'function') {
                rows = await opts.workerExec(signal);
              } else {
                const u =
                  CORE_CONFIRMED_WORKERS.search +
                  fullTerm.split('///').map(encodeURIComponent).join('///');
                const r = await fetchFn(u, {
                  credentials: 'omit',
                  referrerPolicy: 'no-referrer',
                  signal,
                });
                if (!r.ok)
                  return { ok: false, status: r.status, error: 'Search Worker HTTP ' + r.status };
                const d = await r.json().catch(() => null);
                if (!d || d.success === false)
                  return {
                    ok: false,
                    status: 502,
                    errorCode: 'INVALID_JSON',
                    error: 'Search Worker invalid JSON',
                  };
                const all = d.resultsByQuery ? Object.values(d.resultsByQuery) : [d];
                rows = all.flatMap((x) =>
                  (x?.bingResults || []).map((v) => ({
                    title: v.title,
                    url: v.url,
                    snippet: v.snippet,
                    via: 'Bing',
                  })),
                );
              }
              const clean = _normalizeWebRows(rows, 'Bing');
              if (!clean.length)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Search Worker returned 0 valid rows',
                };
              return { ok: true, status: 200, data: clean };
            },
          },
        ];

    return CoreRequestRouter.request({
      service: 'general-search',
      query: q,
      locale: opts.locale || 'en',
      signal: opts.signal,
      allowProxy: false,
      allowFallback: opts.allowFallback !== false,
      allowEmergency: opts.allowEmergency !== false,
      cache: opts.cache !== false,
      cancelPrevious: opts.cancelPrevious !== false,
      maxAttemptsPerSource: opts.maxAttemptsPerSource || 1,
      retryDelaysMs: opts.retryDelaysMs,
      timeoutMs: opts.timeoutMs,
      now: opts.now,
      sources,
    });
  }

  /* ---------- 3. Wikipedia Adapter (Action API with origin=* + REST Summary) ---------- */
  const wikipediaDescriptors = Object.freeze([
    makeDescriptor({
      service: 'wikipedia',
      sourceId: 'wikipedia-action-api',
      stage: 'direct-primary',
      sensitive: false,
      timeoutMs: 8000,
      sourceName: 'Wikipedia',
      originUrl: 'https://en.wikipedia.org/w/api.php',
      requiredFields: ['title', 'url', 'snippet', 'via'],
    }),
  ]);

  function buildWikipediaSearchUrl(query, locale = 'en', limit = 12) {
    const lc = String(locale || 'en')
      .toLowerCase()
      .startsWith('ar')
      ? 'ar'
      : 'en';
    const u = new URL(`https://${lc}.wikipedia.org/w/api.php`);
    u.searchParams.set('action', 'query');
    u.searchParams.set('list', 'search');
    u.searchParams.set('srsearch', String(query || '').trim());
    u.searchParams.set('srlimit', String(limit));
    u.searchParams.set('srprop', 'snippet|timestamp');
    u.searchParams.set('format', 'json');
    u.searchParams.set('origin', '*');
    return u.href;
  }

  function buildWikipediaSummaryUrl(title, locale = 'en') {
    const lc = String(locale || 'en')
      .toLowerCase()
      .startsWith('ar')
      ? 'ar'
      : 'en';
    return `https://${lc}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      String(title || '')
        .trim()
        .replace(/ /g, '_'),
    )}`;
  }

  async function runWikipedia(opts = {}) {
    const q = String(opts.query || '').trim();
    const lc = String(opts.locale || (/[\u0600-\u06ff]/.test(q) ? 'ar' : 'en'))
      .toLowerCase()
      .startsWith('ar')
      ? 'ar'
      : 'en';
    const host = `${lc}.wikipedia.org`;
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;

    const sources = Array.isArray(opts.sources)
      ? opts.sources
      : [
          {
            id: 'wikipedia-action-api',
            service: 'wikipedia',
            stage: 'direct-primary',
            timeoutMs: opts.timeoutMs || 8000,
            execute: async (_req, signal) => {
              const searchUrl = buildWikipediaSearchUrl(q, lc, opts.limit || 12);
              const r = await fetchFn(searchUrl, {
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                headers: { 'Api-User-Agent': 'CoreSearch/0.9 (interactive browser search client)' },
                signal,
              });
              if (!r.ok)
                return { ok: false, status: r.status, error: 'Wikipedia HTTP ' + r.status };
              const txt = await r.text();
              let d;
              try {
                d = JSON.parse(txt);
              } catch {
                return {
                  ok: false,
                  status: 502,
                  errorCode: 'INVALID_JSON',
                  error: 'Wikipedia invalid JSON',
                };
              }
              const list = d?.query?.search;
              if (!Array.isArray(list) || !list.length) {
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Wikipedia returned 0 results',
                };
              }
              const rows = list
                .map((v) => ({
                  title: String(v.title || '').trim(),
                  url: `https://${host}/wiki/${encodeURIComponent(String(v.title || '').replace(/ /g, '_'))}`,
                  snippet: String(v.snippet || '')
                    .replace(/<[^>]*>/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim(),
                  stamp: String(v.timestamp || ''),
                  via: 'Wikipedia',
                  sourceId: 'wikipedia-action-api',
                  service: 'wikipedia',
                }))
                .filter((v) => v.title);
              if (!rows.length)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Wikipedia returned 0 valid items',
                };
              return { ok: true, status: 200, data: rows };
            },
          },
        ];

    return CoreRequestRouter.request({
      service: 'wikipedia',
      query: q,
      locale: lc,
      signal: opts.signal,
      allowProxy: false,
      cache: opts.cache !== false,
      cancelPrevious: opts.cancelPrevious !== false,
      maxAttemptsPerSource: opts.maxAttemptsPerSource || 1,
      timeoutMs: opts.timeoutMs,
      now: opts.now,
      sources,
    });
  }

  async function fetchWikipediaSummary(title, locale = 'en', opts = {}) {
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
    const sumUrl = buildWikipediaSummaryUrl(title, locale);
    return CoreRequestRouter.request({
      service: 'wikipedia',
      query: 'summary:' + String(title || '').trim(),
      locale,
      scope: 'summary',
      signal: opts.signal,
      allowProxy: false,
      cache: opts.cache !== false,
      sources: [
        {
          id: 'wikipedia-rest-summary',
          service: 'wikipedia',
          stage: 'direct-primary',
          execute: async (_req, signal) => {
            const r = await fetchFn(sumUrl, {
              credentials: 'omit',
              referrerPolicy: 'no-referrer',
              signal,
            });
            if (!r.ok)
              return { ok: false, status: r.status, error: 'Wikipedia summary HTTP ' + r.status };
            const d = await r.json().catch(() => null);
            if (!d || !d.extract)
              return {
                ok: false,
                status: 200,
                errorCode: 'EMPTY_RESPONSE',
                error: 'Empty Wikipedia summary',
              };
            return {
              ok: true,
              status: 200,
              data: {
                title: String(d.title || title),
                extract: String(d.extract),
                url: isSafePublicHttpUrl(d.content_urls?.desktop?.page) || sumUrl,
                via: 'Wikipedia',
                sourceId: 'wikipedia-rest-summary',
                service: 'wikipedia',
              },
            };
          },
        },
      ],
    });
  }

  /* ---------- 4. YouTube / Video Adapter (Piped Primary -> Piped Secondary -> Existing Relay Fallback; NO invented Worker) ---------- */
  const youtubeDescriptors = Object.freeze([
    makeDescriptor({
      service: 'youtube',
      sourceId: 'piped-primary',
      stage: 'direct-primary',
      sensitive: false,
      timeoutMs: 8500,
      sourceName: 'Piped · YouTube',
      originUrl: 'https://api.piped.private.coffee/search',
      requiredFields: ['videoId', 'title', 'page', 'via'],
    }),
    makeDescriptor({
      service: 'youtube',
      sourceId: 'piped-secondary',
      stage: 'direct-secondary',
      sensitive: false,
      timeoutMs: 8500,
      sourceName: 'Piped · YouTube',
      originUrl: 'https://pipedapi.ducks.party/search',
      requiredFields: ['videoId', 'title', 'page', 'via'],
    }),
    makeDescriptor({
      service: 'youtube',
      sourceId: 'youtube-relay-fallback',
      stage: 'fallback',
      sensitive: false,
      timeoutMs: 10000,
      sourceName: 'YouTube',
      originUrl: 'https://www.youtube.com/results',
      requiredFields: ['videoId', 'title', 'page', 'via'],
    }),
  ]);

  function _validateVideoItems(items, sourceName) {
    const out = [];
    const seen = new Set();
    for (const v of Array.isArray(items) ? items : []) {
      const id = String(v?.videoId || '').trim();
      const title = String(v?.title || '').trim();
      const page = isSafePublicHttpUrl(
        v?.page ||
          (id && /^[A-Za-z0-9_-]{11}$/.test(id) ? 'https://www.youtube.com/watch?v=' + id : ''),
      );
      if (!title || !page) continue;
      if (id && !/^[A-Za-z0-9_-]{11}$/.test(id)) continue;
      const key = id || page;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        videoId: id || '',
        title,
        author: String(v?.author || '').trim(),
        duration: String(v?.duration || '').trim(),
        views: String(v?.views || '').trim(),
        stamp: String(v?.stamp || '').trim(),
        description: String(v?.description || '').trim(),
        thumb:
          isSafePublicHttpUrl(v?.thumb) ||
          (id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : ''),
        page,
        embed:
          isSafePublicHttpUrl(v?.embed) ||
          (id ? 'https://www.youtube-nocookie.com/embed/' + id : ''),
        via: String(v?.via || sourceName || 'YouTube'),
        kind: v?.kind || 'yt',
        service: 'youtube',
      });
    }
    return out;
  }

  async function _fetchPipedDirect(baseUrl, query, signal, fetchFn, sourceId) {
    const u = `${baseUrl}/search?q=${encodeURIComponent(query)}&filter=videos`;
    const r = await fetchFn(u, {
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal,
    });
    if (!r.ok) return { ok: false, status: r.status, error: 'Piped HTTP ' + r.status };
    const d = await r.json().catch(() => null);
    if (!d || !Array.isArray(d.items))
      return { ok: false, status: 502, errorCode: 'INVALID_JSON', error: 'Piped invalid JSON' };
    const mapped = d.items.flatMap((v) => {
      if (v.type && v.type !== 'stream') return [];
      const m = String(v.url || '').match(/v=([A-Za-z0-9_-]{11})/);
      const id = m ? m[1] : '';
      if (!id || !v.title) return [];
      return [
        {
          videoId: id,
          title: String(v.title).trim(),
          author: String(v.uploaderName || '').trim(),
          duration:
            typeof ProxyPool11 !== 'undefined' && ProxyPool11.fmtDurSec
              ? ProxyPool11.fmtDurSec(v.duration)
              : String(v.duration || ''),
          views: v.views > 0 ? Number(v.views).toLocaleString() : '',
          stamp: String(v.uploadedDate || '').trim(),
          description: String(v.shortDescription || '').trim(),
          thumb:
            isSafePublicHttpUrl(v.thumbnail) || 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
          page: 'https://www.youtube.com/watch?v=' + id,
          embed: 'https://www.youtube-nocookie.com/embed/' + id,
          via: 'YouTube · Piped',
          sourceId,
          kind: 'yt',
        },
      ];
    });
    const clean = _validateVideoItems(mapped, 'YouTube · Piped');
    if (!clean.length)
      return {
        ok: false,
        status: 200,
        errorCode: 'EMPTY_RESPONSE',
        error: 'Piped returned 0 videos',
      };
    return { ok: true, status: 200, data: clean };
  }

  async function runYouTube(opts = {}) {
    const q = String(opts.query || '').trim();
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
    const sources = Array.isArray(opts.sources)
      ? opts.sources
      : [
          {
            id: 'piped-primary',
            service: 'youtube',
            stage: 'direct-primary',
            timeoutMs: opts.timeoutMs || 8500,
            execute: (_req, signal) =>
              _fetchPipedDirect(
                'https://api.piped.private.coffee',
                q,
                signal,
                fetchFn,
                'piped-primary',
              ),
          },
          {
            id: 'piped-secondary',
            service: 'youtube',
            stage: 'direct-secondary',
            timeoutMs: opts.timeoutMs || 8500,
            execute: (_req, signal) =>
              _fetchPipedDirect(
                'https://pipedapi.ducks.party',
                q,
                signal,
                fetchFn,
                'piped-secondary',
              ),
          },
          {
            id: 'youtube-relay-fallback',
            service: 'youtube',
            stage: 'fallback',
            timeoutMs: opts.timeoutMs || 10000,
            execute: async (_req, signal) => {
              if (typeof opts.fallbackExec !== 'function') {
                return {
                  ok: false,
                  status: 503,
                  errorCode: 'SOURCE_UNCONFIGURED',
                  error: 'YouTube fallback executor not supplied',
                };
              }
              const rows = await opts.fallbackExec(signal);
              const clean = _validateVideoItems(rows, 'YouTube');
              if (!clean.length)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'YouTube fallback returned 0 videos',
                };
              return { ok: true, status: 200, data: clean };
            },
          },
        ];

    const res = await CoreRequestRouter.request({
      service: 'youtube',
      query: q,
      locale: opts.locale || 'en',
      signal: opts.signal,
      allowProxy: false,
      allowFallback: opts.allowFallback !== false,
      allowEmergency: false,
      cache: opts.cache !== false,
      cancelPrevious: opts.cancelPrevious !== false,
      maxAttemptsPerSource: opts.maxAttemptsPerSource || 1,
      timeoutMs: opts.timeoutMs,
      now: opts.now,
      sources,
    });

    if (!res.ok) {
      const tx = (typeof T !== 'undefined' && (T[opts.locale] || T.en)) || null;
      return {
        ...res,
        userMessage:
          tx?.rtVideoFailed ||
          (opts.locale === 'ar'
            ? 'تعذر جلب نتائج الفيديو من المصادر الحالية.'
            : 'Could not load video results from the available sources.'),
      };
    }
    return res;
  }

  /* ---------- 5. Core Islamic Adapters (quran, hadith, tafsir, fatwa, adhkar, books, islamic) — ZERO public proxy! ---------- */
  const islamicDescriptors = Object.freeze({
    quran: [
      makeDescriptor({
        service: 'quran',
        sourceId: 'alquran-cloud',
        stage: 'direct-primary',
        sensitive: false,
        timeoutMs: 10000,
        sourceName: 'AlQuran Cloud',
        originUrl: 'https://api.alquran.cloud/v1/',
        requiredFields: ['text', 'sourceName', 'originUrl'],
      }),
      makeDescriptor({
        service: 'quran',
        sourceId: 'fawaz-quran',
        stage: 'direct-secondary',
        sensitive: false,
        timeoutMs: 10500,
        sourceName: 'Fawaz Quran API',
        originUrl: 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/',
        requiredFields: ['text', 'sourceName', 'originUrl'],
      }),
    ],
    hadith: [
      makeDescriptor({
        service: 'hadith',
        sourceId: 'fawaz-hadith',
        stage: 'direct-primary',
        sensitive: false,
        timeoutMs: 12000,
        sourceName: 'fawazahmed0/hadith-api',
        originUrl: 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/',
        requiredFields: ['text', 'grade', 'sourceName', 'originUrl'],
      }),
      makeDescriptor({
        service: 'hadith',
        sourceId: 'hadeethenc',
        stage: 'direct-secondary',
        sensitive: false,
        timeoutMs: 10000,
        sourceName: 'HadeethEnc.com',
        originUrl: 'https://hadeethenc.com/',
        requiredFields: ['text', 'grade', 'sourceName', 'originUrl'],
      }),
    ],
    tafsir: [
      makeDescriptor({
        service: 'tafsir',
        sourceId: 'quranapi-tafsir',
        stage: 'direct-primary',
        sensitive: false,
        timeoutMs: 10000,
        sourceName: 'QuranAPI Tafsir',
        originUrl: 'https://quranapi.pages.dev/api/tafsir/',
        requiredFields: ['text', 'sourceName', 'originUrl'],
      }),
    ],
    fatwa: [
      makeDescriptor({
        service: 'fatwa',
        sourceId: 'verified-fatwa-hosts',
        stage: 'direct-primary',
        sensitive: true,
        timeoutMs: 10000,
        sourceName: 'Verified Fatwa Sources',
        originUrl: 'https://islamqa.info/',
        requiredFields: ['title', 'url', 'sourceName'],
      }),
    ],
    adhkar: [
      makeDescriptor({
        service: 'adhkar',
        sourceId: 'rn0x-adhkar',
        stage: 'direct-primary',
        sensitive: false,
        timeoutMs: 10000,
        sourceName: 'rn0x/Adhkar-json',
        originUrl: 'https://github.com/rn0x/Adhkar-json',
        requiredFields: ['text', 'sourceName', 'originUrl'],
      }),
      makeDescriptor({
        service: 'adhkar',
        sourceId: 'rn0x-hisn',
        stage: 'direct-secondary',
        sensitive: false,
        timeoutMs: 10000,
        sourceName: 'rn0x/hisn_almuslim_json',
        originUrl: 'https://github.com/rn0x/hisn_almuslim_json',
        requiredFields: ['text', 'sourceName', 'originUrl'],
      }),
    ],
    books: [
      makeDescriptor({
        service: 'books',
        sourceId: 'openlibrary-books',
        stage: 'direct-primary',
        sensitive: false,
        timeoutMs: 10000,
        sourceName: 'Open Library',
        originUrl: 'https://openlibrary.org/search.json',
        requiredFields: ['title', 'url', 'sourceName'],
      }),
      makeDescriptor({
        service: 'books',
        sourceId: 'turath-books',
        stage: 'direct-secondary',
        sensitive: false,
        timeoutMs: 10000,
        sourceName: 'Turath.io',
        originUrl: 'https://app.turath.io/',
        requiredFields: ['title', 'url', 'sourceName'],
      }),
    ],
  });

  async function fetchIslamicDirect(opts = {}) {
    const targetUrl = isSafePublicHttpUrl(opts.url);
    const service = opts.service || classifyIslamicServiceFromUrl(targetUrl);
    if (!targetUrl) {
      return {
        ok: false,
        service,
        sourceId: 'none',
        stage: 'none',
        status: 400,
        error: 'Invalid Islamic source URL',
        data: null,
      };
    }
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
    const host = new URL(targetUrl).hostname;
    return CoreRequestRouter.request({
      service,
      query: targetUrl,
      locale: opts.locale || 'ar',
      signal: opts.signal,
      sensitive: service === 'fatwa' || service === 'islamic',
      allowProxy: false,
      allowEmergency: false,
      cache: true,
      cacheTtlMs: opts.ttl || 600000,
      cancelPrevious: false,
      timeoutMs: opts.ms || 12000,
      maxAttemptsPerSource: 1,
      now: opts.now,
      sources: [
        {
          id: `${service}:${host}`,
          service,
          stage: 'direct-primary',
          format: opts.text ? 'text' : 'json',
          execute: async (_req, signal) => {
            const r = await fetchFn(targetUrl, {
              credentials: 'omit',
              referrerPolicy: 'no-referrer',
              signal,
            });
            if (r.status === 429) {
              return {
                ok: false,
                status: 429,
                error: 'rate-limited',
                retryAfter: r.headers?.get?.('retry-after'),
              };
            }
            if (!r.ok) return { ok: false, status: r.status, error: 'HTTP ' + r.status };
            const body = (await r.text()).replace(/^\ufeff/, '');
            if (!body.trim())
              return {
                ok: false,
                status: 200,
                errorCode: 'EMPTY_RESPONSE',
                error: 'Empty Islamic source payload',
              };
            if (opts.text) return { ok: true, status: 200, data: body };
            let parsed;
            try {
              parsed = JSON.parse(body);
            } catch {
              return {
                ok: false,
                status: 502,
                errorCode: 'INVALID_JSON',
                error: 'Invalid JSON from Islamic source',
              };
            }
            return { ok: true, status: 200, data: parsed };
          },
        },
      ],
    });
  }

  async function runIslamicSection(section, opts = {}) {
    const validSections = new Set([
      'quran',
      'hadith',
      'tafsir',
      'fatwa',
      'adhkar',
      'books',
      'islamic',
    ]);
    const service = validSections.has(section) ? section : 'islamic';
    const q = String(opts.query || '').trim();
    const lc = opts.locale || (/[\u0600-\u06ff]/.test(q) ? 'ar' : 'en');
    const sources = Array.isArray(opts.sources) ? opts.sources : [];
    const res = await CoreRequestRouter.request({
      service,
      query: q,
      locale: lc,
      signal: opts.signal,
      sensitive: service === 'fatwa' || service === 'islamic',
      allowProxy: false,
      allowFallback: opts.allowFallback !== false,
      allowEmergency: false,
      cache: opts.cache !== false,
      cancelPrevious: opts.cancelPrevious !== false,
      maxAttemptsPerSource: opts.maxAttemptsPerSource || 1,
      timeoutMs: opts.timeoutMs,
      now: opts.now,
      sources,
    });
    if (res.ok && service === 'hadith' && Array.isArray(res.data)) {
      // Never fabricate hadith grades: explicitly mark unavailable when source omits grade
      res.data = res.data.map((item) => ({
        ...item,
        grade:
          item && typeof item.grade === 'string' && item.grade.trim() ? item.grade.trim() : null,
        gradeStatus:
          item && typeof item.grade === 'string' && item.grade.trim()
            ? 'from-source'
            : 'unavailable',
      }));
    }
    return res;
  }

  /* ---------- 6. Reader Adapter (Jina -> extract-webpage -> Confirmed Core Reader Worker) ---------- */
  const readerDescriptors = Object.freeze([
    makeDescriptor({
      service: 'reader',
      sourceId: 'jina-reader',
      stage: 'direct-primary',
      sensitive: true,
      timeoutMs: 30000,
      sourceName: 'Jina Reader',
      originUrl: 'https://r.jina.ai/',
      requiredFields: ['url', 'title', 'text', 'via'],
    }),
    makeDescriptor({
      service: 'reader',
      sourceId: 'extract-webpage',
      stage: 'fallback',
      sensitive: true,
      timeoutMs: 25000,
      sourceName: 'extract-webpage',
      originUrl: 'https://esm.sh/extract-webpage@1.2.478',
      requiredFields: ['url', 'title', 'text', 'via'],
    }),
    makeDescriptor({
      service: 'reader',
      sourceId: 'core-reader-worker',
      stage: 'emergency',
      sensitive: true,
      timeoutMs: 42000,
      sourceName: 'Core Reader Worker',
      originUrl: CORE_CONFIRMED_WORKERS.reader,
      requiredFields: ['url', 'title', 'text', 'via'],
      confirmedInFile: true,
    }),
  ]);

  function _validateReaderDoc(doc, url) {
    if (!doc || typeof doc !== 'object') return null;
    const text = String(doc.text || '').trim();
    const title = String(doc.title || '').trim();
    if (text.length < 40 || BOT_BLOCK_RE.test(title)) return null;
    return {
      url: isSafePublicHttpUrl(doc.url) || url,
      title: title || new URL(url).hostname,
      markdown: String(doc.markdown || ''),
      html: String(doc.html || ''),
      text,
      published: String(doc.published || ''),
      links: Array.isArray(doc.links) ? doc.links : [],
      via: String(doc.via || 'Core Reader'),
      service: 'reader',
    };
  }

  async function runReader(opts = {}) {
    const cleanUrl = isSafePublicHttpUrl(opts.query || opts.url);
    if (!cleanUrl) {
      return {
        ok: false,
        service: 'reader',
        sourceId: 'none',
        stage: 'none',
        telemetryStatus: 'direct-failure',
        fromCache: false,
        status: 400,
        latencyMs: 0,
        retryCount: 0,
        usedFallback: false,
        usedEmergency: false,
        cancelled: false,
        data: null,
        error: 'badURL',
        requestId: opts.requestId || 'req_reader_badurl',
      };
    }

    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
    const sources = Array.isArray(opts.sources)
      ? opts.sources
      : [
          {
            id: 'jina-reader',
            service: 'reader',
            stage: 'direct-primary',
            timeoutMs: opts.timeoutMs || 30000,
            execute: async (_req, signal) => {
              let doc = null;
              if (typeof opts.jinaExec === 'function') {
                doc = await opts.jinaExec(signal);
              } else {
                const r = await fetchFn('https://r.jina.ai/' + cleanUrl, {
                  headers: { Accept: 'text/plain', 'X-Respond-With': 'markdown' },
                  credentials: 'omit',
                  referrerPolicy: 'no-referrer',
                  signal,
                });
                if (!r.ok) return { ok: false, status: r.status, error: 'Jina HTTP ' + r.status };
                const raw = await r.text();
                doc = {
                  url: cleanUrl,
                  title: new URL(cleanUrl).hostname,
                  markdown: raw,
                  text: raw.trim(),
                  via: 'Jina Reader',
                };
              }
              const valid = _validateReaderDoc(doc, cleanUrl);
              if (!valid)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Jina Reader returned insufficient text',
                };
              return { ok: true, status: 200, data: valid };
            },
          },
          {
            id: 'extract-webpage',
            service: 'reader',
            stage: 'fallback',
            timeoutMs: opts.timeoutMs || 25000,
            execute: async (_req, signal) => {
              if (typeof opts.extractExec !== 'function') {
                return {
                  ok: false,
                  status: 503,
                  errorCode: 'SOURCE_UNCONFIGURED',
                  error: 'extract-webpage unavailable',
                };
              }
              const doc = await opts.extractExec(signal);
              const valid = _validateReaderDoc(doc, cleanUrl);
              if (!valid)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'extract-webpage returned insufficient text',
                };
              return { ok: true, status: 200, data: valid };
            },
          },
          {
            id: 'core-reader-worker',
            service: 'reader',
            stage: 'emergency',
            confirmedInFile: true,
            timeoutMs: opts.workerTimeoutMs || 42000,
            execute: async (_req, signal) => {
              const r = await fetchFn(CORE_CONFIRMED_WORKERS.reader + cleanUrl, {
                method: 'GET',
                mode: 'cors',
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                signal,
              });
              if (!r.ok)
                return {
                  ok: false,
                  status: r.status,
                  error: 'Core Reader Worker HTTP ' + r.status,
                };
              const d = await r.json().catch(() => null);
              if (!d || d.success === false)
                return {
                  ok: false,
                  status: 502,
                  errorCode: 'INVALID_JSON',
                  error: 'Core Reader Worker invalid response',
                };
              const valid = _validateReaderDoc(
                { url: cleanUrl, title: d.title, text: d.text, via: 'Core Reader Worker' },
                cleanUrl,
              );
              if (!valid)
                return {
                  ok: false,
                  status: 200,
                  errorCode: 'EMPTY_RESPONSE',
                  error: 'Core Reader Worker returned blocked or empty text',
                };
              return { ok: true, status: 200, data: valid };
            },
          },
        ];

    return CoreRequestRouter.request({
      service: 'reader',
      query: cleanUrl,
      locale: opts.locale || 'en',
      signal: opts.signal,
      sensitive: true,
      allowProxy: false,
      allowFallback: opts.allowFallback !== false,
      allowEmergency: opts.allowEmergency !== false,
      cache: opts.cache !== false,
      cancelPrevious: opts.cancelPrevious === true,
      maxAttemptsPerSource: 1,
      timeoutMs: opts.timeoutMs,
      now: opts.now,
      sources,
    });
  }

  /* ---------- 7. Weather Adapter (Open-Meteo -> MET Norway -> wttr.in) ---------- */
  const weatherDescriptors = Object.freeze([
    makeDescriptor({
      service: 'weather',
      sourceId: 'open-meteo',
      stage: 'direct-primary',
      sensitive: false,
      timeoutMs: 6500,
      sourceName: 'Open-Meteo',
      originUrl: 'https://api.open-meteo.com/v1/forecast',
      requiredFields: ['temp', 'brand'],
    }),
    makeDescriptor({
      service: 'weather',
      sourceId: 'met-norway',
      stage: 'direct-secondary',
      sensitive: false,
      timeoutMs: 5600,
      sourceName: 'MET Norway',
      originUrl: 'https://api.met.no/weatherapi/locationforecast/2.0/compact',
      requiredFields: ['temp', 'brand'],
    }),
    makeDescriptor({
      service: 'weather',
      sourceId: 'wttr-in',
      stage: 'fallback',
      sensitive: false,
      timeoutMs: 5200,
      sourceName: 'wttr.in',
      originUrl: 'https://wttr.in/',
      requiredFields: ['temp', 'brand'],
    }),
  ]);

  async function runWeather(opts = {}) {
    const place = opts.place;
    const providers = opts.providers;
    const sources = Array.isArray(opts.sources)
      ? opts.sources
      : [
          {
            id: 'open-meteo',
            service: 'weather',
            stage: 'direct-primary',
            timeoutMs: 6500,
            execute: async (_req, signal) => {
              if (!providers?.forecast || !place)
                return { ok: false, status: 400, error: 'Missing weather provider/place' };
              const b = await providers.forecast[1](place, signal);
              return { ok: true, status: 200, data: { ...b, brand: providers.forecast[0] } };
            },
          },
          {
            id: 'met-norway',
            service: 'weather',
            stage: 'direct-secondary',
            timeoutMs: 5600,
            execute: async (_req, signal) => {
              if (!providers?.metno || !place)
                return { ok: false, status: 400, error: 'Missing metno provider/place' };
              const b = await providers.metno[1](place, signal);
              return { ok: true, status: 200, data: { ...b, brand: providers.metno[0] } };
            },
          },
          {
            id: 'wttr-in',
            service: 'weather',
            stage: 'fallback',
            timeoutMs: 5200,
            execute: async (_req, signal) => {
              if (!providers?.wttr || !place)
                return { ok: false, status: 400, error: 'Missing wttr provider/place' };
              const b = await providers.wttr[1](place, signal);
              return { ok: true, status: 200, data: { ...b, brand: providers.wttr[0] } };
            },
          },
        ];
    return CoreRequestRouter.request({
      service: 'weather',
      query: String(opts.query || (place ? `${place.lat},${place.lon}` : '')),
      locale: opts.locale || 'en',
      signal: opts.signal,
      allowProxy: false,
      allowEmergency: false,
      cache: opts.cache !== false,
      cancelPrevious: opts.cancelPrevious === true,
      maxAttemptsPerSource: 1,
      now: opts.now,
      sources,
    });
  }

  /* ---------- 8. News, Images, Audio, Books descriptors (registered cleanly; Images/Audio UI stay on existing behavior) ---------- */
  const newsDescriptors = Object.freeze([
    makeDescriptor({
      service: 'news',
      sourceId: 'rss2json-feed',
      stage: 'direct-primary',
      sensitive: false,
      timeoutMs: 5000,
      sourceName: 'RSS2JSON News',
      originUrl: 'https://api.rss2json.com/v1/api.json',
      requiredFields: ['title', 'url', 'stamp'],
    }),
  ]);
  const imagesDescriptors = Object.freeze([
    makeDescriptor({
      service: 'images',
      sourceId: 'openverse-images',
      stage: 'direct-primary',
      sensitive: false,
      timeoutMs: 8000,
      sourceName: 'Openverse',
      originUrl: 'https://api.openverse.org/v1/images/',
      requiredFields: ['title', 'url'],
    }),
    makeDescriptor({
      service: 'images',
      sourceId: 'wikimedia-images',
      stage: 'direct-secondary',
      sensitive: false,
      timeoutMs: 8000,
      sourceName: 'Wikimedia Commons',
      originUrl: 'https://commons.wikimedia.org/w/api.php',
      requiredFields: ['title', 'url'],
    }),
  ]);
  const audioDescriptors = Object.freeze([
    makeDescriptor({
      service: 'audio',
      sourceId: 'radio-browser',
      stage: 'direct-primary',
      sensitive: false,
      timeoutMs: 8000,
      sourceName: 'Radio Browser',
      originUrl: 'https://de1.api.radio-browser.info/json/stations/search',
      requiredFields: ['title', 'url'],
    }),
    makeDescriptor({
      service: 'audio',
      sourceId: 'itunes-audio',
      stage: 'direct-secondary',
      sensitive: false,
      timeoutMs: 8000,
      sourceName: 'Apple Podcasts',
      originUrl: 'https://itunes.apple.com/search',
      requiredFields: ['title', 'url'],
    }),
  ]);

  // Register metadata into CoreRequestRouter so service inventories reflect Phase 3 adapters
  for (const d of [
    ...aiDescriptors,
    ...generalSearchDescriptors,
    ...wikipediaDescriptors,
    ...youtubeDescriptors,
    ...readerDescriptors,
    ...weatherDescriptors,
    ...newsDescriptors,
    ...imagesDescriptors,
    ...audioDescriptors,
    ...Object.values(islamicDescriptors).flat(),
  ]) {
    try {
      CoreRequestRouter.registerSource(d.service, {
        id: d.sourceId,
        service: d.service,
        stage: d.stage,
        url: d.originUrl,
        sourceName: d.sourceName,
        timeoutMs: d.timeoutMs,
        confirmedInFile: d.confirmedInFile,
        adapterRegistered: true,
      });
    } catch {}
  }

  return Object.freeze({
    version: '0.1.9',
    phase: 3,
    isSafePublicHttpUrl,
    classifyIslamicServiceFromUrl,
    ai: Object.freeze({
      service: 'ai',
      descriptors: aiDescriptors,
      run: runAI,
      note: 'AI Hero is not present in Core.0.1.8; AI Horde (aihorde.net) is the confirmed secondary provider.',
    }),
    generalSearch: Object.freeze({
      service: 'general-search',
      descriptors: generalSearchDescriptors,
      run: runGeneralSearch,
    }),
    wikipedia: Object.freeze({
      service: 'wikipedia',
      descriptors: wikipediaDescriptors,
      buildSearchUrl: buildWikipediaSearchUrl,
      buildSummaryUrl: buildWikipediaSummaryUrl,
      run: runWikipedia,
      fetchSummary: fetchWikipediaSummary,
    }),
    youtube: Object.freeze({
      service: 'youtube',
      descriptors: youtubeDescriptors,
      run: runYouTube,
    }),
    islamic: Object.freeze({
      service: 'islamic',
      descriptors: islamicDescriptors,
      fetchDirect: fetchIslamicDirect,
      runSection: runIslamicSection,
    }),
    quran: Object.freeze({
      service: 'quran',
      descriptors: islamicDescriptors.quran,
      run: (opts) => runIslamicSection('quran', opts),
    }),
    hadith: Object.freeze({
      service: 'hadith',
      descriptors: islamicDescriptors.hadith,
      run: (opts) => runIslamicSection('hadith', opts),
    }),
    tafsir: Object.freeze({
      service: 'tafsir',
      descriptors: islamicDescriptors.tafsir,
      run: (opts) => runIslamicSection('tafsir', opts),
    }),
    fatwa: Object.freeze({
      service: 'fatwa',
      descriptors: islamicDescriptors.fatwa,
      run: (opts) => runIslamicSection('fatwa', opts),
    }),
    adhkar: Object.freeze({
      service: 'adhkar',
      descriptors: islamicDescriptors.adhkar,
      run: (opts) => runIslamicSection('adhkar', opts),
    }),
    books: Object.freeze({
      service: 'books',
      descriptors: islamicDescriptors.books,
      run: (opts) => runIslamicSection('books', opts),
    }),
    reader: Object.freeze({ service: 'reader', descriptors: readerDescriptors, run: runReader }),
    weather: Object.freeze({
      service: 'weather',
      descriptors: weatherDescriptors,
      run: runWeather,
    }),
    news: Object.freeze({
      service: 'news',
      descriptors: newsDescriptors,
      connectedMode: 'registered-existing-ui-preserved',
    }),
    images: Object.freeze({
      service: 'images',
      descriptors: imagesDescriptors,
      connectedMode: 'registered-existing-ui-preserved',
    }),
    audio: Object.freeze({
      service: 'audio',
      descriptors: audioDescriptors,
      connectedMode: 'registered-existing-ui-preserved',
    }),
  });
})();

if (typeof globalThis !== 'undefined') {
  globalThis.CORE_SERVICE_ADAPTERS = CORE_SERVICE_ADAPTERS;
}
/* ===== END CORE SERVICE ADAPTERS ===== */

/* ===== CORE RESEARCH & SCIENCE FOUNDATION (CORE 0.1.11) ===== */
/*
Initial structured foundation for Research & Science (الأبحاث والعلوم):
- 15 scientific fields, 10 search tools, 8 dynamic filters, unified non-fabricated data model.
- Central source registry (CORE_SCIENCE_SOURCES) covering all approved primary & fallback sources.
- All requests route via CoreRequestRouter ({ service: 'research', allowProxy: false }).
- Never fabricates DOI, authors, venues, dates, full-text URLs, or AI-generated abstracts.
- Unpaywall requires an explicit email and is intentionally disabled by default (no fake email).
*/
