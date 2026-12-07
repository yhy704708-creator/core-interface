/* --- modules/app/07-home-search.js --- */
const input = $('#q'),
  panel = $('#panel'),
  pMain = $('#pMain'),
  pSide = $('#pSide');
/* ===== CORE USER PREFS, 3-MODE SAFESEARCH, PER-ACCOUNT HISTORY (8H SYNC) & FAVORITES ===== */
const CORE_SENSITIVE_QUERY_PATTERNS = Object.freeze([
  /(?:^|[\s\-_/|.,!?()\[\]"'])(?:sex|sexy|sexual|porn|porno|pornography|pornhub|xvideos|xnxx|xhamster|redtube|youporn|brazzers|chaturbate|onlyfans|hentai|nsfw|erotica|nude|nudes|naked|boobs|tits|pussy|dick|cock|milf|blowjob|handjob|cumshot|fap|masturbat\w*|stripper|escort)(?=$|[\s\-_/|.,!?()\[\]"'])/i,
  /(?:^|[\s\-_/|.,!?()\[\]"'])(?:xxx|xxxx|18\s*\+|\+\s*18|r\s*18|18\s*plus|plus\s*18|adult\s+video|adult\s+site|adult\s+content)(?=$|[\s\-_/|.,!?()\[\]"'])/i,
  /(?:^|[\s\-_/|,!?()])(?:s[\s._\-*]+e[\s._\-*]+x|p[\s._\-*]+o[\s._\-*]+r[\s._\-*]+n|x[\s._\-*]+x[\s._\-*]+x|n[\s._\-*]+s[\s._\-*]+f[\s._\-*]+w)(?=$|[\s\-_/|,!?()])/i,
  /(?:^|[\s\-_/|.,!?()\[\]"'،؟])(?:سكس|سيكس|بورن|بورنو|اباحي|اباحيه|اباحيات|افلام\s+اباحيه|افلام\s+سكس|مقاطع\s+سكس|مقاطع\s+اباحيه|نيك|شرموطه|عاهره|دعاره|زنا\s+محارم|عريان|عرايا|بزاز|كس|زب|طيز|مثليه\s+جنسيه|مواقع\s+اباحيه|فيديو\s+سكس|صور\s+سكس|صور\s+اباحيه|للكبار\s+فقط|فوق\s+18)(?=$|[\s\-_/|.,!?()\[\]"'،؟])/i,
]);

function normalizeSensitiveText(raw) {
  return String(raw || '')
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}

function isSensitiveQuery(query) {
  const norm = normalizeSensitiveText(query);
  if (!norm) return false;
  for (const rx of CORE_SENSITIVE_QUERY_PATTERNS) {
    if (rx.test(norm)) return true;
  }
  return false;
}

const getActiveAccountScope = () => {
  const id = String(store.get('core.activeAccountId', '') || '').trim();
  return id || 'guest';
};

const CoreUserPrefs = (() => {
  const KEY = 'core:user:prefs:v2';
  const DEFAULTS = {
    themeMode: '', // 'system' | 'dark' | 'light'
    personalizeSearch: true, // Personalize suggestions & regional context
    trendingAutocomplete: true, // Show trending searches & live autocomplete
    videoAutoplay: 'on', // 'on' | 'wifi' | 'off'
    resultsLang: 'auto', // 'auto' or locale code
    smartDockOrder: true, // Reorder app dock by usage
  };
  function readAll() {
    try {
      const p = JSON.parse(store.get(KEY, '{}') || '{}');
      return Object.assign({}, DEFAULTS, p && typeof p === 'object' ? p : {});
    } catch {
      return Object.assign({}, DEFAULTS);
    }
  }
  function writeAll(next) {
    store.set(KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('core-prefs-change', { detail: next }));
  }
  function get(k) {
    const all = readAll();
    if (k === 'themeMode') {
      if (all.themeMode === 'system' || all.themeMode === 'dark' || all.themeMode === 'light')
        return all.themeMode;
      const legacy = store.get('theme', '');
      return legacy === 'dark' || legacy === 'light' ? legacy : 'light';
    }
    return all[k];
  }
  function set(k, val) {
    const all = readAll();
    all[k] = val;
    writeAll(all);
    if (k === 'themeMode') {
      const sysDark = matchMedia('(prefers-color-scheme: dark)').matches;
      const resolved =
        val === 'system' ? (sysDark ? 'dark' : 'light') : val === 'dark' ? 'dark' : 'light';
      store.set('theme', resolved);
      if (typeof theme !== 'undefined') theme = resolved;
      if (typeof applyBg === 'function') applyBg();
    }
    if (
      (k === 'trendingAutocomplete' || k === 'personalizeSearch') &&
      typeof refresh === 'function' &&
      sm
    ) {
      refresh();
    }
    if (k === 'smartDockOrder' && typeof renderApps === 'function') renderApps(true);
    return val;
  }
  function shouldAutoplayVideo() {
    const m = get('videoAutoplay');
    if (m === 'off') return false;
    if (m === 'wifi') {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (
        conn &&
        (conn.saveData || /^(slow-2g|2g|3g|cellular)$/i.test(conn.type || conn.effectiveType || ''))
      )
        return false;
    }
    return true;
  }
  return Object.freeze({ get, set, getAll: readAll, shouldAutoplayVideo });
})();

const CoreSafeSearch = (() => {
  const MODE_KEY = 'core:safesearch:mode:v2';
  const SAFE_KEY = 'core:safemode:v1';
  const VALID = new Set(['filter', 'blur', 'off']);
  let sessionHiddenCount = 0;

  function getMode() {
    const saved = store.get(MODE_KEY, '');
    if (VALID.has(saved)) return saved;
    const legacy = store.get(SAFE_KEY, '1');
    return legacy === '0' || legacy === 'false' ? 'off' : 'filter';
  }
  function syncDom(mode) {
    if (document.body) document.body.dataset.safesearch = mode;
    document.documentElement.dataset.safesearch = mode;
  }
  function setMode(next) {
    const mode = VALID.has(next) ? next : 'filter';
    store.set(MODE_KEY, mode);
    store.set(SAFE_KEY, mode === 'off' ? '0' : '1');
    syncDom(mode);
    window.dispatchEvent(new CustomEvent('core-safesearch-change', { detail: { mode } }));
    return mode;
  }
  function isSafeMode() {
    return getMode() === 'filter';
  }
  function isBlurMode() {
    return getMode() === 'blur';
  }
  function isBlockedQuery(q) {
    return getMode() === 'filter' && isSensitiveQuery(q);
  }
  function setSafeMode(enabled) {
    return setMode(enabled ? 'filter' : 'off');
  }

  function filterQueries(list) {
    const arr = (Array.isArray(list) ? list : []).filter((q) => typeof q === 'string' && q.trim());
    return getMode() === 'off' ? arr : arr.filter((q) => !isSensitiveQuery(q));
  }
  function isSensitiveResult(row) {
    if (!row || typeof row !== 'object') return false;
    const text = [row.title, row.snippet, row.url].filter(Boolean).join(' ');
    return isSensitiveQuery(text);
  }
  function filterResults(rows) {
    const arr = Array.isArray(rows) ? rows : [];
    if (getMode() !== 'filter') return { rows: arr, hiddenCount: 0 };
    let hiddenCount = 0;
    const kept = arr.filter((r) => {
      if (isSensitiveResult(r)) {
        hiddenCount++;
        return false;
      }
      return true;
    });
    if (hiddenCount > 0) sessionHiddenCount += hiddenCount;
    return { rows: kept, hiddenCount };
  }
  function getSessionHiddenCount() {
    return sessionHiddenCount;
  }
  function resetSessionHiddenCount() {
    sessionHiddenCount = 0;
  }
  syncDom(getMode());

  return Object.freeze({
    patterns: CORE_SENSITIVE_QUERY_PATTERNS,
    normalize: normalizeSensitiveText,
    getMode,
    setMode,
    isSafeMode,
    isBlurMode,
    isBlockedQuery,
    setSafeMode,
    isSensitiveQuery,
    isSensitiveResult,
    filterQueries,
    filterResults,
    getSessionHiddenCount,
    resetSessionHiddenCount,
  });
})();

const RK = 'core:recent';
const recentKey = () => {
  const scope = getActiveAccountScope();
  return scope === 'guest' ? RK : `${RK}:${scope}`;
};
const getRecent = () => {
  if (!CoreUserPrefs.get('personalizeSearch')) return [];
  try {
    const a = JSON.parse(store.get(recentKey(), '[]'));
    return Array.isArray(a) ? CoreSafeSearch.filterQueries(a).slice(0, 8) : [];
  } catch (e) {
    return [];
  }
};
const setRecent = (a) => {
  if (
    Array.isArray(a) &&
    a.length &&
    store.get('core:history:saving:v1:' + getActiveAccountScope(), '1') === '0'
  )
    return;
  store.set(recentKey(), JSON.stringify(CoreSafeSearch.filterQueries(a).slice(0, 8)));
};

const CoreSearchHistory = (() => {
  const LEGACY_KEY = 'core:search:history:v1';
  const KEY_PREFIX = 'core:search:history:v2:';
  const SAVE_PREFIX = 'core:history:saving:v1:';
  const SYNC_PREFIX = 'core:history:syncmeta:v1:';
  const MAX_ITEMS = 300;
  const SYNC_INTERVAL_MS = 8 * 60 * 60 * 1000; // 8 hours
  const RANGE_MS = { '30m': 1800000, '1h': 3600000, '3h': 10800000, '24h': 86400000 };
  let migratedGuest = false;
  const syncListeners = new Set();

  function keyFor(scope = getActiveAccountScope()) {
    if (scope === 'guest' && !migratedGuest) {
      migratedGuest = true;
      if (!store.get(KEY_PREFIX + 'guest', '') && store.get(LEGACY_KEY, '')) {
        store.set(KEY_PREFIX + 'guest', store.get(LEGACY_KEY, '[]'));
      }
    }
    return KEY_PREFIX + scope;
  }
  function isSavingEnabled(scope = getActiveAccountScope()) {
    return store.get(SAVE_PREFIX + scope, '1') !== '0';
  }
  function setSavingEnabled(on, scope = getActiveAccountScope()) {
    store.set(SAVE_PREFIX + scope, on ? '1' : '0');
    window.dispatchEvent(
      new CustomEvent('core-history-change', { detail: { saving: !!on, scope } }),
    );
    return !!on;
  }
  function _read(scope = getActiveAccountScope()) {
    try {
      const arr = JSON.parse(store.get(keyFor(scope), '[]') || '[]');
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((it) => it && typeof it.q === 'string' && it.q.trim() && !isSensitiveQuery(it.q))
        .slice(0, MAX_ITEMS);
    } catch {
      return [];
    }
  }
  function _write(arr, scope = getActiveAccountScope()) {
    const clean = (Array.isArray(arr) ? arr : []).slice(0, MAX_ITEMS);
    store.set(keyFor(scope), JSON.stringify(clean));
    window.dispatchEvent(
      new CustomEvent('core-history-change', { detail: { count: clean.length, scope } }),
    );
  }
  function list(scope = getActiveAccountScope()) {
    return _read(scope);
  }
  function add(entry) {
    if (!isSavingEnabled()) return false;
    const q = String(entry?.q || '').trim();
    if (!q || isSensitiveQuery(q)) return false;
    const cur = _read();
    const id = 'sh_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const rec = {
      id,
      q,
      ts: Number(entry?.ts) || Date.now(),
      section: String(entry?.section || 'all'),
      lang: String(entry?.lang || (typeof lang !== 'undefined' ? lang : 'en')),
      count: Number.isFinite(entry?.count) ? Number(entry.count) : null,
      syncedAt: null,
    };
    const next = [
      rec,
      ...cur.filter(
        (it) =>
          !(
            it.q.toLowerCase() === q.toLowerCase() &&
            it.section === rec.section &&
            rec.ts - (it.ts || 0) < 120000
          ),
      ),
    ].slice(0, MAX_ITEMS);
    _write(next);
    maybeScheduleSync();
    return rec;
  }
  function remove(id) {
    const next = _read().filter(
      (it) => String(it.id) !== String(id) && String(it.ts) !== String(id),
    );
    _write(next);
    return next.length;
  }
  function removeMany(ids) {
    const set = new Set((Array.isArray(ids) ? ids : []).map(String));
    const next = _read().filter((it) => !set.has(String(it.id)));
    _write(next);
    return next.length;
  }
  function countByRange(rangeKey) {
    const cur = _read();
    if (rangeKey === 'all') return cur.length;
    const win = RANGE_MS[rangeKey];
    if (!win) return 0;
    const cutoff = Date.now() - win;
    return cur.filter((it) => (it.ts || 0) >= cutoff).length;
  }
  function deleteByRange(rangeKey) {
    const scope = getActiveAccountScope();
    const before = _read(scope);
    const beforeRecent = getRecent();
    if (rangeKey === 'all') {
      _write([], scope);
      store.set(recentKey(), '[]');
      if (typeof paintSide === 'function')
        try {
          paintSide();
        } catch {}
      return {
        removed: before.length,
        restore: () => {
          _write(before, scope);
          store.set(recentKey(), JSON.stringify(beforeRecent));
          if (typeof paintSide === 'function')
            try {
              paintSide();
            } catch {}
        },
      };
    }
    const win = RANGE_MS[rangeKey];
    if (!win) return { removed: 0, restore: null };
    const cutoff = Date.now() - win;
    const droppedQueries = new Set();
    const kept = before.filter((it) => {
      if ((it.ts || 0) >= cutoff) {
        droppedQueries.add(it.q.toLowerCase());
        return false;
      }
      return true;
    });
    _write(kept, scope);
    if (droppedQueries.size) {
      const nextR = beforeRecent.filter((q) => !droppedQueries.has(String(q || '').toLowerCase()));
      store.set(recentKey(), JSON.stringify(nextR));
      if (typeof paintSide === 'function')
        try {
          paintSide();
        } catch {}
    }
    return {
      removed: before.length - kept.length,
      restore: () => {
        _write(before, scope);
        store.set(recentKey(), JSON.stringify(beforeRecent));
        if (typeof paintSide === 'function')
          try {
            paintSide();
          } catch {}
      },
    };
  }
  function clearHistory() {
    return deleteByRange('all');
  }
  function clearSuggestionsOnly() {
    store.set(recentKey(), '[]');
    if (typeof paintSide === 'function')
      try {
        paintSide();
      } catch {}
  }

  /* 8-Hour Background Engine Sync Queue */
  function getSyncMeta(scope = getActiveAccountScope()) {
    try {
      const m = JSON.parse(store.get(SYNC_PREFIX + scope, '{}') || '{}');
      const lastSyncAt = Number(m.lastSyncAt || 0);
      return {
        lastSyncAt,
        nextSyncAt: (lastSyncAt || Date.now()) + SYNC_INTERVAL_MS,
        intervalMs: SYNC_INTERVAL_MS,
      };
    } catch {
      return {
        lastSyncAt: 0,
        nextSyncAt: Date.now() + SYNC_INTERVAL_MS,
        intervalMs: SYNC_INTERVAL_MS,
      };
    }
  }
  function getPendingSync(scope = getActiveAccountScope()) {
    return _read(scope).filter((it) => !it.syncedAt);
  }
  function markSynced(ids, scope = getActiveAccountScope()) {
    const set = new Set((ids || []).map(String));
    const now = Date.now();
    _write(
      _read(scope).map((it) =>
        set.has(String(it.id)) ? Object.assign({}, it, { syncedAt: now }) : it,
      ),
      scope,
    );
    store.set(
      SYNC_PREFIX + scope,
      JSON.stringify({ lastSyncAt: now, nextSyncAt: now + SYNC_INTERVAL_MS }),
    );
  }
  async function syncNow({ force = false } = {}) {
    const scope = getActiveAccountScope();
    const token = store.get('core.token', '');
    const pending = getPendingSync(scope);
    const meta = getSyncMeta(scope);
    if (!force && meta.lastSyncAt && Date.now() - meta.lastSyncAt < SYNC_INTERVAL_MS) {
      return { skipped: true, pendingCount: pending.length, nextSyncAt: meta.nextSyncAt };
    }
    for (const fn of syncListeners) {
      try {
        await fn({ scope, entries: pending, token });
      } catch {}
    }
    const _ce = window.CORE_ENGINE;
    const engine = (
      (typeof _ce === 'string' ? _ce : _ce && _ce.base) ||
      'https://core-engine.yhy878201.workers.dev'
    ).replace(/\/+$/, '');
    const _ss = window.CoreSafeSearch;
    const _mode = _ss && _ss.getMode ? _ss.getMode() : '';
    const _lang = window.CoreLang && window.CoreLang.get ? window.CoreLang.get() : '';
    const _send = {};
    if (_mode) _send.safe_search = _mode;
    if (_lang) _send.lang = _lang;
    let _at = 0;
    try {
      _at = Number(localStorage.getItem('core:settings:at')) || 0;
    } catch (e) {}
    if (token && !/^(file|content|blob):$/i.test(location.protocol)) {
      try {
        const res = await fetch(engine + '/v1/history/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({
            accountId: scope,
            intervalHours: 8,
            entries: pending.slice(0, 150),
            settings: Object.keys(_send).length ? _send : undefined,
            settings_at: _at,
          }),
        });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          const srvAt = Number(data && data.settings_updated_at) || 0;
          const srvMode = data && data.settings && data.settings.safe_search;
          if (srvAt > _at && data && data.settings) {
            if (srvMode && _ss && _ss.setMode) {
              try {
                _ss.setMode(srvMode);
              } catch (e) {}
            }
            const srvLang = data.settings.lang;
            if (srvLang && window.CoreLang && window.CoreLang.set) {
              try {
                window.CoreLang.set(srvLang);
              } catch (e) {}
            }
            try {
              localStorage.setItem('core:settings:at', String(srvAt));
            } catch (e) {}
          }
          if (pending.length)
            markSynced(
              pending.map((x) => x.id),
              scope,
            );
          return { synced: true, count: pending.length };
        }
      } catch {}
    }
    const now = Date.now();
    store.set(
      SYNC_PREFIX + scope,
      JSON.stringify({ lastSyncAt: now, nextSyncAt: now + SYNC_INTERVAL_MS }),
    );
    return { synced: false, queued: pending.length, nextSyncAt: now + SYNC_INTERVAL_MS };
  }
  let syncTimer = 0;
  function maybeScheduleSync() {
    clearTimeout(syncTimer);
    const meta = getSyncMeta();
    const wait = Math.max(
      20000,
      Math.min(
        SYNC_INTERVAL_MS,
        meta.lastSyncAt ? meta.lastSyncAt + SYNC_INTERVAL_MS - Date.now() : SYNC_INTERVAL_MS,
      ),
    );
    syncTimer = setTimeout(() => {
      void syncNow();
    }, wait);
  }
  setTimeout(maybeScheduleSync, 5000);
  const syncApi = Object.freeze({
    intervalMs: SYNC_INTERVAL_MS,
    intervalHours: 8,
    getMeta: getSyncMeta,
    getPending: getPendingSync,
    markSynced,
    syncNow,
    onSync: (fn) => {
      if (typeof fn === 'function') syncListeners.add(fn);
      return () => syncListeners.delete(fn);
    },
  });
  window.CORE_HISTORY_SYNC = syncApi;

  return Object.freeze({
    key: LEGACY_KEY,
    maxItems: MAX_ITEMS,
    list,
    add,
    remove,
    removeMany,
    countByRange,
    deleteByRange,
    clearHistory,
    clear: clearHistory,
    clearSuggestionsOnly,
    isSavingEnabled,
    setSavingEnabled,
    sync: syncApi,
  });
})();

const CoreFavorites = (() => {
  const KEY_PREFIX = 'core:favorites:v1:';
  const MAX = 400;
  const keyFor = (scope = getActiveAccountScope()) => KEY_PREFIX + scope;
  const normKey = (item) => {
    if (!item) return '';
    if (typeof item === 'string') return item.trim();
    return String(
      item.key || item.url || item.route || (item.kind || 'item') + ':' + (item.title || ''),
    ).trim();
  };
  function list(kind = 'all', q = '') {
    let arr = [];
    try {
      const parsed = JSON.parse(store.get(keyFor(), '[]') || '[]');
      arr = Array.isArray(parsed) ? parsed : [];
    } catch {
      arr = [];
    }
    if (kind && kind !== 'all') {
      if (kind === 'islam') arr = arr.filter((x) => x.kind === 'islam' || x.kind === 'quran');
      else arr = arr.filter((x) => x.kind === kind);
    }
    const needle = String(q || '')
      .trim()
      .toLowerCase();
    if (needle) {
      arr = arr.filter((x) =>
        [x.title, x.subtitle, x.snippet, x.url].some((v) =>
          String(v || '')
            .toLowerCase()
            .includes(needle),
        ),
      );
    }
    return arr;
  }
  function saveAll(arr) {
    const clean = arr.slice(0, MAX);
    store.set(keyFor(), JSON.stringify(clean));
    window.dispatchEvent(
      new CustomEvent('core-favorites-change', { detail: { count: clean.length } }),
    );
  }
  function has(itemOrKey) {
    const k = normKey(itemOrKey);
    if (!k) return false;
    return list().some((x) => x.key === k || (x.url && x.url === k));
  }
  function add(raw) {
    const key = normKey(raw);
    if (!key) return null;
    const all = list();
    const idxExisting = all.findIndex((x) => x.key === key);
    const entry = {
      id:
        idxExisting >= 0
          ? all[idxExisting].id
          : 'fav_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      key,
      kind: String(raw.kind || 'web').slice(0, 24),
      title: String(raw.title || raw.url || 'Core')
        .trim()
        .slice(0, 320),
      subtitle: String(raw.subtitle || '')
        .trim()
        .slice(0, 220),
      snippet: String(raw.snippet || '')
        .trim()
        .slice(0, 700),
      url: String(raw.url || '')
        .trim()
        .slice(0, 1400),
      thumb: String(raw.thumb || '')
        .trim()
        .slice(0, 1600),
      route: String(raw.route || '')
        .trim()
        .slice(0, 600),
      savedAt: Date.now(),
    };
    if (idxExisting >= 0) all.splice(idxExisting, 1);
    all.unshift(entry);
    saveAll(all);
    return entry;
  }
  function remove(idOrKey) {
    const k = String(idOrKey || '').trim();
    const all = list();
    const next = all.filter((x) => x.id !== k && x.key !== k && x.url !== k);
    saveAll(next);
    return all.length - next.length;
  }
  function toggle(raw) {
    const key = normKey(raw);
    if (has(key)) {
      remove(key);
      return { added: false, key };
    }
    return { added: true, key, item: add(raw) };
  }
  function clear() {
    saveAll([]);
  }
  return Object.freeze({ list, has, add, remove, toggle, clear });
})();

if (typeof globalThis !== 'undefined') {
  globalThis.CORE_SENSITIVE_QUERY_PATTERNS = CORE_SENSITIVE_QUERY_PATTERNS;
  globalThis.isSensitiveQuery = isSensitiveQuery;
  globalThis.CoreUserPrefs = CoreUserPrefs;
  globalThis.CoreSafeSearch = CoreSafeSearch;
  globalThis.CoreSearchHistory = CoreSearchHistory;
  globalThis.CoreFavorites = CoreFavorites;
}
/* ===== END CORE USER PREFS, SAFESEARCH, HISTORY & FAVORITES ===== */

const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const GL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/></svg>';
const CK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/></svg>';
const TR =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>';

let sm = false,
  items = [],
  idx = -1,
  seq = 0,
  tmr = 0,
  attached = null;
const toolsEl = document.querySelector('.tools'),
  slot = $('#toolSlot');
function setSM(v) {
  if (sm === v) return;
  sm = v;
  document.body.classList.toggle('sm', v);
  if (v) {
    slot.appendChild(toolsEl);
    toolsEl.classList.add('inhead');
  } else {
    document.body.appendChild(toolsEl);
    toolsEl.classList.remove('inhead');
  }
  if (window.CoreFooter && CoreFooter.mount) CoreFooter.mount('home');
}
function row(txt, ico, cls, extra) {
  const t = T[lang] || T.en;
  return `<button type="button" class="prow ${cls || ''}" data-v="${esc(txt)}">${ico}<span>${extra || esc(txt)}</span><span class="rm" data-rm>${esc(t.remove || '×')}</span></button>`;
}
function hl(t, q) {
  const i = t.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0 || !q) return esc(t);
  return (
    esc(t.slice(0, i)) + '<b>' + esc(t.slice(i, i + q.length)) + '</b>' + esc(t.slice(i + q.length))
  );
}
function paintSide() {
  const r = getRecent(),
    t = T[lang] || T.en;
  pSide.innerHTML =
    `<h4>${esc(t.recent)}</h4>` +
    (r.length
      ? r.map((x) => row(x, CK, 'rc')).join('')
      : `<div class="empty">${esc(t.noRecent)}</div>`);
}
function paintMain(list, q) {
  const t = T[lang] || T.en;
  const allowTrend = CoreUserPrefs.get('trendingAutocomplete');
  if (!q) {
    if (!allowTrend) {
      items = [];
      pMain.innerHTML = `<h4>${esc(t.sugg)}</h4><div class="empty">${esc(isRtlLang() ? 'طلبات البحث الرائجة متوقفة من الإعدادات' : 'Trending searches are turned off in Settings')}</div>`;
      idx = -1;
      return;
    }
    items = CoreSafeSearch.filterQueries(TREND[lang] || TREND.en);
    pMain.innerHTML = `<h4>${esc(t.trending)}</h4>` + items.map((x) => row(x, TR)).join('');
  } else {
    const srcList = allowTrend
      ? list
      : getRecent().filter((v) => v.toLowerCase().includes(q.toLowerCase()));
    items = CoreSafeSearch.filterQueries(srcList);
    pMain.innerHTML =
      `<h4>${esc(t.sugg)}</h4>` + items.map((x) => row(x, GL, '', hl(x, q))).join('');
  }
  idx = -1;
}
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = '__c' + Math.floor(Math.random() * 1e9),
      el = document.createElement('script');
    let done = false;
    const fin = (f, v) => {
      if (done) return;
      done = true;
      clearTimeout(t);
      try {
        delete window[cb];
      } catch (e) {
        window[cb] = undefined;
      }
      el.remove();
      f(v);
    };
    window[cb] = (d) => fin(res, d);
    el.onerror = () => fin(rej, 0);
    el.src = url + '&callback=' + cb;
    document.head.appendChild(el);
    const t = setTimeout(() => fin(rej, 0), 7000);
  });
}

/* Core Trace — standalone network & proxy observer with explicit green internal vs red external/proxy badges */
