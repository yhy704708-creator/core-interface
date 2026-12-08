/* Core v0.1.16 — Flagship Material You (M3 Expressive) Multi-Account Auth,
   Account Sheet, Search Settings, SafeSearch, Language & Region,
   Timeline History (8h Sync + 5-Range Delete), Favorites & Universal 3-Dot Menus */
(() => {
  'use strict';

  const ACCOUNT_URL = 'https://account.core.kz.ci/#/accounts';
  const getEngineBase = () => {
    const E = window.CORE_ENGINE;
    return (typeof E === 'string' ? E : E && E.base) || 'https://core-engine.yhy878201.workers.dev';
  };
  const TOKEN_KEY = 'core.token';
  const ACCOUNTS_KEY = 'core.accounts.v1';
  const ACTIVE_ID_KEY = 'core.activeAccountId';
  const PALETTE = ['#8e24aa', '#1a73e8', '#00897b', '#ef6c00', '#5d4037', '#d81b60', '#3949ab'];

  const isStandaloneFile = () =>
    /^(file|content|blob|about):$/i.test(location.protocol) ||
    document.documentElement.hasAttribute('data-core-standalone');

  const isLocalDevHost = () =>
    /^(127\.0\.0\.1|localhost|0\.0\.0\.0|\[::1\])$/i.test(location.hostname || '');

  const canVerifyRemoteEngine = () =>
    !isStandaloneFile() && (!isLocalDevHost() || Boolean(window.CORE_ENGINE));

  const getCLogoSrc = () => window.__CORE_C_ICON || '/assets/img/core-c.png?v=0.1.16';
  const getWordmarkSrc = () => window.__CORE_WORDMARK || '/assets/img/core-wordmark.webp?v=0.1.16';

  const esc = (s) =>
    String(s == null ? '' : s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    );

  const curLang = () =>
    window.CoreLang ? window.CoreLang.get() : (document.documentElement.lang || 'en').split('-')[0];
  const isRtl = () => ['ar', 'ur', 'fa'].includes(curLang());
  const L = (ar, en) => (isRtl() ? ar : en);

  /* --- Precision Google Material Symbols-Inspired Geometric Icons (24x24) --- */
  const IC = {
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    chevDown:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    chevEnd:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    history:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3.2 2"/></svg>',
    delTime:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h14M9 6V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2M6 6l.8 12.2A2 2 0 0 0 8.8 20h3.7"/><circle cx="17.5" cy="17.5" r="4.2"/><path d="M17.5 15.6v2l1.3.9"/></svg>',
    delHist:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14Z"/><path d="M10 11v6M14 11v6"/></svg>',
    savedCol:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v13l-2-1.2"/><path d="M5 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14l-6-3.6L5 21V7Z"/></svg>',
    bookmark:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.6L6 21V4Z"/></svg>',
    bookmarkFill:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.6L6 21V4Z"/></svg>',
    sparkleBadge:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8 20.2 11a1.5 1.5 0 0 1 0 2L12 21.2a1.5 1.5 0 0 1-2 0L1.8 13a1.5 1.5 0 0 1 0-2L10 2.8a1.5 1.5 0 0 1 2 0Z"/><path d="M11 7.8c.4 2.1 1.1 2.8 3.2 3.2-2.1.4-2.8 1.1-3.2 3.2-.4-2.1-1.1-2.8-3.2-3.2 2.1-.4 2.8-1.1 3.2-3.2Z" fill="currentColor" stroke="none"/></svg>',
    personalizeCard:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3.5L12 21l2.5-3H18a2 2 0 0 0 2-2v-5"/><path d="M18.5 2.8c.4 2 .9 2.5 2.9 2.9-2 .4-2.5.9-2.9 2.9-.4-2-.9-2.5-2.9-2.9 2-.4 2.5-.9 2.9-2.9Z" fill="currentColor" stroke="none"/></svg>',
    shield:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8 4.5 6v5.6c0 5.1 3.2 9.7 7.5 11.1 4.3-1.4 7.5-6 7.5-11.1V6L12 2.8Z"/><path d="m9.2 12.2 2 2 3.8-3.9"/></svg>',
    globe:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8a14.2 14.2 0 0 1 3.8 9.2 14.2 14.2 0 0 1-3.8 9.2 14.2 14.2 0 0 1-3.8-9.2A14.2 14.2 0 0 1 12 2.8Z"/></svg>',
    langFilter:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h7M4 12h5M4 17h6"/><circle cx="15.5" cy="13.5" r="3.8"/><path d="m18.4 16.4 2.6 2.6"/></svg>',
    globePin:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 10.5A9 9 0 1 0 11 20.9"/><path d="M3.2 12h8.5M12 3a13.8 13.8 0 0 0-3.5 9 13.8 13.8 0 0 0 2.2 7.5"/><path d="M17.5 13a3.5 3.5 0 0 0-3.5 3.5c0 2.6 3.5 5.5 3.5 5.5s3.5-2.9 3.5-5.5A3.5 3.5 0 0 0 17.5 13Z"/><circle cx="17.5" cy="16.4" r="1.1" fill="currentColor" stroke="none"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11Z"/></svg>',
    videoPlay:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 7.5A8.5 8.5 0 1 1 4 13"/><path d="M3.5 4.5v3.5H7"/><path d="m10.5 9.2 5 2.8-5 2.8V9.2Z" fill="currentColor" stroke="none"/></svg>',
    wandSparkle:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m4 20 10.5-10.5"/><path d="m13 8 3 3"/><path d="M17.5 3.5v3M16 5h3M8.5 4.5v2.2M7.4 5.6h2.2M19.2 11.5v2.2M18.1 12.6h2.2"/></svg>',
    settings:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.2"/><path d="M9.4 9.2a2.7 2.7 0 0 1 5.1 1.1c0 1.8-2.5 2.3-2.5 3.8"/><circle cx="12" cy="17.3" r=".9" fill="currentColor" stroke="none"/></svg>',
    plusCircle:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>',
    manageUsers:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8" r="3.4"/><path d="M3.2 19.5c0-3.2 2.8-5.6 6.3-5.6 1.2 0 2.3.3 3.2.8"/><circle cx="17.5" cy="16.5" r="2.3"/><path d="M17.5 13v1M17.5 19v1M14 16.5h1M20 16.5h1"/></svg>',
    userCircle:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="9.6" r="3.1"/><path d="M6.5 18.8c1.3-2.5 3.2-3.7 5.5-3.7s4.2 1.2 5.5 3.7"/></svg>',
    logout:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.2c1.8-3.5 4.3-5.2 7.5-5.2s5.7 1.7 7.5 5.2"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 14 20 4M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.5" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="18.5" r="1.75"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.6 4.6"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-15.4-6.4L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.4 6.4L21 16"/><path d="M21 21v-5h-5"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.6 4.6L19 7.5"/></svg>',
  };

  /* --- 1. Multi-Account Storage & Session State --- */
  function pickColor(seed) {
    let h = 0;
    const s = String(seed || 'core');
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return PALETTE[Math.abs(h) % PALETTE.length];
  }

  function readAccounts() {
    try {
      const raw = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter((a) => a && typeof a === 'object' && a.id);
    } catch {
      return [];
    }
  }

  function writeAccounts(list) {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list.slice(0, 12)));
    } catch {}
  }

  function getActiveAccount() {
    const list = readAccounts();
    if (!list.length) return null;
    const activeId = localStorage.getItem(ACTIVE_ID_KEY) || '';
    return list.find((a) => a.id === activeId) || list[0];
  }

  function normalizeUserPayload(u) {
    const obj = u && typeof u === 'object' ? u : {};
    const rawUser = String(
      obj.username || obj.handle || obj.login || obj.email || obj.id || '',
    ).trim();
    const cleanUsername =
      rawUser.replace(/@.*$/, '').replace(/^@+/, '') || 'user_' + Date.now().toString(36).slice(-4);
    const id = String(obj.id || obj.sub || cleanUsername).trim();
    const name = String(
      obj.name || obj.displayName || obj.fullName || cleanUsername || 'Core User',
    ).trim();
    const avatar = String(
      obj.avatar ||
        obj.picture ||
        obj.photo ||
        obj.avatarUrl ||
        obj.avatar_url ||
        obj.image ||
        obj.photoURL ||
        '',
    ).trim();
    return { id, username: cleanUsername, name, avatar };
  }

  function upsertAccount(userObj, token) {
    const norm = normalizeUserPayload(userObj);
    const list = readAccounts();
    const idx = list.findIndex(
      (a) =>
        a.id === norm.id ||
        (a.username && a.username.toLowerCase() === norm.username.toLowerCase()),
    );
    const entry = {
      id: norm.id,
      username: norm.username,
      name: norm.name,
      avatar: norm.avatar || (idx >= 0 ? list[idx].avatar : ''),
      color: idx >= 0 && list[idx].color ? list[idx].color : pickColor(norm.id || norm.username),
      token: token || (idx >= 0 ? list[idx].token : ''),
      lastActiveAt: Date.now(),
    };
    if (idx >= 0) list[idx] = Object.assign({}, list[idx], entry);
    else list.unshift(entry);
    writeAccounts(list);
    localStorage.setItem(ACTIVE_ID_KEY, entry.id);
    if (entry.token) localStorage.setItem(TOKEN_KEY, entry.token);
    emitAuthChange();
    return entry;
  }

  function switchAccount(accountId) {
    const list = readAccounts();
    const target = list.find((a) => a.id === accountId);
    if (!target) return false;
    if (!target.token) {
      // No token for this account any more: sign it back in instead of a
      // silent no-op, then it comes back with its own history.
      void startLogin();
      return false;
    }
    target.lastActiveAt = Date.now();
    writeAccounts(list);
    localStorage.setItem(ACTIVE_ID_KEY, target.id);
    if (target.token) localStorage.setItem(TOKEN_KEY, target.token);
    else localStorage.removeItem(TOKEN_KEY);
    emitAuthChange();
    showToast(L(`تم التبديل إلى حساب ${target.name}`, `Switched to ${target.name}`));
    return true;
  }

  async function removeAccount(accountId, { serverLogout = true } = {}) {
    const list = readAccounts();
    const target = list.find((a) => a.id === accountId);
    if (serverLogout && target && target.token && canVerifyRemoteEngine()) {
      fetch(getEngineBase() + '/v1/auth/logout', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + target.token },
      }).catch(() => {});
    }
    const remaining = list.filter((a) => a.id !== accountId);
    writeAccounts(remaining);
    const wasActive = (localStorage.getItem(ACTIVE_ID_KEY) || '') === accountId;
    if (remaining.length && wasActive) {
      localStorage.setItem(ACTIVE_ID_KEY, remaining[0].id);
      if (remaining[0].token) localStorage.setItem(TOKEN_KEY, remaining[0].token);
      else localStorage.removeItem(TOKEN_KEY);
    } else if (!remaining.length) {
      localStorage.removeItem(ACTIVE_ID_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
    emitAuthChange();
  }

  async function logoutAll() {
    const list = readAccounts();
    for (const a of list) {
      if (a.token && canVerifyRemoteEngine()) {
        fetch(getEngineBase() + '/v1/auth/logout', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + a.token },
        }).catch(() => {});
      }
    }
    writeAccounts([]);
    localStorage.removeItem(ACTIVE_ID_KEY);
    localStorage.removeItem(TOKEN_KEY);
    emitAuthChange();
    showToast(L('تم تسجيل الخروج من الحساب', 'Signed out'));
  }

  async function verifyAccountToken(acct) {
    if (!acct || !acct.token || !canVerifyRemoteEngine()) return;
    try {
      const res = await fetch(getEngineBase() + '/v1/me', {
        headers: { Authorization: 'Bearer ' + acct.token },
      });
      if (res.status === 401 || res.status === 403) {
        // An account is never dropped on its own. Keep it on the device and
        // mark it as needing a fresh sign in, so two accounts stay two.
        const list = readAccounts();
        const row = list.find((a) => a.id === acct.id);
        if (row) {
          row.needsAuth = true;
          row.token = '';
          writeAccounts(list);
        }
        if ((localStorage.getItem(ACTIVE_ID_KEY) || '') === acct.id) {
          localStorage.removeItem(TOKEN_KEY);
        }
        emitAuthChange();
        return;
      }
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.user) {
        upsertAccount(data.user, acct.token);
      }
    } catch {}
  }

  /* --- Avatar Renderer (Profile Image if provided, Crisp Colored Initial Fallback) --- */
  function initialOf(acct) {
    const s = String(acct?.name || acct?.username || 'C').trim();
    const ch = Array.from(s)[0] || 'C';
    return ch.toUpperCase();
  }

  function avatarHtml(acct, sizeCls = '') {
    if (!acct) return '';
    const init = esc(initialOf(acct));
    const bg = esc(acct.color || pickColor(acct.id));
    if (acct.avatar) {
      return `<span class="core-av ${sizeCls}" style="--av-bg:${bg}"><img src="${esc(acct.avatar)}" alt="${esc(acct.name)}" referrerpolicy="no-referrer" onerror="this.remove()"><b>${init}</b></span>`;
    }
    return `<span class="core-av ${sizeCls}" style="--av-bg:${bg}"><b>${init}</b></span>`;
  }

  /* --- M3 Expressive Switch Helper --- */
  function m3SwitchHtml(isOn, attrs = '') {
    return `<button type="button" role="switch" aria-checked="${Boolean(isOn)}" class="core-m3-switch ${isOn ? 'on' : ''}" ${attrs}><span class="sw-knob">${IC.check}</span></button>`;
  }

  /* --- 3. Start OAuth Login (with Top M3 Progress Bar + Smooth Transition) --- */
  let signingIn = false;
  async function startLogin({ addAccount = false } = {}) {
    if (signingIn) return;
    signingIn = true;
    closeAccountSheet();
    startAuthTransition();

    if (isStandaloneFile()) {
      await new Promise((r) => setTimeout(r, 620));
      stopAuthTransition();
      signingIn = false;
      openStandaloneLoginDialog();
      return;
    }

    try {
      const nextPath = (location.pathname || '/') + (location.search || '');
      const res = await fetch(getEngineBase() + '/v1/auth/core-account/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // A pressed button always shows Core Account: sign in or create an
        // account, then come back. Only the automatic check runs silent.
        body: JSON.stringify({ next: nextPath, prompt: '' }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.url) {
        if (addAccount) {
          // Core Account doc: /#/accounts?next=/oauth/authorize?...  -> after the
          // new account is added it returns straight to this app with a code.
          let next = data.url;
          try {
            const u = new URL(next);
            next = u.pathname + u.search;
          } catch {}
          location.href = ACCOUNT_URL + '?next=' + encodeURIComponent(next);
          return;
        }
        location.href = data.url;
        return;
      }
      stopAuthTransition();
      signingIn = false;
      showToast(
        L(
          'تعذّر بدء تسجيل الدخول حاليًا. يرجى المحاولة لاحقًا.',
          'Unable to start sign-in right now. Please try again.',
        ),
      );
    } catch {
      stopAuthTransition();
      signingIn = false;
      showToast(L('تعذّر الاتصال بخدمة الحساب.', 'Could not reach Core Account service.'));
    }
  }

  /* --- Top Sliding Progress Bar & Smooth Fade --- */
  let topBarEl = null;
  function startAuthTransition() {
    if (!topBarEl) {
      topBarEl = document.createElement('div');
      topBarEl.id = 'core-top-auth-bar';
      topBarEl.innerHTML = '<i></i>';
      document.body.appendChild(topBarEl);
    }
    topBarEl.hidden = false;
    document.body.classList.add('core-auth-loading');
  }
  function stopAuthTransition() {
    if (topBarEl) topBarEl.hidden = true;
    document.body.classList.remove('core-auth-loading');
  }

  /* --- Standalone Local File Sign-In Preview Dialog --- */
  function openStandaloneLoginDialog() {
    let dlg = document.getElementById('core-local-login-dlg');
    if (dlg) dlg.remove();
    dlg = document.createElement('dialog');
    dlg.id = 'core-local-login-dlg';
    dlg.className = 'core-m3-dialog';
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <div class="core-local-brand">
          <img src="${esc(getCLogoSrc())}" alt="Core" width="44" height="44">
          <h3>${L('تسجيل الدخول إلى Core', 'Sign in to Core')}</h3>
          <p>${L('معاينة محلية مستقلة — أضف حسابًا لتجربة التبديل بين الحسابات والسجلّ والمفضلة:', 'Standalone preview — add an account to test multi-account switching, history & favorites:')}</p>
        </div>
        <form id="core-local-login-form" class="core-local-form">
          <label>
            <span>${L('الاسم المعروض', 'Display name')}</span>
            <input type="text" name="name" required placeholder="${L('مثال: يحي أحمد', 'e.g. Yahya Ahmed')}" value="${L('محمد أحمد', 'Mohamed Ahmed')}">
          </label>
          <label>
            <span>${L('اسم المستخدم', 'Username')}</span>
            <input type="text" name="username" required dir="ltr" placeholder="username" value="mohamed_ahmed">
          </label>
          <label>
            <span>${L('رابط صورة الحساب (اختياري)', 'Avatar URL (optional)')}</span>
            <input type="url" name="avatar" dir="ltr" placeholder="https://...">
          </label>
          <div class="core-m3-dlg-actions">
            <button type="button" class="core-m3-btn ghost" data-cancel>${L('إلغاء', 'Cancel')}</button>
            <button type="submit" class="core-m3-btn primary">${L('متابعة', 'Continue')}</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('[data-cancel]').onclick = () => dlg.close();
    dlg.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const acct = upsertAccount(
        {
          name: fd.get('name'),
          username: fd.get('username'),
          avatar: fd.get('avatar'),
        },
        'local_' + Date.now().toString(36),
      );
      dlg.close();
      showToast(L(`مرحبًا ${acct.name}`, `Welcome, ${acct.name}`));
    };
    dlg.showModal();
  }

  /* --- 4. Unified Subpage Headers & Bare Circular Header Avatars --- */
  function ensureMainHeaderBrand() {
    const hdr = document.querySelector('body > header');
    if (!hdr || hdr.querySelector('.hd-brand')) return;
    const brand = document.createElement('a');
    brand.className = 'hd-brand';
    brand.href = '/';
    brand.dataset.route = '#/';
    brand.setAttribute('aria-label', 'Core');
    brand.innerHTML = `<img src="${esc(getWordmarkSrc())}" alt="Core" width="78" height="28">`;
    hdr.insertBefore(brand, hdr.firstChild);
  }

  function ensureSubpageAuthSlots() {
    ensureMainHeaderBrand();

    const aiEnd = document.querySelector('#v-ai .ai-top-end');
    if (aiEnd && !aiEnd.querySelector('.core-sub-authbtn')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'core-sub-authbtn';
      b.dataset.coreAuthSlot = 'ai';
      aiEnd.appendChild(b);
    }

    const waBar = document.querySelector('#v-weather .wa-bar');
    if (waBar && !waBar.querySelector('.core-sub-authbtn')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'core-sub-authbtn';
      b.dataset.coreAuthSlot = 'weather';
      waBar.appendChild(b);
    }

    for (const sel of [
      '#im11 .im-topbar > div:last-child',
      '#im11 .im-resultbar > div:last-child',
      '#v-visual .vis-top',
    ]) {
      document.querySelectorAll(sel).forEach((box) => {
        if (!box.querySelector('.core-sub-authbtn')) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'core-sub-authbtn';
          b.dataset.coreAuthSlot = 'media';
          box.appendChild(b);
          renderSingleAuthBtn(b, getActiveAccount());
        }
      });
    }
  }

  function renderSingleAuthBtn(btn, acct) {
    if (!btn) return;
    if (acct) {
      btn.dataset.coreAvatarActive = '1';
      btn.classList.add('is-avatar-only');
      btn.setAttribute('aria-label', `${acct.name} (${acct.username})`);
      btn.title = `${acct.name} · ${acct.username}`;
      btn.innerHTML = avatarHtml(acct, 'av-36');
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAccountSheet({ anchor: btn });
      };
    } else {
      delete btn.dataset.coreAvatarActive;
      btn.classList.remove('is-avatar-only');
      const label = L('تسجيل الدخول', 'Sign in');
      btn.setAttribute('aria-label', label);
      btn.title = label;
      if (btn.matches('header .signin')) {
        btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.2c1.8-3.5 4.5-5.2 7.5-5.2s5.7 1.7 7.5 5.2"/></svg><span data-i="signin">${esc(label)}</span>`;
      } else if (btn.id === 'sr-sign') {
        btn.innerHTML = `<span data-sicon="user">${IC.user}</span><span>${esc(label)}</span>`;
      } else {
        btn.innerHTML = `${IC.user}<span class="sub-signin-txt">${esc(label)}</span>`;
      }
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAccountSheet({ anchor: btn });
      };
    }
  }

  function syncButtons() {
    ensureSubpageAuthSlots();
    const acct = getActiveAccount();
    renderSingleAuthBtn(document.querySelector('header .signin'), acct);
    renderSingleAuthBtn(document.getElementById('sr-sign'), acct);
    document
      .querySelectorAll('.core-sub-authbtn, .core-util-auth')
      .forEach((b) => renderSingleAuthBtn(b, acct));
  }

  function emitAuthChange() {
    syncButtons();
    if (accountSheetEl && !accountSheetEl.hidden) renderAccountSheet();
    const utilHost = document.getElementById('v-account-pages');
    if (utilHost && !utilHost.hidden) renderActiveUtilityPage();
    window.dispatchEvent(
      new CustomEvent('core-account-change', { detail: { account: getActiveAccount() } }),
    );
  }

  /* --- 5. Toast Notification with Optional Undo --- */
  let toastEl = null,
    toastTimer = 0;
  function showToast(message, { actionLabel = '', onAction = null, ms = 4200 } = {}) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'core-m3-toast';
      toastEl.className = 'core-m3-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.hidden = true;
      document.body.appendChild(toastEl);
    }
    clearTimeout(toastTimer);
    toastEl.dir = isRtl() ? 'rtl' : 'ltr';
    toastEl.innerHTML =
      `<span class="core-toast-msg">${esc(message)}</span>` +
      (actionLabel
        ? `<button type="button" class="core-toast-act">${esc(actionLabel)}</button>`
        : '');
    if (actionLabel && typeof onAction === 'function') {
      toastEl.querySelector('.core-toast-act').onclick = () => {
        clearTimeout(toastTimer);
        toastEl.hidden = true;
        onAction();
      };
    }
    toastEl.hidden = false;
    toastTimer = setTimeout(() => {
      if (toastEl) toastEl.hidden = true;
    }, ms);
  }

  /* --- 6. Flagship Google Material You Account Sheet (Popover on Desktop, Sheet on Mobile) --- */
  let accountSheetEl = null;
  let switcherExpanded = false;
  let switcherTouched = false;
  let manageMode = false;
  let sheetOpenedFromRoute = false;

  function ensureAccountSheet() {
    if (accountSheetEl) return accountSheetEl;
    accountSheetEl = document.createElement('div');
    accountSheetEl.id = 'core-account-sheet';
    accountSheetEl.className = 'core-sheet-backdrop';
    accountSheetEl.hidden = true;
    accountSheetEl.addEventListener('click', (e) => {
      if (e.target === accountSheetEl) closeAccountSheet();
    });
    document.body.appendChild(accountSheetEl);
    return accountSheetEl;
  }

  function safeModeLabel(mode) {
    const m = mode || window.CoreSafeSearch?.getMode?.() || 'filter';
    if (m === 'blur') return L('تمويه', 'Blur');
    if (m === 'off') return L('غير مفعَّل', 'Off');
    return L('فلترة', 'Filter');
  }

  function curLangName() {
    const c = curLang();
    const list = window.CoreLang?.list?.() || [];
    return list.find((x) => x.c === c)?.n || c.toUpperCase();
  }

  function openAccountSheet({ fromRoute = false, anchor = null } = {}) {
    sheetOpenedFromRoute = fromRoute;
    manageMode = false;
    ensureAccountSheet();
    let side = isRtl() ? 'left' : 'right';
    accountSheetEl.style.removeProperty('--pop-left');
    if (anchor && anchor.getBoundingClientRect && window.innerWidth > 640) {
      const r = anchor.getBoundingClientRect();
      if (r.width > 0) {
        side = r.left + r.width / 2 < window.innerWidth / 2 ? 'left' : 'right';
        const popW = Math.min(window.innerWidth - 32, 408);
        const rawLeft = side === 'left' ? r.left : r.right - popW;
        const clampedLeft = Math.round(
          Math.max(16, Math.min(window.innerWidth - popW - 16, rawLeft)),
        );
        accountSheetEl.style.setProperty('--pop-left', clampedLeft + 'px');
      }
    }
    accountSheetEl.dataset.side = side;
    renderAccountSheet();
    accountSheetEl.hidden = false;
    document.body.classList.add('core-sheet-open');
  }

  function closeAccountSheet() {
    if (!accountSheetEl || accountSheetEl.hidden) return;
    accountSheetEl.hidden = true;
    document.body.classList.remove('core-sheet-open');
    if (sheetOpenedFromRoute && window.CoreRoute && /^#\/account\b/.test(window.CoreRoute.hash)) {
      sheetOpenedFromRoute = false;
      window.CoreRoute.hash = '#/';
    }
  }

  function navFromSheet(routeHash) {
    sheetOpenedFromRoute = false;
    if (accountSheetEl) {
      accountSheetEl.hidden = true;
      document.body.classList.remove('core-sheet-open');
    }
    if (window.CoreRoute) window.CoreRoute.hash = routeHash;
    else location.hash = routeHash;
  }

  function renderAccountSheet() {
    if (!accountSheetEl) return;
    const active = getActiveAccount();
    const all = readAccounts();
    const others = active ? all.filter((a) => a.id !== active.id) : [];
    // More than one account on the device: show them all without a press.
    if (!switcherTouched && others.length) switcherExpanded = true;
    const histSaving = window.CoreSearchHistory?.isSavingEnabled?.() !== false;
    const favCount = window.CoreFavorites?.list?.()?.length || 0;
    const safeMode = window.CoreSafeSearch?.getMode?.() || 'filter';

    const dirAttr = isRtl() ? 'rtl' : 'ltr';
    accountSheetEl.dir = dirAttr;
    accountSheetEl.innerHTML = `
      <section class="core-acct-sheet" dir="${dirAttr}" role="dialog" aria-modal="true" aria-label="${esc(L('حساب Core', 'Core Account'))}">
        <header class="core-acct-topbar">
          <button type="button" class="core-icon-close" data-close-sheet aria-label="${esc(L('إغلاق', 'Close'))}">${IC.close}</button>
          <a class="core-acct-wordmark" href="/" data-sheet-home aria-label="Core">
            <img src="${esc(getWordmarkSrc())}" alt="Core" width="76" height="26">
          </a>
          <span class="core-topbar-spacer"></span>
        </header>

        <div class="core-acct-scroll">
          ${
            active
              ? `
            <div class="core-m3-group core-acct-switcher ${switcherExpanded ? 'is-open' : ''}">
              <button type="button" class="core-acct-primary" data-toggle-switcher aria-expanded="${switcherExpanded}">
                ${avatarHtml(active, 'av-54')}
                <div class="core-acct-id">
                  <strong>${esc(active.name)}</strong>
                  <small dir="ltr">${esc(active.username)}</small>
                </div>
                <span class="core-chev-pill ${switcherExpanded ? 'rot' : ''}">${IC.chevDown}</span>
              </button>

              ${
                switcherExpanded
                  ? `
                <div class="core-switcher-body">
                  ${others
                    .map(
                      (acc) => `
                    <div class="core-other-acct-wrap">
                      <button type="button" class="core-other-acct" data-switch-id="${esc(acc.id)}">
                        ${avatarHtml(acc, 'av-36')}
                        <div class="core-acct-id">
                          <strong>${esc(acc.name)}</strong>
                          <small dir="ltr">${esc(acc.username)}</small>
                        </div>
                      </button>
                      ${manageMode ? `<button type="button" class="core-rm-acct" data-remove-id="${esc(acc.id)}" title="${esc(L('إزالة من هذا الجهاز', 'Remove from device'))}">${IC.close}</button>` : ''}
                    </div>
                  `,
                    )
                    .join('')}

                  <button type="button" class="core-switcher-action" data-add-account>
                    <span class="core-act-circle">${IC.plusCircle}</span>
                    <span>${esc(L('إضافة حساب آخر', 'Add another account'))}</span>
                  </button>

                  <button type="button" class="core-switcher-action" data-manage-device>
                    <span class="core-row-ic">${IC.manageUsers}</span>
                    <span>${esc(manageMode ? L('تم الانتهاء من الإدارة', 'Done managing') : L('إدارة الحسابات على هذا الجهاز', 'Manage accounts on this device'))}</span>
                  </button>
                </div>
              `
                  : ''
              }
            </div>

            <a class="core-manage-pill" href="${ACCOUNT_URL}" target="_blank" rel="noopener noreferrer">
              <img class="core-c-mark" src="${esc(getCLogoSrc())}" alt="" width="22" height="22">
              <span>${isRtl() ? 'إدارة حسابك على <bdi>Core</bdi>' : 'Manage your Core Account'}</span>
            </a>
          `
              : `
            <div class="core-m3-group core-guest-card">
              <div class="core-guest-head">
                <img class="core-c-mark lg" src="${esc(getCLogoSrc())}" alt="Core" width="44" height="44">
                <div>
                  <strong>${esc(L('سجّل الدخول إلى حسابك على Core', 'Sign in to your Core Account'))}</strong>
                  <small>${esc(L('للتبديل بين حساباتك ومزامنة سجلّ البحث وتفضيلاتك عبر Core.', 'Switch between accounts and sync your search history & preferences across Core.'))}</small>
                </div>
              </div>
              <button type="button" class="core-signin-cta" data-signin-primary>
                <span>${esc(L('تسجيل الدخول', 'Sign in'))}</span>
              </button>
            </div>
          `
          }

          <div class="core-m3-group">
            <button type="button" class="core-m3-row" data-nav="#/history">
              <span class="core-row-ic">${IC.history}</span>
              <span class="core-row-lbl">${esc(L('سجلّ البحث', 'Search history'))}</span>
              <span class="core-row-val">${esc(histSaving ? L('يتم حفظ السجلّ', 'Saving') : L('متوقّف', 'Paused'))}</span>
            </button>
          </div>

          <div class="core-m3-group">
            <button type="button" class="core-m3-row" data-nav="#/apps">
              <span class="core-row-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg></span>
              <span class="core-row-lbl">${esc(L('التطبيقات', 'Apps'))}</span>
              <span class="core-row-val chev">${IC.chevEnd}</span>
            </button>
            <button type="button" class="core-m3-row" data-nav="#/about">
              <span class="core-row-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.2"/><path d="M12 11v5M12 8h.01"/></svg></span>
              <span class="core-row-lbl">${esc(L('عن Core', 'About Core'))}</span>
              <span class="core-row-val chev">${IC.chevEnd}</span>
            </button>
          </div>

          <div class="core-m3-group">
            <button type="button" class="core-m3-row" data-nav="#/updates">
              <span class="core-row-ic">${IC.sync}</span>
              <span class="core-row-lbl">${esc(L('التحديثات', 'Updates'))}</span>
              <span class="core-row-val chev">${IC.chevEnd}</span>
            </button>
            <button type="button" class="core-m3-row" data-nav="#/developers">
              <span class="core-row-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="2.4"/><path d="m8.5 10 2.8 2.2L8.5 14.4M13 14.5h3"/></svg></span>
              <span class="core-row-lbl">${esc(L('المطورون', 'Developers'))}</span>
              <span class="core-row-val chev">${IC.chevEnd}</span>
            </button>
            <button type="button" class="core-m3-row" data-nav="#/libraries">
              <span class="core-row-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5l-3 14"/></svg></span>
              <span class="core-row-lbl">${esc(L('دمج المكتبات', 'Library integration'))}</span>
              <span class="core-row-val chev">${IC.chevEnd}</span>
            </button>
          </div>

          <div class="core-m3-split">
            <button type="button" class="core-m3-pill" data-nav="#/preferences">
              <span class="core-row-ic">${IC.globe}</span>
              <span>${esc(L('اللغة', 'Language'))}</span>
            </button>
            <button type="button" class="core-m3-pill" data-open-help>
              <span class="core-row-ic">${IC.help}</span>
              <span>${esc(L('مساعدة', 'Help'))}</span>
            </button>
          </div>

          ${
            active
              ? `
            <div class="core-signout-row">
              <button type="button" class="core-signout-pill" data-logout-all>
                <span class="core-row-ic">${IC.logout}</span>
                <span>${esc(L('تسجيل الخروج', 'Sign out'))}</span>
              </button>
            </div>
          `
              : ''
          }

          <footer class="core-acct-legal">
            <a href="/privacy/" data-nav="#/privacy">${esc(L('سياسة الخصوصية', 'Privacy Policy'))}</a>
            <span aria-hidden="true">•</span>
            <a href="/terms/" data-nav="#/terms">${esc(L('بنود الخدمة', 'Terms of Service'))}</a>
          </footer>
        </div>
      </section>
    `;

    accountSheetEl.querySelector('[data-close-sheet]').onclick = closeAccountSheet;
    accountSheetEl.querySelector('[data-sheet-home]').onclick = (e) => {
      e.preventDefault();
      navFromSheet('#/');
    };
    const tog = accountSheetEl.querySelector('[data-toggle-switcher]');
    if (tog)
      tog.onclick = () => {
        switcherTouched = true;
        switcherExpanded = !switcherExpanded;
        renderAccountSheet();
      };

    const signBtn = accountSheetEl.querySelector('[data-signin-primary]');
    if (signBtn) signBtn.onclick = () => startLogin({ addAccount: false });

    const addBtn = accountSheetEl.querySelector('[data-add-account]');
    if (addBtn) addBtn.onclick = () => startLogin({ addAccount: true });

    const mngBtn = accountSheetEl.querySelector('[data-manage-device]');
    if (mngBtn)
      mngBtn.onclick = () => {
        closeAccountSheet();
        location.href = ACCOUNT_URL;
      };

    accountSheetEl.querySelectorAll('[data-switch-id]').forEach((b) => {
      b.onclick = () => {
        switchAccount(b.dataset.switchId);
        switcherExpanded = false;
        closeAccountSheet();
      };
    });
    accountSheetEl.querySelectorAll('[data-remove-id]').forEach((b) => {
      b.onclick = async (e) => {
        e.stopPropagation();
        await removeAccount(b.dataset.removeId);
        showToast(L('تمت إزالة الحساب من هذا الجهاز', 'Account removed from device'));
      };
    });
    accountSheetEl.querySelectorAll('[data-nav]').forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        navFromSheet(el.dataset.nav);
      };
    });
    const delBtn = accountSheetEl.querySelector('[data-open-delete-history]');
    if (delBtn) delBtn.onclick = () => openDeleteHistoryDialog();

    const helpBtn = accountSheetEl.querySelector('[data-open-help]');
    if (helpBtn) helpBtn.onclick = () => openHelpDialog();

    const outBtn = accountSheetEl.querySelector('[data-logout-all]');
    if (outBtn)
      outBtn.onclick = async () => {
        await logoutAll();
        closeAccountSheet();
      };
  }

  /* --- 7. Delete Search History Dialog (Exact 5 Time Ranges + Undo) --- */
  function openDeleteHistoryDialog({ onDeleted = null } = {}) {
    let dlg = document.getElementById('core-del-hist-dlg');
    if (dlg) dlg.remove();
    dlg = document.createElement('dialog');
    dlg.id = 'core-del-hist-dlg';
    dlg.className = 'core-m3-dialog';
    dlg.dir = isRtl() ? 'rtl' : 'ltr';

    const ranges = [
      { key: '30m', ar: 'حذف آخر 30 دقيقة', en: 'Delete last 30 minutes' },
      { key: '1h', ar: 'حذف آخر ساعة', en: 'Delete last hour' },
      { key: '3h', ar: 'حذف آخر 3 ساعات', en: 'Delete last 3 hours' },
      { key: '24h', ar: 'حذف آخر يوم', en: 'Delete last 24 hours' },
      { key: 'all', ar: 'حذف البحث كامل', en: 'Delete all search history', danger: true },
    ];

    const countFor = (k) =>
      window.CoreSearchHistory?.countByRange ? window.CoreSearchHistory.countByRange(k) : 0;

    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <div class="core-m3-dlg-head">
          <h3>${esc(L('حذف سجلّ البحث', 'Delete search history'))}</h3>
          <button type="button" class="core-icon-close sm" data-close aria-label="${esc(L('إغلاق', 'Close'))}">${IC.close}</button>
        </div>
        <p class="core-m3-dlg-sub">${esc(L('اختر النطاق الزمني الذي تريد حذف عمليات البحث المسجّلة خلاله من حسابك الحالي:', 'Choose the time range to remove from your active account’s search history:'))}</p>
        <div class="core-del-range-list">
          ${ranges
            .map((r) => {
              const c = countFor(r.key);
              return `
              <button type="button" class="core-del-range-item ${r.danger ? 'danger' : ''}" data-range="${r.key}">
                <span class="core-del-ic">${r.danger ? IC.delHist : IC.delTime}</span>
                <span class="core-del-lbl">${esc(L(r.ar, r.en))}</span>
                <span class="core-del-cnt">${c}</span>
              </button>`;
            })
            .join('')}
        </div>
      </div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-range]').forEach((btn) => {
      btn.onclick = () => {
        const rk = btn.dataset.range;
        const res = window.CoreSearchHistory?.deleteByRange
          ? window.CoreSearchHistory.deleteByRange(rk)
          : { removed: 0, restore: null };
        dlg.close();
        if (typeof onDeleted === 'function') onDeleted();
        if (accountSheetEl && !accountSheetEl.hidden) renderAccountSheet();
        const labelObj = ranges.find((x) => x.key === rk);
        showToast(
          L(`تم تنفيذ: ${labelObj.ar}`, `${labelObj.en} completed`),
          res.restore
            ? {
                actionLabel: L('تراجع', 'Undo'),
                onAction: () => {
                  res.restore();
                  if (typeof onDeleted === 'function') onDeleted();
                  showToast(L('تمت استعادة سجلّ البحث', 'Search history restored'));
                },
              }
            : {},
        );
      };
    });
    dlg.showModal();
  }

  /* --- 8. Help & Support Dialog --- */
  function openHelpDialog() {
    let dlg = document.getElementById('core-help-dlg');
    if (dlg) dlg.remove();
    dlg = document.createElement('dialog');
    dlg.id = 'core-help-dlg';
    dlg.className = 'core-m3-dialog';
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <div class="core-m3-dlg-head">
          <h3>${esc(L('مركز مساعدة Core', 'Core Help Center'))}</h3>
          <button type="button" class="core-icon-close sm" data-close aria-label="${esc(L('إغلاق', 'Close'))}">${IC.close}</button>
        </div>
        <div class="core-help-list">
          <a class="core-help-item" href="/learn/" data-hnav="#/learn">
            <strong>${esc(L('كيف يعمل Core وتطبيقاته', 'How Core & its apps work'))}</strong>
            <small>${esc(L('تعرّف على منظومة Core وتطبيقاتها وخدماتها المتكاملة.', 'Explore the Core ecosystem, apps, and services.'))}</small>
          </a>
          <a class="core-help-item" href="/apps/" data-hnav="#/apps">
            <strong>${esc(L('استكشاف تطبيقات Core', 'Explore Core Apps'))}</strong>
            <small>${esc(L('كل تطبيقات Core وروابط الوصول المباشر إليها في مكان واحد.', 'Every Core app and direct access link in one place.'))}</small>
          </a>
          <a class="core-help-item" href="/privacy/" data-hnav="#/privacy">
            <strong>${esc(L('الخصوصية وحماية البيانات', 'Privacy & Data Protection'))}</strong>
            <small>${esc(L('كيف يُحفظ سجلّك محليًا لكل حساب مع خيارات الحذف الفوري.', 'How per-account history is stored and deleted anytime.'))}</small>
          </a>
          <a class="core-help-item" href="mailto:help-desk\u0040coree.uu.me">
            <strong>${esc(L('التواصل مع فريق الدعم', 'Contact Core Support'))}</strong>
            <small dir="ltr">help-desk\u0040coree.uu.me</small>
          </a>
        </div>
      </div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-hnav]').forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        dlg.close();
        navFromSheet(a.dataset.hnav);
      };
    });
    dlg.showModal();
  }

  /* --- 9. Flagship Google Material You Utility Pages (#v-account-pages) --- */
  let settingsTab = 'privacy';
  let historyFilterSec = 'all';
  let historySearchQ = '';
  let favFilterKind = 'all';
  let favSearchQ = '';

  function ensureUtilHost() {
    let host = document.getElementById('v-account-pages');
    if (!host) {
      host = document.createElement('main');
      host.id = 'v-account-pages';
      host.className = 'core-util-main';
      host.hidden = true;
      document.body.appendChild(host);
    }
    return host;
  }

  /* Two-tier Sticky Frosted Header + Clean Editorial Subpage Hero */
  function utilTopbarHtml(barSubtitle = '') {
    return `
      <header class="core-util-topbar">
        <div class="core-util-shell">
          <div class="core-util-topbar-start">
            <a class="core-util-logo" href="/" data-route="#/" aria-label="Core">
              <img src="${esc(getWordmarkSrc())}" alt="Core" width="76" height="26">
            </a>
            ${barSubtitle ? `<span class="core-util-brandsub">${esc(barSubtitle)}</span>` : ''}
          </div>
          <div class="core-util-topbar-end">
            <button type="button" class="core-util-auth" data-core-auth-slot="util"></button>
          </div>
        </div>
      </header>
    `;
  }

  function utilSubHeroHtml(pageTitle, backTo = '#/settings') {
    return `
      <div class="core-util-subhero">
        <a class="core-util-back" href="${esc(backTo)}" data-route="${esc(backTo)}" aria-label="${esc(L('رجوع', 'Back'))}">${IC.back}</a>
        <h1>${esc(pageTitle)}</h1>
      </div>
    `;
  }

  function utilFooterHtml() {
    return `
      <footer class="core-util-footer">
        <div class="core-util-footlinks">
          <a href="mailto:hello\u0040coree.uu.me">${esc(L('الملاحظات', 'Feedback'))}</a>
          <button type="button" data-util-help>${esc(L('مساعدة', 'Help'))}</button>
          <a href="/privacy/" data-route="#/privacy">${esc(L('الخصوصية', 'Privacy'))}</a>
          <a href="/terms/" data-route="#/terms">${esc(L('البنود', 'Terms'))}</a>
        </div>
      </footer>
    `;
  }

  /* --- Search Settings (#/settings — Privacy & safety | Other settings) --- */
  function renderSettingsView(host, params) {
    const sub = params.get('sub') || '';
    const tabParam = params.get('tab');
    if (tabParam === 'other' || tabParam === 'privacy') settingsTab = tabParam;

    if (sub === 'personalize') {
      renderPersonalizePage(host);
      return;
    }

    const histSaving = window.CoreSearchHistory?.isSavingEnabled?.() !== false;
    const persOn = window.CoreUserPrefs?.get?.('personalizeSearch') !== false;
    const safeMode = window.CoreSafeSearch?.getMode?.() || 'filter';
    const themeMode = window.CoreUserPrefs?.get?.('themeMode') || 'light';
    const vidMode = window.CoreUserPrefs?.get?.('videoAutoplay') || 'on';
    const trendOn = window.CoreUserPrefs?.get?.('trendingAutocomplete') !== false;

    const themeLabel =
      themeMode === 'system'
        ? L('المظهر التلقائي للجهاز', 'Device default')
        : themeMode === 'dark'
          ? L('مفعَّل', 'On')
          : L('متوقّف', 'Off');

    const vidLabel =
      vidMode === 'off'
        ? L('متوقّف', 'Off')
        : vidMode === 'wifi'
          ? L('على شبكة Wi‑Fi فقط', 'Only on Wi‑Fi')
          : L('مفعَّل', 'On');

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('إعدادات البحث', 'Search settings'))}
      <div class="core-settings-tabbar">
        <nav class="core-settings-tabs" aria-label="${esc(L('أقسام الإعدادات', 'Settings sections'))}">
          <button type="button" class="core-stab ${settingsTab === 'privacy' ? 'active' : ''}" data-stab="privacy">
            <span>${esc(L('الخصوصية والأمان', 'Privacy & safety'))}</span>
          </button>
          <button type="button" class="core-stab ${settingsTab === 'other' ? 'active' : ''}" data-stab="other">
            <span>${esc(L('إعدادات أخرى', 'Other settings'))}</span>
          </button>
        </nav>
      </div>

      <div class="core-util-container">
        ${
          settingsTab === 'privacy'
            ? `
          <section class="core-set-sec">
            <h2>${esc(L('النشاط', 'Activity'))}</h2>
            <p class="core-sec-desc">${esc(L('عند حفظ السجلّ في حسابك، يمكن لـ Core مزامنته وتخصيص تجربتك عبر أجهزتك.', 'When history is saved to your account, Core keeps your searches accessible and synced.'))}</p>
            <div class="core-set-stack">
              <a class="core-set-row" href="/history/" data-route="#/history">
                <span class="core-set-ic">${IC.history}</span>
                <span class="core-set-lbl">${esc(L('سجلّ البحث', 'Search history'))}</span>
                <span class="core-set-status">${esc(histSaving ? L('جارٍ الحفظ', 'Saving') : L('متوقّف', 'Paused'))}</span>
              </a>
            </div>
          </section>

          <section class="core-set-sec">
            <h2>${esc(L('المحتوى', 'Content'))}</h2>
            <p class="core-sec-desc">${esc(L('يمكنك إدارة أنواع نتائج البحث التي تظهر لك من خلال ضبط الإعدادات المفضّلة للنتائج المخصّصة والمحتوى الفاضح.', 'Manage the types of search results shown to you by adjusting personalized results and SafeSearch.'))}</p>
            <div class="core-set-stack">
              <a class="core-set-row" href="/settings/?sub=personalize" data-route="#/settings?sub=personalize">
                <span class="core-set-ic">${IC.personalizeCard}</span>
                <span class="core-set-lbl">${esc(L('تخصيص البحث', 'Search personalization'))}</span>
                <span class="core-set-status">${esc(persOn ? L('مفعَّل', 'On') : L('غير مفعَّل', 'Off'))}</span>
              </a>
              <a class="core-set-row" href="/safesearch/" data-route="#/safesearch">
                <span class="core-set-ic">${IC.shield}</span>
                <span class="core-set-lbl">${esc(L('البحث الآمن', 'SafeSearch'))}</span>
                <span class="core-set-status">${esc(safeModeLabel(safeMode))}</span>
              </a>
            </div>
          </section>

          <section class="core-set-sec">
            <h2>${esc(L('خيارات إضافية', 'More options'))}</h2>
            <div class="core-bento-grid">
              <a class="core-bento-card" href="${ACCOUNT_URL}" target="_blank" rel="noopener noreferrer">
                <span class="core-bento-ic">${IC.userCircle}</span>
                <strong>${esc(L('إعدادات حساب Core', 'Core Account settings'))}</strong>
              </a>
              <a class="core-bento-card" href="/favorites/" data-route="#/favorites">
                <span class="core-bento-ic">${IC.savedCol}</span>
                <strong>${esc(L('العناصر المفضلة المحفوظة', 'Saved Favorites'))}</strong>
              </a>
            </div>
          </section>
        `
            : `
          <section class="core-set-sec">
            <h2>${esc(L('اللغة', 'Language'))}</h2>
            <p class="core-sec-desc">${esc(L('يمكنك إدارة اللغة التي يتم بها عرض بحث Core، كما يمكنك تحديد المنطقة المفضّلة للنتائج التي تُعرض لك.', 'Manage the display language used across Core and choose your preferred region for search results.'))}</p>
            <div class="core-set-stack">
              <a class="core-set-row" href="/preferences/" data-route="#/preferences">
                <span class="core-set-ic">${IC.globe}</span>
                <span class="core-set-lbl">${esc(L('اللغة والمنطقة', 'Language & region'))}</span>
                <span class="core-chev-circle">${IC.chevEnd}</span>
              </a>
            </div>
          </section>

          <section class="core-set-sec">
            <h2>${esc(L('المظهر وتجربة البحث', 'Appearance & search experience'))}</h2>
            <p class="core-sec-desc">${esc(L('تخصيص مظهر بحث Core وتفضيلات المعاينة والإكمال التلقائي', 'Customize Core’s visual theme, video previews, and trending suggestions'))}</p>
            <div class="core-set-stack">
              <button type="button" class="core-set-row" data-open-theme-dlg>
                <span class="core-set-ic">${IC.moon}</span>
                <span class="core-set-lbl">${esc(L('المظهر الداكن', 'Dark theme'))}</span>
                <span class="core-set-status">${esc(themeLabel)}</span>
              </button>

              <button type="button" class="core-set-row" data-open-video-dlg>
                <span class="core-set-ic">${IC.videoPlay}</span>
                <span class="core-set-lbl">${esc(L('تشغيل معاينات الفيديوهات تلقائيًا', 'Autoplay video previews'))}</span>
                <span class="core-set-status">${esc(vidLabel)}</span>
              </button>

              <div class="core-set-row switch-row">
                <span class="core-set-ic">${IC.wandSparkle}</span>
                <span class="core-set-lbl">${esc(L('الإكمال التلقائي باستخدام طلبات البحث الرائجة', 'Autocomplete with trending searches'))}</span>
                ${m3SwitchHtml(trendOn, 'data-toggle-trend')}
              </div>
            </div>
          </section>
        `
        }
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    host.querySelectorAll('[data-stab]').forEach((b) => {
      b.onclick = () => {
        settingsTab = b.dataset.stab;
        renderSettingsView(host, new URLSearchParams('tab=' + settingsTab));
      };
    });
    const trendBtn = host.querySelector('[data-toggle-trend]');
    if (trendBtn) {
      trendBtn.onclick = () => {
        const next = !(window.CoreUserPrefs.get('trendingAutocomplete') !== false);
        window.CoreUserPrefs.set('trendingAutocomplete', next);
        renderSettingsView(host, params);
      };
    }
    const themeBtn = host.querySelector('[data-open-theme-dlg]');
    if (themeBtn)
      themeBtn.onclick = () =>
        openRadioChoiceDialog({
          title: L('المظهر الداكن', 'Dark theme'),
          current: themeMode,
          options: [
            { v: 'system', ar: 'المظهر التلقائي للجهاز', en: 'Device default' },
            { v: 'dark', ar: 'مفعَّل', en: 'On' },
            { v: 'light', ar: 'متوقّف', en: 'Off' },
          ],
          onSelect: (val) => {
            window.CoreUserPrefs.set('themeMode', val);
            renderSettingsView(host, params);
          },
        });
    const vidBtn = host.querySelector('[data-open-video-dlg]');
    if (vidBtn)
      vidBtn.onclick = () =>
        openRadioChoiceDialog({
          title: L('تشغيل معاينات الفيديوهات تلقائيًا', 'Autoplay video previews'),
          current: vidMode,
          options: [
            { v: 'on', ar: 'مفعَّل', en: 'On' },
            { v: 'wifi', ar: 'على شبكة Wi‑Fi فقط', en: 'Only on Wi‑Fi' },
            { v: 'off', ar: 'متوقّف', en: 'Off' },
          ],
          onSelect: (val) => {
            window.CoreUserPrefs.set('videoAutoplay', val);
            renderSettingsView(host, params);
          },
        });
    bindUtilHelp(host);
  }

  function openRadioChoiceDialog({ title, current, options, onSelect }) {
    let dlg = document.getElementById('core-radio-choice-dlg');
    if (dlg) dlg.remove();
    dlg = document.createElement('dialog');
    dlg.id = 'core-radio-choice-dlg';
    dlg.className = 'core-m3-dialog';
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <div class="core-m3-dlg-head">
          <h3>${esc(title)}</h3>
          <button type="button" class="core-icon-close sm" data-close aria-label="${esc(L('إغلاق', 'Close'))}">${IC.close}</button>
        </div>
        <div class="core-radio-dlg-list">
          ${options
            .map(
              (o) => `
            <button type="button" class="core-radio-dlg-item ${o.v === current ? 'sel' : ''}" data-val="${esc(o.v)}">
              <span class="radio-dot"><i></i></span>
              <span>${esc(L(o.ar, o.en))}</span>
            </button>
          `,
            )
            .join('')}
        </div>
      </div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-val]').forEach((b) => {
      b.onclick = () => {
        dlg.close();
        onSelect(b.dataset.val);
      };
    });
    dlg.showModal();
  }

  /* --- Personalization Subpage (#/settings?sub=personalize) --- */
  function renderPersonalizePage(host) {
    const persOn = window.CoreUserPrefs?.get?.('personalizeSearch') !== false;
    const histSaving = window.CoreSearchHistory?.isSavingEnabled?.() !== false;
    const dockSmart = window.CoreUserPrefs?.get?.('smartDockOrder') !== false;

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('إعدادات البحث', 'Search settings'))}
      <div class="core-util-container">
        ${utilSubHeroHtml(L('تخصيص البحث', 'Search personalization'), '#/settings')}
        <p class="core-util-lead">${esc(L('يتيح تخصيص البحث عرض اقتراحات وعمليات بحث حديثة ونتائج إقليمية أدق بناءً على تفضيلاتك على Core.', 'Search personalization tailors autocomplete, recent searches, and regional context across Core.'))}</p>

        <div class="core-set-stack">
          <div class="core-set-row switch-row">
            <span class="core-set-ic">${IC.personalizeCard}</span>
            <div class="core-set-lbl-wrap">
              <strong>${esc(L('تخصيص البحث والاقتراحات', 'Personalize search & suggestions'))}</strong>
              <small>${esc(L('استخدام عمليات البحث الأخيرة والمنطقة لتحسين الاقتراحات', 'Use recent searches and region to improve relevant suggestions'))}</small>
            </div>
            ${m3SwitchHtml(persOn, 'data-sw="pers"')}
          </div>

          <div class="core-set-row switch-row">
            <span class="core-set-ic">${IC.history}</span>
            <div class="core-set-lbl-wrap">
              <strong>${esc(L('حفظ سجلّ البحث في الحساب', 'Save search history'))}</strong>
              <small>${esc(L('مزامنة تلقائية مجدولة كل 8 ساعات لكل حساب', 'Automatic 8-hour background sync per account'))}</small>
            </div>
            ${m3SwitchHtml(histSaving, 'data-sw="hist"')}
          </div>

          <div class="core-set-row switch-row">
            <span class="core-set-ic">${IC.sparkleBadge}</span>
            <div class="core-set-lbl-wrap">
              <strong>${esc(L('ترتيب شريط التطبيقات حسب الاستخدام', 'Smart app dock ordering'))}</strong>
              <small>${esc(L('إبراز تطبيقات Core الأكثر استخدامًا في الصفحة الرئيسية', 'Surface your most-used Core apps first on Home'))}</small>
            </div>
            ${m3SwitchHtml(dockSmart, 'data-sw="dock"')}
          </div>

          <button type="button" class="core-set-row" data-open-blocked>
            <span class="core-set-ic">${IC.shield}</span>
            <span class="core-set-lbl">${esc(L('إدارة المواقع المستبعدة والنتائج المخفية', 'Manage blocked sites & hidden results'))}</span>
            <span class="core-chev-circle">${IC.chevEnd}</span>
          </button>
        </div>
      </div>
      ${utilFooterHtml()}
    `;
    syncButtons();
    host.querySelectorAll('[data-sw]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.sw;
        if (k === 'pers') window.CoreUserPrefs.set('personalizeSearch', !persOn);
        else if (k === 'hist') window.CoreSearchHistory.setSavingEnabled(!histSaving);
        else if (k === 'dock') window.CoreUserPrefs.set('smartDockOrder', !dockSmart);
        renderPersonalizePage(host);
      };
    });
    const blk = host.querySelector('[data-open-blocked]');
    if (blk) blk.onclick = () => document.getElementById('cx-manage')?.click();
    bindUtilHelp(host);
  }

  /* --- SafeSearch Page (#/safesearch — Exact M3 2px-Gap 3-Card Stack) --- */
  function renderSafeSearchView(host) {
    const cur = window.CoreSafeSearch?.getMode?.() || 'filter';
    const options = [
      {
        id: 'filter',
        arTitle: 'فلترة',
        enTitle: 'Filter',
        arDesc:
          'يساهم هذا الخيار في فلترة الصور والنصوص والروابط الفاضحة وحجب نوافذ البحث عند البحث عن محتوى للبالغين.',
        enDesc:
          'Helps filter out explicit images, text, links, and hides search windows on adult queries.',
      },
      {
        id: 'blur',
        arTitle: 'تمويه',
        enTitle: 'Blur',
        arDesc:
          'يساعد هذا الخيار في تمويه الصور والفيديوهات الفاضحة، ولكن قد يتم عرض النصوص والروابط العادية.',
        enDesc:
          'Helps blur sensitive images and video previews while still showing standard text and web links.',
      },
      {
        id: 'off',
        arTitle: 'إيقاف',
        enTitle: 'Off',
        arDesc: 'يعرض هذا الخيار جميع النتائج ذات الصلة بالبحث، حتى إذا تضمّنت محتوًى فاضحًا.',
        enDesc:
          'Shows all relevant results for your search, even if they contain explicit content.',
      },
    ];

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml('')}
      <div class="core-util-container">
        ${utilSubHeroHtml(L('البحث الآمن', 'SafeSearch'), '#/settings')}
        <p class="core-util-lead">${esc(L('تُساعدك ميزة «البحث الآمن» في إدارة المحتوى الفاضح ضمن نتائج البحث على Core، مثل النشاط الجنسي والمشاهد الحساسة. ينطبق هذا الإعداد على هذا المتصفح وعلى أي عمليات بحث تُجريها.', 'SafeSearch helps manage explicit content in your Core search results. This setting applies across Web, Images, and Videos on this browser.'))}</p>

        <div class="core-safe-stack" role="radiogroup" aria-label="${esc(L('إعداد البحث الآمن', 'SafeSearch mode'))}">
          ${options
            .map(
              (o) => `
            <button type="button" role="radio" aria-checked="${cur === o.id}" class="core-safe-opt ${cur === o.id ? 'selected' : ''}" data-safemode="${o.id}">
              <div class="core-safe-opt-txt">
                <strong>${esc(L(o.arTitle, o.enTitle))}</strong>
                <p>${esc(L(o.arDesc, o.enDesc))}</p>
              </div>
              <span class="radio-dot"><i></i></span>
            </button>
          `,
            )
            .join('')}
        </div>

        <details class="core-safe-more">
          <summary>
            <span>${esc(L('مزيد من المعلومات عن البحث الآمن', 'Learn more about SafeSearch'))}</span>
            <span class="core-chev-circle">${IC.chevDown}</span>
          </summary>
          <div class="core-safe-more-body">
            <p>${esc(L('عند اختيار «فلترة»، يمنع Core عرض النتائج الفاضحة ويُخفي نوافذ البحث عند إدخال عبارات حساسة مع إظهار إشعار التقييد. وعند اختيار «تمويه»، يتم تطبيق تمويه بصري على الصور ومعاينات الفيديو تلقائيًا لحمايتك أثناء التصفح.', 'When Filter is selected, Core blocks explicit results and hides search windows on adult queries. When Blur is selected, images and video previews are automatically blurred.'))}</p>
          </div>
        </details>
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    host.querySelectorAll('[data-safemode]').forEach((btn) => {
      btn.onclick = () => {
        const m = btn.dataset.safemode;
        window.CoreSafeSearch?.setMode?.(m);
        renderSafeSearchView(host);
        showToast(
          L(
            `تم ضبط البحث الآمن على: ${safeModeLabel(m)}`,
            `SafeSearch set to: ${safeModeLabel(m)}`,
          ),
        );
      };
    });
    bindUtilHelp(host);
  }

  /* --- Language & Region Page (#/preferences — Clean Google M3 Layout + 22 Languages) --- */
  function renderPreferencesView(host) {
    const c = curLang();
    const langs = window.CoreLang?.list?.() || [];
    const curLangObj = langs.find((x) => x.c === c) || { c, n: c.toUpperCase() };
    const resLang = window.CoreUserPrefs?.get?.('resultsLang') || 'auto';
    const resLangLabel =
      resLang === 'auto'
        ? c.toUpperCase()
        : (langs.find((x) => x.c === resLang)?.c || resLang).toUpperCase();
    const place = window.CoreRegion?.getPlace?.();
    const regionLabel = place?.label || L('المنطقة الحالية', 'Current region');

    const quickCodes = ['ar', 'en', 'fr', 'es', 'de', 'tr', 'ru', 'zh'];
    const quickLangs = quickCodes.map((code) => langs.find((x) => x.c === code)).filter(Boolean);

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('إعدادات البحث', 'Search settings'))}
      <div class="core-util-container">
        ${utilSubHeroHtml(L('اللغة والمنطقة', 'Language & region'), '#/settings?tab=other')}

        <section class="core-set-sec">
          <h2>${esc(L('لغة العرض', 'Display language'))}</h2>
          <p class="core-sec-desc">${esc(L('يمكنك اختيار لغتك المفضّلة للأزرار وغيرها من النصوص المعروضة في واجهة Core (تدعم 22 لغة عالمية).', 'Choose your preferred language for buttons and interface text across Core (22 languages supported).'))}</p>
          <div class="core-set-stack">
            <button type="button" class="core-set-row" data-open-display-lang>
              <span class="core-set-ic">${IC.globe}</span>
              <span class="core-set-lbl">${esc(L('لغة العرض', 'Display language'))}</span>
              <span class="core-set-status">${esc(curLangObj.c.toUpperCase())} · ${esc(curLangObj.n)}</span>
            </button>
          </div>
          <div class="core-quick-langs" aria-label="${esc(L('تبديل سريع للغة', 'Quick language switch'))}">
            ${quickLangs
              .map(
                (l) => `
              <button type="button" class="core-qlang-chip ${l.c === c ? 'active' : ''}" data-pick-lang="${esc(l.c)}">
                <span>${esc(l.n)}</span>
              </button>
            `,
              )
              .join('')}
            <button type="button" class="core-qlang-chip more" data-open-display-lang>
              <span>${esc(L('كل اللغات (22)…', 'All 22 languages…'))}</span>
            </button>
          </div>
        </section>

        <section class="core-set-sec">
          <h2>${esc(L('لغة ومنطقة النتائج', 'Results language & region'))}</h2>
          <p class="core-sec-desc">${esc(L('يمكنك اختيار لغاتك المفضّلة ومنطقتك الجغرافية لتحسين دقة نتائج البحث المحلية على Core.', 'Choose preferred result languages and geographic region to improve relevant search results on Core.'))}</p>
          <div class="core-set-stack">
            <button type="button" class="core-set-row" data-open-results-lang>
              <span class="core-set-ic">${IC.langFilter}</span>
              <span class="core-set-lbl">${esc(L('فلتر لغة النتائج', 'Results language filter'))}</span>
              <span class="core-set-status">${esc(resLang === 'auto' ? L(`تلقائي (${resLangLabel})`, `Auto (${resLangLabel})`) : resLangLabel)}</span>
            </button>

            <button type="button" class="core-set-row" data-open-region-picker>
              <span class="core-set-ic">${IC.globePin}</span>
              <span class="core-set-lbl">${esc(L('منطقة النتائج', 'Results region'))}</span>
              <span class="core-set-status">${esc(regionLabel)}</span>
            </button>
          </div>
        </section>
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    host.querySelectorAll('[data-open-display-lang]').forEach((btn) => {
      btn.onclick = () =>
        openLanguageModal({
          title: L('اختيار لغة العرض (22 لغة)', 'Select display language (22)'),
          current: c,
          includeAuto: false,
          onPick: (code) => {
            window.CoreLang?.set?.(code);
            renderPreferencesView(host);
          },
        });
    });
    host.querySelector('[data-open-results-lang]').onclick = () =>
      openLanguageModal({
        title: L('فلتر لغة النتائج', 'Results language filter'),
        current: resLang,
        includeAuto: true,
        onPick: (code) => {
          window.CoreUserPrefs?.set?.('resultsLang', code);
          renderPreferencesView(host);
        },
      });
    host.querySelector('[data-open-region-picker]').onclick = () => {
      window.CoreRegion?.openPicker?.();
      const obs = new MutationObserver(() => {
        if (!document.querySelector('.rg10.open, #rg10[open], .rg10:not([hidden])')) {
          obs.disconnect();
          renderPreferencesView(host);
        }
      });
      obs.observe(document.body, { attributes: true, subtree: true, childList: true });
      setTimeout(() => obs.disconnect(), 20000);
    };
    host.querySelectorAll('[data-pick-lang]').forEach((b) => {
      b.onclick = () => {
        window.CoreLang?.set?.(b.dataset.pickLang);
        renderPreferencesView(host);
      };
    });
    bindUtilHelp(host);
  }

  function openLanguageModal({ title, current, includeAuto, onPick }) {
    let dlg = document.getElementById('core-lang-modal');
    if (dlg) dlg.remove();
    dlg = document.createElement('dialog');
    dlg.id = 'core-lang-modal';
    dlg.className = 'core-m3-dialog';
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    const langs = window.CoreLang?.list?.() || [];
    const items = includeAuto
      ? [{ c: 'auto', n: L('تلقائي (كل اللغات)', 'Automatic (All languages)') }, ...langs]
      : langs;

    dlg.innerHTML = `
      <div class="core-m3-dlg-box tall">
        <div class="core-m3-dlg-head">
          <h3>${esc(title)}</h3>
          <button type="button" class="core-icon-close sm" data-close aria-label="${esc(L('إغلاق', 'Close'))}">${IC.close}</button>
        </div>
        <div class="core-dlg-search">
          ${IC.search}
          <input type="search" id="core-lang-filter" placeholder="${esc(L('ابحث عن لغة…', 'Search languages…'))}" autocomplete="off">
        </div>
        <div class="core-lang-modal-list" id="core-lang-modal-list">
          ${items
            .map(
              (l) => `
            <button type="button" class="core-radio-dlg-item ${l.c === current ? 'sel' : ''}" data-lcode="${esc(l.c)}" data-lname="${esc(l.n.toLowerCase())}">
              <span class="radio-dot"><i></i></span>
              <span>${esc(l.n)}</span>
              ${l.c !== 'auto' ? `<small dir="ltr">${esc(l.c.toUpperCase())}</small>` : ''}
            </button>
          `,
            )
            .join('')}
        </div>
      </div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    const inp = dlg.querySelector('#core-lang-filter');
    inp.oninput = () => {
      const q = inp.value.trim().toLowerCase();
      dlg.querySelectorAll('[data-lcode]').forEach((b) => {
        b.hidden = Boolean(q && !b.dataset.lname.includes(q) && !b.dataset.lcode.includes(q));
      });
    };
    dlg.querySelectorAll('[data-lcode]').forEach((b) => {
      b.onclick = () => {
        dlg.close();
        onPick(b.dataset.lcode);
      };
    });
    dlg.showModal();
  }

  /* --- Search History Page (#/history — Timeline-Grouped Per-Account History + 8h Sync) --- */
  function fmtTimeShort(ts) {
    try {
      return new Date(ts).toLocaleTimeString(curLang(), { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  function dayBucketLabel(ts) {
    const d = new Date(ts);
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startYesterday = startToday - 86400000;
    const t = d.getTime();
    if (t >= startToday) return L('اليوم', 'Today');
    if (t >= startYesterday) return L('الأمس', 'Yesterday');
    try {
      return d.toLocaleDateString(curLang(), { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return L('سابقًا', 'Earlier');
    }
  }

  function sectionBadgeLabel(sec) {
    const map = {
      all: L('ويب', 'Web'),
      images: L('صور', 'Images'),
      videos: L('فيديو', 'Videos'),
      islam: L('إسلامي', 'Islamic'),
      audio: L('صوتيات', 'Audio'),
      ai: 'Core AI',
      research: L('أبحاث', 'Research'),
    };
    return map[sec] || map.all;
  }

  function renderHistoryView(host) {
    const active = getActiveAccount();
    const H = window.CoreSearchHistory;
    const allItems = H?.list?.() || [];
    const saving = H?.isSavingEnabled?.() !== false;
    const pendingSync = H?.sync?.getPending?.()?.length || 0;

    const filtered = allItems.filter((it) => {
      if (historyFilterSec !== 'all' && (it.section || 'all') !== historyFilterSec) return false;
      if (
        historySearchQ &&
        !String(it.q || '')
          .toLowerCase()
          .includes(historySearchQ.toLowerCase())
      )
        return false;
      return true;
    });

    const groups = [];
    for (const item of filtered) {
      const gLabel = dayBucketLabel(item.ts || Date.now());
      let g = groups[groups.length - 1];
      if (!g || g.label !== gLabel) {
        g = { label: gLabel, items: [] };
        groups.push(g);
      }
      g.items.push(item);
    }

    const secTabs = [
      { id: 'all', l: L('الكل', 'All') },
      { id: 'images', l: L('الصور', 'Images') },
      { id: 'videos', l: L('الفيديو', 'Videos') },
      { id: 'islam', l: L('البحث الإسلامي', 'Islamic') },
      { id: 'audio', l: L('الصوتيات', 'Audio') },
    ];

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('النشاط والسجلّ', 'Activity & history'))}
      <div class="core-util-container">
        ${utilSubHeroHtml(L('سجلّ البحث', 'Search history'), '#/settings')}

        <div class="core-activity-strip">
          <div class="core-activity-main">
            <span class="core-set-ic">${IC.history}</span>
            <div class="core-activity-txt">
              <strong>${esc(active ? L(`حساب ${active.name}`, `${active.name}`) : L('هذا الجهاز', 'This device'))}</strong>
              <small>${esc(saving ? L('يتم حفظ السجلّ · مزامنة تلقائية كل 8 ساعات', 'Saving on · Auto-sync every 8h') : L('حفظ السجلّ متوقّف مؤقتًا', 'History saving is paused'))}</small>
            </div>
            ${m3SwitchHtml(saving, 'data-toggle-hist-save')}
          </div>
          <div class="core-activity-actions">
            <button type="button" class="core-tonal-pill" data-sync-now>
              ${IC.sync}
              <span>${esc(pendingSync ? L(`مزامنة الآن (${pendingSync})`, `Sync now (${pendingSync})`) : L('متزامن · 8 س', 'Synced · 8h'))}</span>
            </button>
            <button type="button" class="core-tonal-pill danger" data-open-del-sheet>
              ${IC.delTime}
              <span>${esc(L('حذف سجلّ البحث', 'Delete'))}</span>
            </button>
          </div>
        </div>

        <div class="core-search-pillbar">
          ${IC.search}
          <input type="search" id="core-hist-q" value="${esc(historySearchQ)}" placeholder="${esc(L('البحث في سجلّك…', 'Search your history…'))}" autocomplete="off">
        </div>

        <div class="core-filter-chips">
          ${secTabs.map((t) => `<button type="button" class="core-fchip ${historyFilterSec === t.id ? 'active' : ''}" data-hsec="${t.id}">${esc(t.l)}</button>`).join('')}
        </div>

        ${
          groups.length
            ? groups
                .map(
                  (g) => `
          <div class="core-timeline-sec">
            <h3 class="core-timeline-date">${esc(g.label)}</h3>
            <div class="core-set-stack">
              ${g.items
                .map((it) => {
                  const sec = it.section || 'all';
                  const searchBase = String(
                    window.CORE_SEARCH_ORIGIN || 'https://search.core.kz.ci',
                  ).replace(/\/+$/, '');
                  const href =
                    sec === 'ai'
                      ? `${searchBase}/ai/?q=${encodeURIComponent(it.q)}`
                      : `${searchBase}/search/?q=${encodeURIComponent(it.q)}${sec !== 'all' ? '&tab=' + encodeURIComponent(sec) : ''}`;
                  return `
                  <div class="core-hist-item">
                    <a class="core-hist-link" href="${esc(href)}">
                      <span class="core-hist-ic">${IC.search}</span>
                      <div class="core-hist-txt">
                        <strong>${esc(it.q)}</strong>
                        <small>${esc(sectionBadgeLabel(sec))} · ${esc(fmtTimeShort(it.ts))}</small>
                      </div>
                    </a>
                    <button type="button" class="core-hist-del" data-del-id="${esc(it.id)}" aria-label="${esc(L('حذف', 'Remove'))}">${IC.close}</button>
                  </div>`;
                })
                .join('')}
            </div>
          </div>
        `,
                )
                .join('')
            : `
          <div class="core-empty-state">
            <div class="core-empty-ic">${IC.history}</div>
            <h3>${esc(L('لا توجد عمليات بحث محفوظة', 'No search history yet'))}</h3>
            <p>${esc(L('ستظهر عمليات البحث التي تُجريها على Core هنا مرتّبة زمنيًا مع إمكانية استعادتها أو حذفها في أي وقت.', 'Searches you run on Core will appear here organized by day.'))}</p>
          </div>
        `
        }
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    host.querySelector('[data-toggle-hist-save]').onclick = () => {
      H?.setSavingEnabled?.(!saving);
      renderHistoryView(host);
    };
    host.querySelector('[data-sync-now]').onclick = async () => {
      await H?.sync?.syncNow?.({ force: true });
      renderHistoryView(host);
      showToast(
        L('تم تحديث حالة مزامنة السجلّ (دورة 8 ساعات)', 'History sync updated (8h schedule)'),
      );
    };
    host.querySelector('[data-open-del-sheet]').onclick = () => {
      openDeleteHistoryDialog({ onDeleted: () => renderHistoryView(host) });
    };
    const qInp = host.querySelector('#core-hist-q');
    qInp.oninput = () => {
      historySearchQ = qInp.value;
      const pos = qInp.selectionStart;
      renderHistoryView(host);
      const nextInp = host.querySelector('#core-hist-q');
      if (nextInp) {
        nextInp.focus();
        try {
          nextInp.setSelectionRange(pos, pos);
        } catch {}
      }
    };
    host.querySelectorAll('[data-hsec]').forEach((b) => {
      b.onclick = () => {
        historyFilterSec = b.dataset.hsec;
        renderHistoryView(host);
      };
    });
    host.querySelectorAll('[data-del-id]').forEach((b) => {
      b.onclick = () => {
        H?.remove?.(b.dataset.delId);
        renderHistoryView(host);
        showToast(L('تم حذف العنصر من السجلّ', 'Removed from history'));
      };
    });
    bindUtilHelp(host);
  }

  /* --- Saved & Favorites Page (#/favorites — Google Collections Aesthetic) --- */
  function kindBadge(k) {
    const m = {
      web: L('صفحة ويب', 'Web'),
      image: L('صورة', 'Image'),
      video: L('فيديو', 'Video'),
      quran: L('القرآن الكريم', 'Holy Quran'),
      islam: L('إسلاميات', 'Islamic'),
      audio: L('صوتيات', 'Audio'),
      research: L('بحث علمي', 'Research'),
    };
    return m[k] || m.web;
  }

  function renderFavoritesView(host) {
    const active = getActiveAccount();
    const F = window.CoreFavorites;
    const allCount = F?.list?.()?.length || 0;
    const items = F?.list?.(favFilterKind, favSearchQ) || [];
    const tabs = [
      { id: 'all', l: L('الكل', 'All') },
      { id: 'web', l: L('صفحات الويب', 'Web') },
      { id: 'image', l: L('الصور', 'Images') },
      { id: 'video', l: L('الفيديو', 'Videos') },
      { id: 'islam', l: L('القرآن والإسلاميات', 'Quran & Islam') },
      { id: 'audio', l: L('الصوتيات', 'Audio') },
      { id: 'research', l: L('الأبحاث', 'Research') },
    ];

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('المجموعات المحفوظة', 'Saved collections'))}
      <div class="core-util-container">
        ${utilSubHeroHtml(L('العناصر المفضلة', 'Saved & Favorites'), '#/')}

        <div class="core-activity-strip">
          <div class="core-activity-main">
            <span class="core-set-ic">${IC.savedCol}</span>
            <div class="core-activity-txt">
              <strong>${esc(active ? L(`مفضلة ${active.name}`, `${active.name}’s Saved Items`) : L('العناصر المحفوظة على هذا الجهاز', 'Saved on this device'))}</strong>
              <small>${esc(L(`${allCount} عنصر محفوظ · أضف أي نتيجة أو صورة أو فيديو أو آية من قائمة (⋮)`, `${allCount} saved items · Save any result, image, video, or verse via (⋮)`))}</small>
            </div>
          </div>
          ${
            items.length
              ? `
            <div class="core-activity-actions">
              <button type="button" class="core-tonal-pill danger" data-clear-favs>
                ${IC.delHist}
                <span>${esc(L('مسح الكل', 'Clear all'))}</span>
              </button>
            </div>
          `
              : ''
          }
        </div>

        <div class="core-search-pillbar">
          ${IC.search}
          <input type="search" id="core-fav-q" value="${esc(favSearchQ)}" placeholder="${esc(L('ابحث في العناصر المفضلة…', 'Search saved items…'))}" autocomplete="off">
        </div>

        <div class="core-filter-chips">
          ${tabs.map((t) => `<button type="button" class="core-fchip ${favFilterKind === t.id ? 'active' : ''}" data-fkind="${t.id}">${esc(t.l)}</button>`).join('')}
        </div>

        ${
          items.length
            ? `
          <div class="core-fav-grid">
            ${items
              .map((it) => {
                const isExternal = /^https?:\/\//i.test(it.url || '');
                const openHref = isExternal ? it.url : it.route || '#/';
                return `
                <article class="core-fav-card">
                  ${it.thumb ? `<a class="core-fav-thumb" href="${esc(openHref)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : `data-route="${esc(openHref)}"`}><img src="${esc(it.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer"></a>` : ''}
                  <div class="core-fav-body">
                    <div class="core-fav-meta">
                      <span class="core-fav-badge">${esc(kindBadge(it.kind))}</span>
                      ${it.subtitle ? `<small>${esc(it.subtitle)}</small>` : ''}
                    </div>
                    <h3 class="core-fav-title">
                      <a href="${esc(openHref)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : `data-route="${esc(openHref)}"`}>${esc(it.title)}</a>
                    </h3>
                    ${it.snippet ? `<p class="core-fav-snip">${esc(it.snippet)}</p>` : ''}
                    <div class="core-fav-actions">
                      ${it.route ? `<a class="core-fav-open" href="${esc(it.route)}" data-route="${esc(it.route)}">${esc(L('فتح في Core', 'Open in Core'))}</a>` : ''}
                      ${isExternal ? `<a class="core-fav-ext" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${IC.ext}<span>${esc(L('المصدر', 'Source'))}</span></a>` : ''}
                      <button type="button" class="core-fav-rm" data-rm-fav="${esc(it.id)}">${esc(L('إزالة', 'Remove'))}</button>
                    </div>
                  </div>
                </article>`;
              })
              .join('')}
          </div>
        `
            : `
          <div class="core-empty-state">
            <div class="core-empty-ic">${IC.savedCol}</div>
            <h3>${esc(L('لا توجد عناصر مفضلة بعد', 'No saved items yet'))}</h3>
            <p>${esc(L('اضغط على زر النقاط الثلاث (⋮) بجانب أي نتيجة بحث أو صورة أو فيديو أو آية ثم اختر «إضافة إلى المفضلة».', 'Tap the 3-dot (⋮) button on any search result, image, video, or verse and choose “Add to Favorites”.'))}</p>
          </div>
        `
        }
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    const clr = host.querySelector('[data-clear-favs]');
    if (clr)
      clr.onclick = () => {
        F?.clear?.();
        renderFavoritesView(host);
        showToast(L('تم مسح العناصر المفضلة', 'Cleared favorites'));
      };
    const qInp = host.querySelector('#core-fav-q');
    qInp.oninput = () => {
      favSearchQ = qInp.value;
      const pos = qInp.selectionStart;
      renderFavoritesView(host);
      const nextInp = host.querySelector('#core-fav-q');
      if (nextInp) {
        nextInp.focus();
        try {
          nextInp.setSelectionRange(pos, pos);
        } catch {}
      }
    };
    host.querySelectorAll('[data-fkind]').forEach((b) => {
      b.onclick = () => {
        favFilterKind = b.dataset.fkind;
        renderFavoritesView(host);
      };
    });
    host.querySelectorAll('[data-rm-fav]').forEach((b) => {
      b.onclick = () => {
        F?.remove?.(b.dataset.rmFav);
        renderFavoritesView(host);
        showToast(L('تمت الإزالة من العناصر المفضلة', 'Removed from Favorites'));
      };
    });
    bindUtilHelp(host);
  }

  function bindUtilHelp(host) {
    host.querySelectorAll('[data-util-help]').forEach((b) => {
      b.onclick = () => openHelpDialog();
    });
  }

  function renderActiveUtilityPage(ev) {
    const host = ensureUtilHost();
    const hash =
      ev?.detail?.hash || (window.CoreRoute ? window.CoreRoute.hash : location.hash || '#/');
    const m = hash.match(/^#\/(\w+)(?:\/(\w+))?(?:\?(.*))?$/);
    const id = m?.[1] || 'home';
    const params = new URLSearchParams(m?.[3] || '');
    const isUtil = [
      'account',
      'settings',
      'safesearch',
      'preferences',
      'history',
      'favorites',
    ].includes(id);

    host.hidden = !isUtil;
    document.body.classList.toggle('util-on', isUtil);

    if (id === 'account') {
      host.innerHTML = '';
      openAccountSheet({ fromRoute: true });
      return;
    }
    if (accountSheetEl && !accountSheetEl.hidden) {
      accountSheetEl.hidden = true;
      document.body.classList.remove('core-sheet-open');
    }
    if (id === 'settings') renderSettingsView(host, params);
    else if (id === 'safesearch') renderSafeSearchView(host);
    else if (id === 'preferences') renderPreferencesView(host);
    else if (id === 'history') renderHistoryView(host);
    else if (id === 'favorites') renderFavoritesView(host);
  }

  window.addEventListener('core-route-change', renderActiveUtilityPage);
  window.addEventListener('core-lang-change', () => {
    syncButtons();
    if (accountSheetEl && !accountSheetEl.hidden) renderAccountSheet();
    const host = document.getElementById('v-account-pages');
    if (host && !host.hidden) renderActiveUtilityPage();
  });

  /* --- 10. Universal 3-Dots ("إضافة إلى المفضلة") Menu Across Images, Videos, Audio, Islamic/Quran & Research --- */
  let popMenuEl = null;
  function closeResultPopMenu() {
    if (popMenuEl) popMenuEl.hidden = true;
  }

  function extractCardFavoriteData(card) {
    const route = window.CoreRoute ? window.CoreRoute.hash : location.hash;
    if (card.matches('.im-entry')) {
      const img = card.querySelector('img');
      const cap =
        card.querySelector('figcaption span, .im-item-meta b')?.textContent?.trim() ||
        img?.alt ||
        L('صورة محفوظة', 'Saved image');
      const sub =
        card.querySelector('figcaption small, .im-item-meta small')?.textContent?.trim() ||
        'Core Image';
      const thumb = img?.currentSrc || img?.src || '';
      return {
        kind: 'image',
        key: 'img:' + (thumb || cap),
        title: cap,
        subtitle: sub,
        thumb,
        url: thumb.startsWith('http') ? thumb : '',
        route,
      };
    }
    if (card.matches('.vd-card')) {
      const img = card.querySelector('img');
      const title =
        card.querySelector('h3, .vd-title')?.textContent?.trim() || L('فيديو محفوظ', 'Saved video');
      const sub =
        card.querySelector('.vd-chan, .vd-meta, small')?.textContent?.trim() || 'Core Video';
      const link = card.querySelector('a[href^="http"]')?.href || '';
      const thumb = img?.currentSrc || img?.src || '';
      return {
        kind: 'video',
        key: 'vid:' + (link || thumb || title),
        title,
        subtitle: sub,
        thumb,
        url: link,
        route,
      };
    }
    if (card.matches('.au-card')) {
      const title =
        card.querySelector('h3, h4, strong, .au-title')?.textContent?.trim() ||
        L('مقطع صوتي', 'Saved audio');
      const sub = card.querySelector('small, .au-sub, p')?.textContent?.trim() || 'Core Audio';
      return { kind: 'audio', key: 'aud:' + title + ':' + sub, title, subtitle: sub, route };
    }
    if (card.matches('.is-ayahcard, .is-surahcard, .is-ayahrow, .is-hadith, .is-row')) {
      const isQuran = card.matches('.is-ayahcard, .is-surahcard, .is-ayahrow');
      const title =
        card.querySelector('h3, h4, b, strong, .is-ref')?.textContent?.trim() ||
        (isQuran ? L('آية كريمة', 'Quranic verse') : L('مرجع إسلامي', 'Islamic reference'));
      const snip =
        card.querySelector('.is-arabic, p, blockquote')?.textContent?.trim()?.slice(0, 420) || '';
      return {
        kind: isQuran ? 'quran' : 'islam',
        key: (isQuran ? 'quran:' : 'islam:') + title + ':' + snip.slice(0, 60),
        title,
        subtitle: isQuran ? L('القرآن الكريم · Core', 'Holy Quran · Core') : 'Core Islamic Search',
        snippet: snip,
        route,
      };
    }
    if (card.matches('.rs-card')) {
      const a = card.querySelector('a[href^="http"]');
      const title =
        card.querySelector('h3')?.textContent?.trim() || L('ورقة علمية', 'Research paper');
      const sub = card.querySelector('.rs-meta')?.textContent?.trim() || 'Core Research';
      const snip = card.querySelector('.rs-abs, p')?.textContent?.trim()?.slice(0, 340) || '';
      return {
        kind: 'research',
        key: 'res:' + (a?.href || title),
        title,
        subtitle: sub,
        snippet: snip,
        url: a?.href || '',
        route,
      };
    }
    return null;
  }

  function openCardPopMenu(btn, card) {
    const item = extractCardFavoriteData(card);
    if (!item) return;
    if (!popMenuEl) {
      popMenuEl = document.createElement('div');
      popMenuEl.id = 'core-universal-favmenu';
      popMenuEl.className = 'core-pop-menu';
      popMenuEl.hidden = true;
      document.body.appendChild(popMenuEl);
    }
    const saved = window.CoreFavorites?.has?.(item.key);
    popMenuEl.dir = isRtl() ? 'rtl' : 'ltr';
    popMenuEl.innerHTML = `
      <button type="button" data-act-fav class="${saved ? 'is-saved' : ''}">
        ${saved ? IC.bookmarkFill : IC.bookmark}
        <span>${esc(saved ? L('إزالة من المفضلة', 'Remove from Favorites') : L('إضافة إلى المفضلة', 'Add to Favorites'))}</span>
      </button>
      ${
        item.url
          ? `
        <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
          ${IC.ext}
          <span>${esc(L('فتح المصدر في تبويب جديد', 'Open source in new tab'))}</span>
        </a>
      `
          : ''
      }
      <button type="button" data-act-view-favs>
        ${IC.savedCol}
        <span>${esc(L('عرض العناصر المفضلة', 'View Saved & Favorites'))}</span>
      </button>
    `;

    popMenuEl.hidden = false;
    const rect = btn.getBoundingClientRect();
    const mw = 236;
    let left = isRtl() ? rect.left : rect.right - mw;
    left = Math.max(10, Math.min(window.innerWidth - mw - 10, left));
    let top = rect.bottom + 6;
    if (top + 145 > window.innerHeight) top = Math.max(10, rect.top - 135);
    popMenuEl.style.left = left + 'px';
    popMenuEl.style.top = top + 'px';

    popMenuEl.querySelector('[data-act-fav]').onclick = (e) => {
      e.stopPropagation();
      const res = window.CoreFavorites.toggle(item);
      btn.classList.toggle('is-saved', res.added);
      closeResultPopMenu();
      showToast(
        res.added
          ? L('تمت الإضافة إلى العناصر المفضلة', 'Added to Favorites')
          : L('تمت الإزالة من العناصر المفضلة', 'Removed from Favorites'),
        res.added
          ? {
              actionLabel: L('عرض', 'View'),
              onAction: () => {
                if (window.CoreRoute) window.CoreRoute.hash = '#/favorites';
              },
            }
          : {},
      );
    };
    popMenuEl.querySelector('[data-act-view-favs]').onclick = (e) => {
      e.stopPropagation();
      closeResultPopMenu();
      if (window.CoreRoute) window.CoreRoute.hash = '#/favorites';
    };
  }

  const CARD_SELECTOR =
    '#im11 .im-entry, #im-peek .im-entry, #vd11 .vd-card, #vd-peek .vd-card, #au11 .au-card, #is11 .is-ayahcard, #is11 .is-surahcard, #is11 .is-hadith, #v-research .rs-card';

  function decorateCardsWithDots(root = document) {
    ensureSubpageAuthSlots();
    root.querySelectorAll?.(CARD_SELECTOR).forEach((card) => {
      if (card.querySelector(':scope > .core-fav-dots')) return;
      card.classList.add('core-has-dots');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'core-fav-dots';
      b.setAttribute('aria-label', L('خيارات والمفضلة', 'Options & Favorites'));
      b.title = L('إضافة إلى المفضلة', 'Add to Favorites');
      b.innerHTML = IC.dots;
      const data = extractCardFavoriteData(card);
      if (data && window.CoreFavorites?.has?.(data.key)) b.classList.add('is-saved');
      b.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openCardPopMenu(b, card);
      });
      card.appendChild(b);
    });
  }

  let obsScheduled = false;
  const cardObserver = new MutationObserver(() => {
    if (obsScheduled) return;
    obsScheduled = true;
    requestAnimationFrame(() => {
      obsScheduled = false;
      decorateCardsWithDots(document);
    });
  });

  document.addEventListener('pointerdown', (e) => {
    if (
      popMenuEl &&
      !popMenuEl.hidden &&
      !e.target.closest('#core-universal-favmenu, .core-fav-dots')
    ) {
      closeResultPopMenu();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeResultPopMenu();
      if (accountSheetEl && !accountSheetEl.hidden) closeAccountSheet();
    }
  });

  /* --- 11. Boot & Legacy Token Migration --- */
  async function boot() {
    ensureUtilHost();
    const legacyToken = localStorage.getItem(TOKEN_KEY) || '';
    const existing = readAccounts();
    if (legacyToken && !existing.length && canVerifyRemoteEngine()) {
      try {
        const res = await fetch(getEngineBase() + '/v1/me', {
          headers: { Authorization: 'Bearer ' + legacyToken },
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data && data.user) {
          upsertAccount(data.user, legacyToken);
        } else if (res.status === 401 || res.status === 403) {
          localStorage.removeItem(TOKEN_KEY);
        }
      } catch {}
    } else {
      const active = getActiveAccount();
      if (active?.token && canVerifyRemoteEngine()) {
        void verifyAccountToken(active);
      }
    }

    syncButtons();
    renderActiveUtilityPage();
    decorateCardsWithDots(document);
    cardObserver.observe(document.body, { childList: true, subtree: true });
  }

  window.CoreAuth = Object.freeze({
    getActiveAccount,
    getAccounts: readAccounts,
    upsertAccount,
    addOrUpdateAccount: upsertAccount,
    switchAccount,
    removeAccount,
    logoutAll,
    startLogin,
    openAccountSheet,
    closeAccountSheet,
    openDeleteHistoryDialog,
    openHelpDialog,
    syncButtons,
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      void boot();
    });
  } else {
    void boot();
  }
})();

/* Remember when safe search was last changed here, so the next sync knows
   whether the browser or Core Account has the newer value. */
(function () {
  'use strict';
  window.addEventListener('core-safesearch-change', function () {
    try {
      localStorage.setItem('core:safesearch:at', String(Math.floor(Date.now() / 1000)));
    } catch (e) {
      /* private mode */
    }
  });
})();

/* Settings changed here are stamped, so the next sync knows whether the browser
   or Core Account has the newer value. Language counts as a setting too. */
(function () {
  'use strict';
  function stamp() {
    try {
      localStorage.setItem('core:settings:at', String(Math.floor(Date.now() / 1000)));
    } catch (e) {
      /* private mode */
    }
  }
  window.addEventListener('core-safesearch-change', stamp);
  var lang = window.CoreLang;
  if (lang && lang.set) {
    window.CoreLang = {
      get: lang.get,
      list: lang.list,
      isRtl: lang.isRtl,
      set: function (code) {
        var ok = lang.set(code);
        if (ok) stamp();
        return ok;
      },
    };
  }
})();

/* Silent sign-in: a returning visitor who still has a Core Account session is
   signed in without pressing anything. Tried once per browser session, skipped
   on a first ever visit, and backed off for a day after a refusal. */
(function () {
  'use strict';
  try {
    localStorage.setItem('core:visited', '1');
    if (localStorage.getItem('core.token')) return;
    var last = Number(localStorage.getItem('core:silent:at') || 0);
    if (Date.now() - last < 2 * 3600 * 1000) return; // at most once every two hours
    localStorage.setItem('core:silent:at', String(Date.now()));
    var engine = window.CORE_ENGINE;
    engine =
      (typeof engine === 'string' ? engine : engine && engine.base) ||
      'https://core-engine.yhy878201.workers.dev';
    fetch(String(engine).replace(/\/+$/, '') + '/v1/auth/core-account/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ next: location.pathname + location.search, prompt: 'none' }),
    })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (d) {
        if (d && d.url) location.href = d.url;
      })
      .catch(function () {
        /* stay signed out */
      });
  } catch (e) {
    /* private mode */
  }
})();
