/* Core — Unified Multi-Account Auth, Account Sheet, Search Settings, SafeSearch,
   Language & Region, Per-Account History/Delete, Favorites & Universal 3-Dot Menus */
(() => {
  'use strict';

  const ACCOUNT_URL = 'https://core-account.yhy704708.workers.dev/account';
  const ENGINE_BASE = window.CORE_ENGINE || 'https://core-engine.yhy878201.workers.dev';
  const TOKEN_KEY = 'core.token';
  const ACCOUNTS_KEY = 'core.accounts.v1';
  const ACTIVE_ID_KEY = 'core.activeAccountId';
  const PALETTE = ['#7b1fa2', '#1976d2', '#00796b', '#e65100', '#5d4037', '#c2185b', '#303f9f'];

  const isStandaloneFile = () =>
    /^(file|content|blob|about):$/i.test(location.protocol) ||
    document.documentElement.hasAttribute('data-core-standalone');

  const isLocalDevHost = () =>
    /^(127\.0\.0\.1|localhost|0\.0\.0\.0|\[::1\])$/i.test(location.hostname || '');

  const canVerifyRemoteEngine = () =>
    !isStandaloneFile() && (!isLocalDevHost() || Boolean(window.CORE_ENGINE));

  const getCLogoSrc = () => window.__CORE_C_ICON || '/assets/img/core-c.png';
  const getWordmarkSrc = () => window.__CORE_WORDMARK || '/assets/img/core-wordmark.webp';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const curLang = () => (window.CoreLang ? window.CoreLang.get() : (document.documentElement.lang || 'en').split('-')[0]);
  const isRtl = () => ['ar', 'ur', 'fa'].includes(curLang());
  const L = (ar, en) => (isRtl() ? ar : en);

  /* --- SVG Icon Set (Material 3 / Core Geometric Line Icons) --- */
  const IC = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
    chevDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    chevEnd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3.2 2"/></svg>',
    delHist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6"/><path d="M6.5 6l.9 13a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8l.9-13"/><path d="M10 11v5M14 11v5"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12a1.5 1.5 0 0 1 1.5 1.5v15L12 16l-7.5 4.5v-15A1.5 1.5 0 0 1 6 4Z"/></svg>',
    bookmarkFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><path d="M6 4h12a1.5 1.5 0 0 1 1.5 1.5v15L12 16l-7.5 4.5v-15A1.5 1.5 0 0 1 6 4Z"/></svg>',
    personalize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="7" height="7" rx="1.8"/><rect x="13.5" y="4" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><path d="M14 17h6.5M17.25 13.75v6.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6.2v5.4c0 5 3.3 8.5 7.5 9.9 4.2-1.4 7.5-4.9 7.5-9.9V6.2L12 3Z"/><circle cx="11.5" cy="11.5" r="2.6"/><path d="m13.5 13.5 2 2"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.4 9.2a2.7 2.7 0 0 1 5.1 1.1c0 1.8-2.5 2.3-2.5 3.9"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/></svg>',
    userPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8.5" r="3.8"/><path d="M3.5 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M19 8v6M16 11h6"/></svg>',
    userGear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8.5" r="3.8"/><path d="M3.5 19.5c0-3.3 2.7-5.5 6-5.5 1.5 0 2.9.4 4 1.2"/><circle cx="18" cy="17" r="2.3"/><path d="M18 13.5v1M18 19.5v1M14.5 17h1M20.5 17h1"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9.5 9.5"/><path d="M11 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    dotsV: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="18.5" r="1.8"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8Z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-15.4-6.4L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.4 6.4L21 16"/><path d="M21 21v-5h-5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'
  };

  /* --- 1. Google-Style Sign-In Page Fade + Top Sliding Progress Bar --- */
  let veilEl = null;
  let topBarEl = null;
  function ensureTransitionDom() {
    if (!topBarEl) {
      topBarEl = document.createElement('div');
      topBarEl.id = 'core-auth-topbar';
      topBarEl.className = 'core-auth-topbar';
      topBarEl.hidden = true;
      topBarEl.innerHTML = '<span class="core-auth-topbar-ink"></span>';
      document.body.appendChild(topBarEl);
    }
    if (!veilEl) {
      veilEl = document.createElement('div');
      veilEl.id = 'core-auth-veil';
      veilEl.className = 'core-auth-veil';
      veilEl.hidden = true;
      document.body.appendChild(veilEl);
    }
  }
  function startAuthTransition() {
    ensureTransitionDom();
    topBarEl.hidden = false;
    veilEl.hidden = false;
    requestAnimationFrame(() => {
      topBarEl.classList.add('is-active');
      veilEl.classList.add('is-active');
    });
  }
  function stopAuthTransition() {
    if (topBarEl) {
      topBarEl.classList.remove('is-active');
      topBarEl.hidden = true;
    }
    if (veilEl) {
      veilEl.classList.remove('is-active');
      veilEl.hidden = true;
    }
  }
  window.addEventListener('pageshow', () => stopAuthTransition());

  /* --- 2. Multi-Account Session Store --- */
  const pickColor = seed => {
    let h = 0;
    const s = String(seed || 'core');
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return PALETTE[Math.abs(h) % PALETTE.length];
  };

  function normalizeProfile(userObj, fallbackId) {
    const u = userObj && typeof userObj === 'object' ? userObj : {};
    const rawHandle = String(u.username || u.handle || u.login || u.email || u.id || fallbackId || '').trim();
    const username = rawHandle.replace(/@.*$/, '').replace(/^@+/, '') || 'user';
    const id = String(u.id || u.sub || username).trim();
    const name = String(u.name || u.displayName || u.fullName || username).trim();
    const avatar = String(u.avatar || u.picture || u.photo || u.avatarUrl || u.avatar_url || u.image || u.photoURL || '').trim();
    return { id, username, name, avatar };
  }

  function readAccounts() {
    try {
      const arr = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter(a => a && a.id) : [];
    } catch { return []; }
  }
  function writeAccounts(list) {
    try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list.slice(0, 12))); } catch {}
  }
  function getActiveAccount() {
    const list = readAccounts();
    if (!list.length) return null;
    const activeId = localStorage.getItem(ACTIVE_ID_KEY) || '';
    return list.find(a => a.id === activeId) || list[0] || null;
  }
  function upsertAccount(userObj, token) {
    const norm = normalizeProfile(userObj);
    const list = readAccounts();
    const idx = list.findIndex(a => a.id === norm.id || (a.username && a.username.toLowerCase() === norm.username.toLowerCase()));
    const merged = {
      id: idx >= 0 ? list[idx].id : norm.id,
      username: norm.username,
      name: norm.name,
      avatar: norm.avatar || (idx >= 0 ? list[idx].avatar : ''),
      color: (idx >= 0 && list[idx].color) ? list[idx].color : pickColor(norm.id || norm.username),
      token: token || (idx >= 0 ? list[idx].token : ''),
      lastActiveAt: Date.now()
    };
    if (idx >= 0) list[idx] = Object.assign({}, list[idx], merged);
    else list.unshift(merged);
    writeAccounts(list);
    try {
      localStorage.setItem(ACTIVE_ID_KEY, merged.id);
      if (merged.token) localStorage.setItem(TOKEN_KEY, merged.token);
    } catch {}
    emitAuthChange();
    return merged;
  }

  function switchAccount(accountId) {
    const list = readAccounts();
    const target = list.find(a => a.id === accountId);
    if (!target) return false;
    target.lastActiveAt = Date.now();
    writeAccounts(list);
    try {
      localStorage.setItem(ACTIVE_ID_KEY, target.id);
      if (target.token) localStorage.setItem(TOKEN_KEY, target.token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {}
    emitAuthChange();
    if (target.token && !isStandaloneFile()) void verifyAccountToken(target);
    showToast(L(`تم التبديل إلى حساب ${target.name}`, `Switched to ${target.name}`));
    return true;
  }

  async function removeAccount(accountId, { serverLogout = true } = {}) {
    const list = readAccounts();
    const target = list.find(a => a.id === accountId);
    if (!target) return;
    if (serverLogout && target.token && !isStandaloneFile()) {
      fetch(ENGINE_BASE + '/v1/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + target.token }
      }).catch(() => {});
    }
    const remaining = list.filter(a => a.id !== accountId);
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
      if (a.token && !isStandaloneFile()) {
        fetch(ENGINE_BASE + '/v1/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + a.token }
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
      const res = await fetch(ENGINE_BASE + '/v1/me', {
        headers: { 'Authorization': 'Bearer ' + acct.token }
      });
      if (res.status === 401 || res.status === 403) {
        await removeAccount(acct.id, { serverLogout: false });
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

  /* --- 3. Start OAuth Login (with Google Fade + Top Progress Bar + Standalone Preview Support) --- */
  let signingIn = false;
  async function startLogin({ addAccount = false } = {}) {
    if (signingIn) return;
    signingIn = true;
    closeAccountSheet();
    startAuthTransition();

    if (isStandaloneFile()) {
      await new Promise(r => setTimeout(r, 780));
      stopAuthTransition();
      signingIn = false;
      openStandaloneLoginDialog();
      return;
    }

    try {
      const nextPath = (location.pathname || '/') + (location.search || '');
      const res = await fetch(ENGINE_BASE + '/v1/auth/core-account/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ next: nextPath, prompt: addAccount ? 'select_account' : undefined })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.url) {
        location.href = data.url;
        return;
      }
      stopAuthTransition();
      signingIn = false;
      showToast(L('تعذّر بدء تسجيل الدخول. يرجى المحاولة مرة أخرى.', 'Unable to start sign-in. Please try again.'));
    } catch {
      stopAuthTransition();
      signingIn = false;
      showToast(L('تعذّر الاتصال بخدمة حسابات Core.', 'Could not reach Core Account service.'));
    }
  }

  /* Standalone HTML File Preview Sign-In Sheet (only used when opened directly via file://) */
  function openStandaloneLoginDialog() {
    let dlg = document.getElementById('core-local-login-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'core-local-login-dlg';
      dlg.className = 'core-m3-dialog';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <div class="core-local-brand">
          <img src="${esc(getCLogoSrc())}" alt="Core" width="42" height="42">
          <h3>${L('تسجيل الدخول إلى Core', 'Sign in to Core')}</h3>
          <p>${L('وضع المعاينة المستقلة (ملف HTML مباشر) — أضف حسابًا لتجربة التبديل بين الحسابات والسجلّ والمفضلة:', 'Standalone HTML preview — add an account to test multi-account switching, history & favorites:')}</p>
        </div>
        <form id="core-local-login-form" class="core-local-form">
          <label>${L('الاسم الكامل', 'Full name')}
            <input id="cl-name" type="text" required maxlength="60" placeholder="${L('مثال: محمد أحمد', 'e.g. Mohamed Ahmed')}" value="${L('محمد أحمد', 'Mohamed Ahmed')}">
          </label>
          <label>${L('اسم المستخدم', 'Username')}
            <input id="cl-user" type="text" required maxlength="40" dir="ltr" placeholder="mohamed_ahmed" value="mohamed_ahmed">
          </label>
          <label>${L('رابط صورة الحساب (اختياري)', 'Profile image URL (optional)')}
            <input id="cl-avatar" type="url" dir="ltr" placeholder="https://...">
          </label>
          <div class="core-m3-dlg-actions">
            <button type="button" class="core-m3-btn ghost" data-close-dlg>${L('إلغاء', 'Cancel')}</button>
            <button type="submit" class="core-m3-btn fill">${L('متابعة', 'Continue')}</button>
          </div>
        </form>
      </div>`;
    dlg.querySelector('[data-close-dlg]').onclick = () => dlg.close();
    dlg.querySelector('#core-local-login-form').onsubmit = e => {
      e.preventDefault();
      const name = dlg.querySelector('#cl-name').value.trim();
      const username = dlg.querySelector('#cl-user').value.trim().replace(/@.*$/, '').replace(/^@+/, '') || 'core_user';
      const avatar = dlg.querySelector('#cl-avatar').value.trim();
      if (!name) return;
      upsertAccount({ id: 'local_' + username.toLowerCase(), name, username, avatar }, 'local_tok_' + username.toLowerCase());
      dlg.close();
      showToast(L(`مرحبًا ${name}`, `Welcome, ${name}`));
    };
    dlg.showModal();
  }

  /* --- 4. Unified Header Sign-In / Bare Circular Avatar Across ALL Views --- */
  function injectSubheaderSlots() {
    const header = document.querySelector('body > header');
    if (header && !header.querySelector('.hd-brand')) {
      const brand = document.createElement('a');
      brand.className = 'hd-brand';
      brand.href = '/';
      brand.dataset.route = '#/';
      brand.setAttribute('aria-label', 'Core');
      brand.innerHTML = `<img src="${esc(getWordmarkSrc())}" alt="Core" width="84" height="30">`;
      header.prepend(brand);
    }
    for (const sel of ['.ai-top', '.wa-bar']) {
      const bar = document.querySelector(sel);
      if (bar && !bar.querySelector('[data-core-auth-slot]')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'core-sub-authbtn';
        btn.dataset.coreAuthSlot = 'compact';
        bar.appendChild(btn);
      }
    }
  }

  function syncButtons() {
    injectSubheaderSlots();
    const acct = getActiveAccount();
    const signedIn = Boolean(acct);
    document.body.classList.toggle('core-signed-in', signedIn);

    const mainSign = document.querySelector('header .signin');
    if (mainSign) {
      if (signedIn) {
        mainSign.dataset.coreAvatarActive = '1';
        mainSign.classList.add('is-avatar-only');
        mainSign.setAttribute('aria-label', `${acct.name} (${acct.username})`);
        mainSign.title = `${acct.name} · ${acct.username}`;
        mainSign.innerHTML = avatarHtml(acct, 'av-36');
        mainSign.onclick = e => { e.preventDefault(); e.stopPropagation(); openAccountSheet(); };
      } else {
        delete mainSign.dataset.coreAvatarActive;
        mainSign.classList.remove('is-avatar-only');
        const tSign = (window.CoreLang && curLang() === 'ar') ? 'تسجيل الدخول' : L('تسجيل الدخول', 'Sign in');
        mainSign.removeAttribute('title');
        mainSign.setAttribute('aria-label', tSign);
        mainSign.textContent = document.documentElement.lang === 'ar' ? 'تسجيل الدخول' : (mainSign.textContent && !mainSign.querySelector('.core-av') ? mainSign.textContent : tSign);
        if (typeof applyLang === 'function' && !mainSign.textContent.trim()) mainSign.textContent = tSign;
        mainSign.onclick = e => { e.preventDefault(); void startLogin(); };
      }
    }

    const srSign = document.getElementById('sr-sign');
    if (srSign) {
      if (signedIn) {
        srSign.dataset.coreAvatarActive = '1';
        srSign.classList.add('is-avatar-only');
        srSign.setAttribute('aria-label', `${acct.name} (${acct.username})`);
        srSign.title = `${acct.name} · ${acct.username}`;
        srSign.innerHTML = avatarHtml(acct, 'av-36');
        srSign.onclick = e => { e.preventDefault(); e.stopPropagation(); openAccountSheet(); };
      } else {
        if (srSign.dataset.coreAvatarActive) {
          delete srSign.dataset.coreAvatarActive;
          srSign.classList.remove('is-avatar-only');
          srSign.removeAttribute('title');
          srSign.innerHTML = `<span class="sr-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c1.5-3.2 4-4.8 7-4.8s5.5 1.6 7 4.8"/></svg></span><span>${esc(L('تسجيل الدخول', 'Sign in'))}</span>`;
        }
        srSign.onclick = e => { e.preventDefault(); void startLogin(); };
      }
    }

    document.querySelectorAll('[data-core-auth-slot]').forEach(btn => {
      if (signedIn) {
        btn.classList.add('is-avatar-only');
        btn.setAttribute('aria-label', `${acct.name} (${acct.username})`);
        btn.title = `${acct.name} · ${acct.username}`;
        btn.innerHTML = avatarHtml(acct, 'av-34');
        btn.onclick = e => { e.preventDefault(); e.stopPropagation(); openAccountSheet(); };
      } else {
        btn.classList.remove('is-avatar-only');
        btn.removeAttribute('title');
        btn.setAttribute('aria-label', L('تسجيل الدخول', 'Sign in'));
        btn.innerHTML = `<span>${esc(L('تسجيل الدخول', 'Sign in'))}</span>`;
        btn.onclick = e => { e.preventDefault(); void startLogin(); };
      }
    });
  }

  function emitAuthChange() {
    syncButtons();
    if (accountSheetEl && !accountSheetEl.hidden) renderAccountSheet();
    const utilHost = document.getElementById('v-account-pages');
    if (utilHost && !utilHost.hidden) renderActiveUtilityPage();
    if (typeof paintSide === 'function') { try { paintSide(); } catch {} }
    window.dispatchEvent(new CustomEvent('core-auth-change', { detail: { account: getActiveAccount(), accounts: readAccounts() } }));
  }

  /* --- 5. Toast / Snackbar Helper --- */
  let toastEl = null;
  let toastTimer = 0;
  function showToast(message, actionLabel = '', actionFn = null) {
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
    toastEl.innerHTML = `<span>${esc(message)}</span>${actionLabel ? `<button type="button" class="core-toast-act">${esc(actionLabel)}</button>` : ''}`;
    if (actionLabel && actionFn) {
      toastEl.querySelector('.core-toast-act').onclick = () => {
        toastEl.hidden = true;
        actionFn();
      };
    }
    toastEl.hidden = false;
    toastTimer = setTimeout(() => { if (toastEl) toastEl.hidden = true; }, 4500);
  }

  /* --- 6. Google-Style Core Account Sheet (#core-account-sheet & #/account) --- */
  let accountSheetEl = null;
  let switcherExpanded = false;
  let manageDevicesMode = false;
  let returnHashBeforeAccount = '#/';

  function safeModeLabel(mode = window.CoreSafeSearch?.getMode?.() || 'filter') {
    if (mode === 'blur') return L('تمويه', 'Blur');
    if (mode === 'off') return L('إيقاف', 'Off');
    return L('فلترة', 'Filter');
  }
  function curLangName() {
    const list = window.CoreLang?.list?.() || [];
    const code = curLang();
    return list.find(x => x.c === code)?.n || code.toUpperCase();
  }

  function ensureAccountSheet() {
    if (accountSheetEl) return accountSheetEl;
    accountSheetEl = document.createElement('div');
    accountSheetEl.id = 'core-account-sheet';
    accountSheetEl.className = 'core-acct-backdrop';
    accountSheetEl.hidden = true;
    accountSheetEl.addEventListener('click', e => {
      if (e.target === accountSheetEl) closeAccountSheet();
    });
    document.body.appendChild(accountSheetEl);
    return accountSheetEl;
  }

  function openAccountSheet({ fromRoute = false } = {}) {
    ensureAccountSheet();
    if (!fromRoute && window.CoreRoute && CoreRoute.hash !== '#/account') {
      returnHashBeforeAccount = CoreRoute.hash || '#/';
    }
    manageDevicesMode = false;
    renderAccountSheet();
    accountSheetEl.hidden = false;
    document.body.classList.add('core-sheet-open');
  }

  function closeAccountSheet() {
    if (!accountSheetEl || accountSheetEl.hidden) return;
    accountSheetEl.hidden = true;
    document.body.classList.remove('core-sheet-open');
    if (window.CoreRoute && CoreRoute.view && CoreRoute.view() === 'account') {
      CoreRoute.hash = returnHashBeforeAccount && returnHashBeforeAccount !== '#/account' ? returnHashBeforeAccount : '#/';
    }
  }

  function navFromSheet(targetHash) {
    accountSheetEl.hidden = true;
    document.body.classList.remove('core-sheet-open');
    if (window.CoreRoute) {
      if (CoreRoute.hash === targetHash) window.dispatchEvent(new Event('hashchange'));
      else CoreRoute.hash = targetHash;
    } else {
      location.hash = targetHash;
    }
  }

  function renderAccountSheet() {
    ensureAccountSheet();
    const rtl = isRtl();
    const active = getActiveAccount();
    const accounts = readAccounts();
    const others = active ? accounts.filter(a => a.id !== active.id) : [];
    const histSaving = window.CoreSearchHistory?.isSavingEnabled?.() !== false;
    const favCount = window.CoreFavorites?.list?.()?.length || 0;
    const persOn = window.CoreUserPrefs?.get?.('personalizeSearch') !== false;

    accountSheetEl.dir = rtl ? 'rtl' : 'ltr';
    accountSheetEl.innerHTML = `
      <section class="core-acct-sheet" role="dialog" aria-modal="true" aria-label="${esc(L('حساب Core', 'Core Account'))}">
        <header class="core-acct-top">
          <button type="button" class="core-acct-close" data-act="close" aria-label="${esc(L('إغلاق', 'Close'))}">${IC.close}</button>
          <div class="core-acct-wordmark"><img src="${esc(getWordmarkSrc())}" alt="Core" width="76" height="27"></div>
          <span class="core-acct-spacer"></span>
        </header>

        <div class="core-acct-scroll">
          ${active ? `
            <div class="core-m3-group core-switcher-card ${switcherExpanded ? 'is-expanded' : ''}">
              <button type="button" class="core-acct-primary" data-act="toggle-switcher" aria-expanded="${switcherExpanded}">
                ${avatarHtml(active, 'av-48')}
                <span class="core-acct-id">
                  <strong>${esc(active.name)}</strong>
                  <small dir="ltr">${esc(active.username)}</small>
                </span>
                <span class="core-chev-pill ${switcherExpanded ? 'up' : ''}" aria-hidden="true">${IC.chevDown}</span>
              </button>

              ${switcherExpanded ? `
                <div class="core-switcher-drawer">
                  ${others.map(a => `
                    <div class="core-other-acct-wrap">
                      <button type="button" class="core-other-acct" data-switch-id="${esc(a.id)}">
                        ${avatarHtml(a, 'av-38')}
                        <span class="core-acct-id">
                          <strong>${esc(a.name)}</strong>
                          <small dir="ltr">${esc(a.username)}</small>
                        </span>
                      </button>
                      ${manageDevicesMode ? `<button type="button" class="core-rm-acct" data-rm-id="${esc(a.id)}" title="${esc(L('إزالة من الجهاز', 'Remove'))}">${IC.close}</button>` : ''}
                    </div>
                  `).join('')}

                  <button type="button" class="core-switcher-action" data-act="add-account">
                    <span class="core-row-ic">${IC.userPlus}</span>
                    <span>${esc(L('التسجيل بحساب آخر', 'Sign in with another account'))}</span>
                  </button>
                  <button type="button" class="core-switcher-action" data-act="manage-device-accounts">
                    <span class="core-row-ic">${IC.userGear}</span>
                    <span>${esc(manageDevicesMode ? L('إنهاء إدارة الحسابات', 'Done managing accounts') : L('إدارة الحسابات على هذا الجهاز', 'Manage accounts on this device'))}</span>
                  </button>
                  ${manageDevicesMode ? `
                    <button type="button" class="core-switcher-action danger" data-act="logout-active">
                      <span class="core-row-ic">${IC.logout}</span>
                      <span>${esc(L(`تسجيل الخروج من ${active.name}`, `Sign out of ${active.name}`))}</span>
                    </button>
                  ` : ''}
                </div>
              ` : ''}
            </div>

            <a class="core-manage-pill" href="${ACCOUNT_URL}" target="_blank" rel="noopener noreferrer">
              <img class="core-c-mark" src="${esc(getCLogoSrc())}" alt="" width="24" height="24">
              <span>${esc(L('إدارة حسابك على Core', 'Manage your Core Account'))}</span>
            </a>
          ` : `
            <div class="core-m3-group core-guest-card">
              <div class="core-guest-head">
                <img class="core-c-mark lg" src="${esc(getCLogoSrc())}" alt="Core" width="40" height="40">
                <div>
                  <strong>${esc(L('سجّل الدخول إلى حسابك على Core', 'Sign in to your Core Account'))}</strong>
                  <small>${esc(L('للتبديل بين حساباتك وحفظ سجلّ البحث والعناصر المفضلة عبر Core.', 'Switch between accounts and keep your search history & favorites synced across Core.'))}</small>
                </div>
              </div>
              <button type="button" class="core-signin-cta" data-act="signin-now">${esc(L('تسجيل الدخول', 'Sign in'))}</button>
            </div>
          `}

          <!-- History & Delete History -->
          <div class="core-m3-group">
            <button type="button" class="core-m3-row" data-nav="#/history">
              <span class="core-row-ic">${IC.history}</span>
              <span class="core-row-lbl">${esc(L('سجلّ البحث', 'Search history'))}</span>
              <span class="core-row-val">${esc(histSaving ? L('يتم حفظ السجلّ', 'Saving') : L('متوقّف', 'Paused'))}</span>
            </button>
            <button type="button" class="core-m3-row" data-act="open-delete-range">
              <span class="core-row-ic">${IC.delHist}</span>
              <span class="core-row-lbl">${esc(L('حذف سجلّ البحث', 'Delete search history'))}</span>
              <span class="core-row-val chev">${IC.chevEnd}</span>
            </button>
          </div>

          <!-- Favorites (replaces Google Saved & omits Profile) -->
          <div class="core-m3-group">
            <button type="button" class="core-m3-row" data-nav="#/favorites">
              <span class="core-row-ic">${IC.bookmark}</span>
              <span class="core-row-lbl">${esc(L('العناصر المفضلة', 'Favorites'))}</span>
              <span class="core-row-val">${favCount ? esc(String(favCount)) : `<span class="chev">${IC.chevEnd}</span>`}</span>
            </button>
          </div>

          <!-- Personalization, SafeSearch, Language -->
          <div class="core-m3-group">
            <button type="button" class="core-m3-row" data-nav="#/settings?sub=personalize">
              <span class="core-row-ic">${IC.personalize}</span>
              <span class="core-row-lbl">${esc(L('تخصيص البحث', 'Search personalization'))}</span>
              <span class="core-row-val">${esc(persOn ? L('مفعَّل', 'On') : L('متوقّف', 'Off'))}</span>
            </button>
            <button type="button" class="core-m3-row" data-nav="#/safesearch">
              <span class="core-row-ic">${IC.shield}</span>
              <span class="core-row-lbl">${esc(L('البحث الآمن', 'SafeSearch'))}</span>
              <span class="core-row-val">${esc(safeModeLabel())}</span>
            </button>
            <button type="button" class="core-m3-row" data-nav="#/preferences">
              <span class="core-row-ic">${IC.globe}</span>
              <span class="core-row-lbl">${esc(L('اللغة', 'Language'))}</span>
              <span class="core-row-val">${esc(curLangName())}</span>
            </button>
          </div>

          <!-- Split Bottom Row: More Settings + Help -->
          <div class="core-m3-split">
            <button type="button" class="core-m3-pill" data-nav="#/settings">
              <span class="core-row-ic">${IC.settings}</span>
              <span>${esc(L('إعدادات إضافية', 'More settings'))}</span>
            </button>
            <button type="button" class="core-m3-pill" data-act="open-help">
              <span class="core-row-ic">${IC.help}</span>
              <span>${esc(L('مساعدة', 'Help'))}</span>
            </button>
          </div>

          ${active ? `
            <div class="core-signout-row">
              <button type="button" class="core-signout-btn" data-act="logout-active">
                ${IC.logout}
                <span>${esc(L('تسجيل الخروج', 'Sign out'))}</span>
              </button>
            </div>
          ` : ''}

          <footer class="core-acct-foot">
            <a href="/privacy/" data-nav="#/privacy">${esc(L('سياسة الخصوصية', 'Privacy Policy'))}</a>
            <span aria-hidden="true">•</span>
            <a href="/terms/" data-nav="#/terms">${esc(L('بنود الخدمة', 'Terms of Service'))}</a>
          </footer>
        </div>
      </section>
    `;

    accountSheetEl.querySelectorAll('[data-nav]').forEach(el => {
      el.onclick = e => {
        e.preventDefault();
        navFromSheet(el.dataset.nav);
      };
    });
    accountSheetEl.querySelectorAll('[data-switch-id]').forEach(el => {
      el.onclick = () => {
        switcherExpanded = false;
        switchAccount(el.dataset.switchId);
      };
    });
    accountSheetEl.querySelectorAll('[data-rm-id]').forEach(el => {
      el.onclick = async e => {
        e.stopPropagation();
        await removeAccount(el.dataset.rmId);
      };
    });
    accountSheetEl.querySelectorAll('[data-act]').forEach(el => {
      el.onclick = async () => {
        const act = el.dataset.act;
        if (act === 'close') closeAccountSheet();
        else if (act === 'toggle-switcher') { switcherExpanded = !switcherExpanded; renderAccountSheet(); }
        else if (act === 'add-account') void startLogin({ addAccount: true });
        else if (act === 'signin-now') void startLogin({ addAccount: false });
        else if (act === 'manage-device-accounts') { manageDevicesMode = !manageDevicesMode; renderAccountSheet(); }
        else if (act === 'logout-active') {
          if (active) await removeAccount(active.id);
          if (!readAccounts().length) await logoutAll();
        }
        else if (act === 'open-delete-range') openDeleteHistoryDialog();
        else if (act === 'open-help') openHelpDialog();
      };
    });
  }

  /* --- 7. 5-Range Delete Search History Dialog (30m, 1h, 3h, 24h, all) --- */
  function openDeleteHistoryDialog(onComplete) {
    let dlg = document.getElementById('core-del-hist-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'core-del-hist-dlg';
      dlg.className = 'core-m3-dialog';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
    const H = window.CoreSearchHistory;
    const ranges = [
      { k: '30m', ar: 'حذف آخر 30 دقيقة', en: 'Last 30 minutes' },
      { k: '1h',  ar: 'حذف آخر ساعة',     en: 'Last 1 hour' },
      { k: '3h',  ar: 'حذف آخر 3 ساعات',  en: 'Last 3 hours' },
      { k: '24h', ar: 'حذف آخر يوم',      en: 'Last 24 hours' },
      { k: 'all', ar: 'حذف البحث كامل',   en: 'All time (Delete entire history)', danger: true }
    ];
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <header class="core-m3-dlg-head">
          <h3>${esc(L('حذف سجلّ البحث', 'Delete search history'))}</h3>
          <button type="button" class="core-icon-x" data-close>${IC.close}</button>
        </header>
        <p class="core-m3-dlg-sub">${esc(L('اختر الفترة الزمنية التي تريد حذف عمليات البحث المسجّلة خلالها من حسابك الحالي:', 'Choose the time range to delete from your current account’s search history:'))}</p>
        <div class="core-del-range-list">
          ${ranges.map(r => {
            const c = H?.countByRange ? H.countByRange(r.k) : 0;
            return `<button type="button" class="core-del-range-btn ${r.danger ? 'danger' : ''}" data-rk="${r.k}">
              <span>${esc(L(r.ar, r.en))}</span>
              <small>${esc(c ? `${c}` : '0')}</small>
            </button>`;
          }).join('')}
        </div>
      </div>`;
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-rk]').forEach(btn => {
      btn.onclick = () => {
        const rk = btn.dataset.rk;
        const res = H?.deleteByRange ? H.deleteByRange(rk) : { removed: 0 };
        dlg.close();
        if (onComplete) onComplete();
        if (accountSheetEl && !accountSheetEl.hidden) renderAccountSheet();
        const msg = rk === 'all'
          ? L('تم حذف سجلّ البحث بالكامل', 'Cleared all search history')
          : L(`تم حذف عمليات البحث المحددة (${res.removed})`, `Deleted ${res.removed} searches`);
        showToast(msg, res.restore ? L('تراجع', 'Undo') : '', res.restore ? () => {
          res.restore();
          if (onComplete) onComplete();
        } : null);
      };
    });
    dlg.showModal();
  }

  /* --- 8. Help Center Dialog --- */
  function openHelpDialog() {
    let dlg = document.getElementById('core-help-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'core-help-dlg';
      dlg.className = 'core-m3-dialog';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <header class="core-m3-dlg-head">
          <h3>${esc(L('مساعدة Core', 'Core Help'))}</h3>
          <button type="button" class="core-icon-x" data-close>${IC.close}</button>
        </header>
        <div class="core-help-cards">
          <a class="core-help-item" href="/learn/" data-hnav="#/learn">
            <strong>${esc(L('دليل استخدام بحث Core', 'How Core Search works'))}</strong>
            <small>${esc(L('تعرّف على نوافذ البحث، البحث الإسلامي، الصور، والأبحاث العلمية.', 'Learn about search windows, Islamic library, media & scientific search.'))}</small>
          </a>
          <a class="core-help-item" href="/safesearch/" data-hnav="#/safesearch">
            <strong>${esc(L('إدارة البحث الآمن', 'Manage SafeSearch'))}</strong>
            <small>${esc(L('التحكم في فلترة المحتوى الحساس أو تمويه الصور والفيديوهات.', 'Filter explicit queries or blur sensitive images and videos.'))}</small>
          </a>
          <a class="core-help-item" href="/trace/" data-hnav="#/trace">
            <strong>${esc(L('تشخيص الاتصال والشفافية (Core Trace)', 'Network & Privacy Diagnostics'))}</strong>
            <small>${esc(L('فحص سرعة الشبكة ومراجعة الطلبات التي يُجريها متصفحك.', 'Check connection quality and inspect browser requests locally.'))}</small>
          </a>
          <a class="core-help-item" href="mailto:hello@coree.uu.me">
            <strong>${esc(L('التواصل وإرسال ملاحظات', 'Send feedback & support'))}</strong>
            <small dir="ltr">hello@coree.uu.me</small>
          </a>
        </div>
      </div>`;
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-hnav]').forEach(a => {
      a.onclick = e => {
        e.preventDefault();
        dlg.close();
        navFromSheet(a.dataset.hnav);
      };
    });
    dlg.showModal();
  }

  /* --- 9. Full Google-Style Utility Views (#v-account-pages):
         - #/settings (Privacy & safety | Other settings | ?sub=personalize)
         - #/safesearch (3-radio SafeSearch page)
         - #/preferences (Language & Region page with 22 languages)
         - #/history (Per-account Search History + 8h sync + 5-range delete)
         - #/favorites (Saved Favorites across Web, Images, Videos, Quran/Islam, Audio, Research)
     ---------------------------------------------------------------------- */
  let settingsTab = 'privacy'; // 'privacy' | 'other'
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

  function utilTopbarHtml(titleText, { backTo = '' } = {}) {
    return `
      <header class="core-util-topbar">
        <div class="core-util-topbar-start">
          ${backTo ? `<a class="core-util-back" href="${esc(backTo)}" data-route="${esc(backTo)}" aria-label="${esc(L('رجوع', 'Back'))}">${IC.back}</a>` : ''}
          <a class="core-util-logo" href="/" data-route="#/" aria-label="Core">
            <img src="${esc(getWordmarkSrc())}" alt="Core" width="76" height="27">
          </a>
          <h1 class="core-util-headtitle">${esc(titleText)}</h1>
        </div>
        <div class="core-util-topbar-end">
          <button type="button" class="core-util-auth" data-core-auth-slot="util"></button>
        </div>
      </header>
    `;
  }

  function utilFooterHtml() {
    return `
      <footer class="core-util-footer">
        <div class="core-util-footlinks">
          <a href="mailto:hello@coree.uu.me">${esc(L('الملاحظات', 'Feedback'))}</a>
          <button type="button" data-util-help>${esc(L('مساعدة', 'Help'))}</button>
          <a href="/privacy/" data-route="#/privacy">${esc(L('الخصوصية', 'Privacy'))}</a>
          <a href="/terms/" data-route="#/terms">${esc(L('البنود', 'Terms'))}</a>
        </div>
      </footer>
    `;
  }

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

    const themeLabel = themeMode === 'system'
      ? L('المظهر التلقائي للجهاز', 'Device default')
      : themeMode === 'dark' ? L('مفعَّل', 'On') : L('متوقّف', 'Off');

    const vidLabel = vidMode === 'off'
      ? L('متوقّفة', 'Off')
      : vidMode === 'wifi' ? L('على شبكة Wi‑Fi فقط', 'Only on Wi‑Fi') : L('مفعَّلة', 'On');

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('إعدادات البحث', 'Search settings'))}
      <nav class="core-settings-tabs" aria-label="${esc(L('أقسام الإعدادات', 'Settings sections'))}">
        <button type="button" class="core-stab ${settingsTab === 'privacy' ? 'active' : ''}" data-stab="privacy">${esc(L('الخصوصية والأمان', 'Privacy & safety'))}</button>
        <button type="button" class="core-stab ${settingsTab === 'other' ? 'active' : ''}" data-stab="other">${esc(L('إعدادات أخرى', 'Other settings'))}</button>
      </nav>

      <div class="core-util-container">
        ${settingsTab === 'privacy' ? `
          <section class="core-set-sec">
            <h2>${esc(L('النشاط', 'Activity'))}</h2>
            <div class="core-set-card">
              <a class="core-set-row" href="/history/" data-route="#/history">
                <div class="core-set-row-main">
                  <strong>${esc(L('سجلّ البحث', 'Search history'))}</strong>
                  <small>${esc(L('إدارة عمليات البحث المحفوظة في هذا الحساب ومزامنتها أو حذفها', 'Manage, sync or delete searches saved to this account'))}</small>
                </div>
                <div class="core-set-row-end">
                  <span>${esc(histSaving ? L('يتم حفظ السجلّ', 'Saving') : L('متوقّف', 'Paused'))}</span>
                  <i class="chev">${IC.chevEnd}</i>
                </div>
              </a>
            </div>
          </section>

          <section class="core-set-sec">
            <h2>${esc(L('المحتوى', 'Content'))}</h2>
            <div class="core-set-card">
              <a class="core-set-row" href="/settings/?sub=personalize" data-route="#/settings?sub=personalize">
                <div class="core-set-row-main">
                  <strong>${esc(L('تخصيص البحث', 'Search personalization'))}</strong>
                  <small>${esc(L('اقتراحات وسجلّ ونتائج مخصّصة لك', 'Personalized suggestions, recent context and regional relevance'))}</small>
                </div>
                <div class="core-set-row-end">
                  <span>${esc(persOn ? L('مفعَّل', 'On') : L('متوقّف', 'Off'))}</span>
                  <i class="chev">${IC.chevEnd}</i>
                </div>
              </a>
              <a class="core-set-row" href="/safesearch/" data-route="#/safesearch">
                <div class="core-set-row-main">
                  <strong>${esc(L('البحث الآمن', 'SafeSearch'))}</strong>
                  <small>${esc(L('فلترة المحتوى الفاضح أو تمويه الصور والفيديوهات الحساسة', 'Filter explicit content or blur sensitive images and videos'))}</small>
                </div>
                <div class="core-set-row-end">
                  <span>${esc(safeModeLabel(safeMode))}</span>
                  <i class="chev">${IC.chevEnd}</i>
                </div>
              </a>
            </div>
          </section>

          <section class="core-set-sec">
            <h2>${esc(L('خيارات إضافية', 'More options'))}</h2>
            <div class="core-set-card">
              <a class="core-set-row" href="${ACCOUNT_URL}" target="_blank" rel="noopener noreferrer">
                <div class="core-set-row-main">
                  <strong>${esc(L('إعدادات حساب Core', 'Core Account settings'))}</strong>
                  <small>${esc(L('إدارة بيانات حسابك الموحّد والأمان عبر خدمات Core', 'Manage your unified Core Account profile and security'))}</small>
                </div>
                <div class="core-set-row-end">
                  <i class="ext">${IC.ext}</i>
                </div>
              </a>
            </div>
          </section>
        ` : `
          <section class="core-set-sec">
            <h2>${esc(L('اللغة', 'Language'))}</h2>
            <div class="core-set-card">
              <a class="core-set-row" href="/preferences/" data-route="#/preferences">
                <div class="core-set-row-main">
                  <strong>${esc(L('اللغة والمنطقة', 'Language & region'))}</strong>
                  <small>${esc(L('اللغة والمنطقة اللتان تظهر بهما واجهة ونتائج البحث', 'Display language, results language filter and search region'))}</small>
                </div>
                <div class="core-set-row-end">
                  <span>${esc(curLangName())}</span>
                  <i class="chev">${IC.chevEnd}</i>
                </div>
              </a>
            </div>
          </section>

          <section class="core-set-sec">
            <h2>${esc(L('المظهر وتجربة البحث', 'Appearance & search'))}</h2>
            <div class="core-set-card">
              <button type="button" class="core-set-row" data-open-theme-dlg>
                <div class="core-set-row-main">
                  <strong>${esc(L('المظهر الداكن', 'Dark theme'))}</strong>
                </div>
                <div class="core-set-row-end">
                  <span>${esc(themeLabel)}</span>
                </div>
              </button>

              <button type="button" class="core-set-row" data-open-video-dlg>
                <div class="core-set-row-main">
                  <strong>${esc(L('تشغيل معاينات الفيديوهات تلقائيًا', 'Autoplay video previews'))}</strong>
                </div>
                <div class="core-set-row-end">
                  <span>${esc(vidLabel)}</span>
                </div>
              </button>

              <div class="core-set-row switch-row">
                <div class="core-set-row-main">
                  <strong>${esc(L('الإكمال التلقائي باستخدام طلبات البحث الرائجة', 'Autocomplete with trending searches'))}</strong>
                  <small>${esc(L('عرض عمليات البحث الشائعة والاقتراحات الفورية أثناء الكتابة', 'Show popular searches and live autocomplete suggestions'))}</small>
                </div>
                <button type="button" role="switch" aria-checked="${trendOn}" class="core-m3-switch ${trendOn ? 'on' : ''}" data-toggle-trend>
                  <span class="sw-knob"></span>
                </button>
              </div>
            </div>
          </section>
        `}
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    host.querySelectorAll('[data-stab]').forEach(b => {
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
    if (themeBtn) themeBtn.onclick = () => openRadioChoiceDialog({
      title: L('المظهر الداكن', 'Dark theme'),
      current: themeMode,
      options: [
        { v: 'system', ar: 'المظهر التلقائي للجهاز', en: 'Device default' },
        { v: 'dark',   ar: 'مفعَّل (داكن)',          en: 'Dark' },
        { v: 'light',  ar: 'متوقّف (فاتح)',          en: 'Light' }
      ],
      onPick: val => { window.CoreUserPrefs.set('themeMode', val); renderSettingsView(host, params); }
    });
    const vidBtn = host.querySelector('[data-open-video-dlg]');
    if (vidBtn) vidBtn.onclick = () => openRadioChoiceDialog({
      title: L('تشغيل معاينات الفيديوهات تلقائيًا', 'Autoplay video previews'),
      current: vidMode,
      options: [
        { v: 'on',   ar: 'مفعَّلة',                en: 'On' },
        { v: 'wifi', ar: 'على شبكة Wi‑Fi فقط',     en: 'Only on Wi‑Fi' },
        { v: 'off',  ar: 'متوقّفة',                en: 'Off' }
      ],
      onPick: val => { window.CoreUserPrefs.set('videoAutoplay', val); renderSettingsView(host, params); }
    });
    bindUtilHelp(host);
  }

  function openRadioChoiceDialog({ title, current, options, onPick }) {
    let dlg = document.getElementById('core-radio-choice-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'core-radio-choice-dlg';
      dlg.className = 'core-m3-dialog';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box">
        <header class="core-m3-dlg-head">
          <h3>${esc(title)}</h3>
          <button type="button" class="core-icon-x" data-close>${IC.close}</button>
        </header>
        <div class="core-radio-dlg-list">
          ${options.map(o => `
            <button type="button" class="core-radio-dlg-item ${o.v === current ? 'sel' : ''}" data-val="${esc(o.v)}">
              <span class="radio-dot"><i></i></span>
              <span>${esc(L(o.ar, o.en))}</span>
            </button>
          `).join('')}
        </div>
      </div>`;
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-val]').forEach(b => {
      b.onclick = () => { dlg.close(); onPick(b.dataset.val); };
    });
    dlg.showModal();
  }

  function renderPersonalizePage(host) {
    const persOn = window.CoreUserPrefs?.get?.('personalizeSearch') !== false;
    const histSaving = window.CoreSearchHistory?.isSavingEnabled?.() !== false;
    const dockSmart = window.CoreUserPrefs?.get?.('smartDockOrder') !== false;

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('تخصيص البحث', 'Search personalization'), { backTo: '#/settings' })}
      <div class="core-util-container">
        <p class="core-util-lead">${esc(L('يتيح تخصيص البحث عرض اقتراحات وعمليات بحث حديثة ونتائج إقليمية أدق بناءً على تفضيلاتك على Core.', 'Search personalization tailors autocomplete, recent searches, and regional context on Core.'))}</p>
        <div class="core-set-card">
          <div class="core-set-row switch-row">
            <div class="core-set-row-main">
              <strong>${esc(L('تخصيص البحث والاقتراحات', 'Personalize search & suggestions'))}</strong>
              <small>${esc(L('استخدام عمليات البحث الأخيرة والمنطقة لتحسين النتائج المقترحة', 'Use recent searches and region to improve relevant suggestions'))}</small>
            </div>
            <button type="button" role="switch" aria-checked="${persOn}" class="core-m3-switch ${persOn ? 'on' : ''}" data-sw="pers"><span class="sw-knob"></span></button>
          </div>

          <div class="core-set-row switch-row">
            <div class="core-set-row-main">
              <strong>${esc(L('حفظ سجلّ البحث', 'Save search history'))}</strong>
              <small>${esc(L('حفظ عمليات البحث في حسابك الحالي مع مزامنة تلقائية كل 8 ساعات', 'Store searches in your active account with automatic 8-hour sync'))}</small>
            </div>
            <button type="button" role="switch" aria-checked="${histSaving}" class="core-m3-switch ${histSaving ? 'on' : ''}" data-sw="hist"><span class="sw-knob"></span></button>
          </div>

          <div class="core-set-row switch-row">
            <div class="core-set-row-main">
              <strong>${esc(L('ترتيب شريط التطبيقات حسب الاستخدام', 'Smart app dock ordering'))}</strong>
              <small>${esc(L('إبراز تطبيقات Core الأكثر استخدامًا في الصفحة الرئيسية تلقائيًا', 'Automatically surface your most-used Core apps first on Home'))}</small>
            </div>
            <button type="button" role="switch" aria-checked="${dockSmart}" class="core-m3-switch ${dockSmart ? 'on' : ''}" data-sw="dock"><span class="sw-knob"></span></button>
          </div>

          <button type="button" class="core-set-row" data-open-blocked>
            <div class="core-set-row-main">
              <strong>${esc(L('إدارة المواقع المستبعدة والنتائج المخفية', 'Manage blocked sites & hidden results'))}</strong>
              <small>${esc(L('مراجعة أو استعادة المواقع التي قمت باستبعادها من نتائج بحث Core', 'Review or restore domains hidden from Core Search results'))}</small>
            </div>
            <div class="core-set-row-end"><i class="chev">${IC.chevEnd}</i></div>
          </button>
        </div>
      </div>
      ${utilFooterHtml()}
    `;
    syncButtons();
    host.querySelectorAll('[data-sw]').forEach(b => {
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

  /* --- SafeSearch Page (#/safesearch — Screenshot 6 exact layout) --- */
  function renderSafeSearchView(host) {
    const cur = window.CoreSafeSearch?.getMode?.() || 'filter';
    const options = [
      {
        id: 'filter',
        arTitle: 'فلترة',
        enTitle: 'Filter',
        arDesc: 'تساعد هذه الميزة في فلترة الصور والنصوص والروابط الفاضحة وحجب نوافذ البحث عند البحث عن محتوى للبالغين.',
        enDesc: 'Helps filter out explicit images, text, links, and hides search windows on adult queries.'
      },
      {
        id: 'blur',
        arTitle: 'تمويه',
        enTitle: 'Blur',
        arDesc: 'تساعد هذه الميزة في تمويه الصور والفيديوهات الحساسة، ولكن قد يظلّ بإمكانك رؤية النصوص والروابط العادية.',
        enDesc: 'Helps blur sensitive images and video previews while still allowing standard text and web links.'
      },
      {
        id: 'off',
        arTitle: 'إيقاف',
        enTitle: 'Off',
        arDesc: 'ستظهر كل النتائج ذات الصلة بطلب بحثك، حتى إذا كانت فاضحة.',
        enDesc: 'Shows all relevant results for your search query, even if they are explicit.'
      }
    ];

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('البحث الآمن', 'SafeSearch'), { backTo: '#/settings' })}
      <div class="core-util-container narrow">
        <p class="core-util-lead">
          ${esc(L('عند تفعيل ميزة «البحث الآمن»، تساعدك في إخفاء المحتوى الفاضح في نتائج البحث على Core، مثل المشاهد العنيفة أو الإباحية. ينطبق هذا الإعداد على هذا المتصفح وعلى أي عمليات بحث تُجريها.', 'When SafeSearch is on, it helps hide explicit content on Core Search. Your setting applies immediately across web results, search windows, images, and videos.'))}
        </p>

        <div class="core-safe-radiocard" role="radiogroup" aria-label="${esc(L('وضع البحث الآمن', 'SafeSearch mode'))}">
          ${options.map(o => {
            const active = cur === o.id;
            return `
              <button type="button" role="radio" aria-checked="${active}" class="core-safe-opt ${active ? 'selected' : ''}" data-safemode="${o.id}">
                <div class="core-safe-opt-txt">
                  <strong>${esc(L(o.arTitle, o.enTitle))}</strong>
                  <p>${esc(L(o.arDesc, o.enDesc))}</p>
                </div>
                <span class="radio-dot"><i></i></span>
              </button>
            `;
          }).join('')}
        </div>

        <details class="core-safe-more">
          <summary>
            <span>${esc(L('مزيد من المعلومات عن «البحث الآمن»', 'More about SafeSearch'))}</span>
            <i class="chev">${IC.chevDown}</i>
          </summary>
          <div class="core-safe-more-body">
            <p>${esc(L('• وضع «فلترة»: يمنع عرض النتائج ونوافذ البحث عند إدخال عبارات بحث إباحية أو فاضحة باللغتين العربية والإنجليزية، ويعرض تنبيه تقييد البحث الآمن.', '• Filter mode blocks explicit adult searches in Arabic & English, hiding search windows and results behind a SafeSearch restriction banner.'))}</p>
            <p>${esc(L('• وضع «تمويه»: يطبّق تمويهًا بصريًا على الصور ومعاينات الفيديو لحمايتك من المشاهد المفاجئة مع إبقاء نتائج النصوص متاحة.', '• Blur mode applies Gaussian blur over image thumbnails, lightboxes, and video previews while keeping text results accessible.'))}</p>
          </div>
        </details>
      </div>
      ${utilFooterHtml()}
    `;
    syncButtons();
    host.querySelectorAll('[data-safemode]').forEach(btn => {
      btn.onclick = () => {
        const m = btn.dataset.safemode;
        window.CoreSafeSearch?.setMode?.(m);
        renderSafeSearchView(host);
        showToast(L(`تم ضبط البحث الآمن على: ${safeModeLabel(m)}`, `SafeSearch set to: ${safeModeLabel(m)}`));
      };
    });
    bindUtilHelp(host);
  }

  /* --- Language & Region Page (#/preferences — Screenshot 7 exact layout) --- */
  function renderPreferencesView(host) {
    const langs = window.CoreLang?.list?.() || [];
    const activeCode = curLang();
    const resLang = window.CoreUserPrefs?.get?.('resultsLang') || 'auto';
    const resLangName = resLang === 'auto'
      ? L('تلقائي (كل اللغات)', 'Automatic (all languages)')
      : (langs.find(x => x.c === resLang)?.n || resLang);
    const place = window.CoreRegion?.getPlace?.();
    const regionLabel = place ? (window.CoreRegion.nameOf(place) || place.country || place.cc) : L('المنطقة الحالية (تلقائي)', 'Current region (automatic)');

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('إعدادات البحث', 'Search settings'), { backTo: '#/settings?tab=other' })}
      <div class="core-util-container narrow">
        <div class="core-subpage-hero">
          <h2>${esc(L('اللغة والمنطقة', 'Language & region'))}</h2>
        </div>

        <div class="core-pref-stack">
          <button type="button" class="core-pref-card" data-open-disp-lang>
            <div class="core-pref-txt">
              <strong>${esc(L('لغة العرض', 'Display language'))}</strong>
              <small>${esc(L('اللغة المستخدَمة في عرض أزرار ونصوص واجهة Core', 'The language used across Core menus, buttons, and interface text'))}</small>
            </div>
            <div class="core-pref-val">
              <span>${esc(curLangName())}</span>
              <i class="chev">${IC.chevEnd}</i>
            </div>
          </button>

          <button type="button" class="core-pref-card" data-open-res-lang>
            <div class="core-pref-txt">
              <strong>${esc(L('فلتر لغة النتائج', 'Results language filter'))}</strong>
              <small>${esc(L('تضييق نطاق نتائج البحث لعرضها بلغة أو أكثر تلقائيًا', 'Prefer search results in a specific language or automatically'))}</small>
            </div>
            <div class="core-pref-val">
              <span>${esc(resLangName)}</span>
              <i class="chev">${IC.chevEnd}</i>
            </div>
          </button>

          <button type="button" class="core-pref-card" data-open-region>
            <div class="core-pref-txt">
              <strong>${esc(L('منطقة النتائج', 'Results region'))}</strong>
              <small>${esc(L('عرض نتائج البحث استنادًا إلى المنطقة المحدّدة', 'Show search results relevant to your selected region'))}</small>
            </div>
            <div class="core-pref-val">
              <span>${esc(regionLabel)}</span>
              <i class="chev">${IC.chevEnd}</i>
            </div>
          </button>
        </div>

        <section class="core-lang-grid-sec">
          <h3>${esc(L(`جميع اللغات المدعومة (${langs.length})`, `All supported languages (${langs.length})`))}</h3>
          <div class="core-lang-grid">
            ${langs.map(l => `
              <button type="button" class="core-lang-chip ${l.c === activeCode ? 'active' : ''}" data-pick-lang="${esc(l.c)}">
                <span>${esc(l.n)}</span>
                <small dir="ltr">${esc(l.c.toUpperCase())}</small>
              </button>
            `).join('')}
          </div>
        </section>
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    host.querySelectorAll('[data-pick-lang]').forEach(b => {
      b.onclick = () => {
        window.CoreLang?.set?.(b.dataset.pickLang);
        renderPreferencesView(host);
      };
    });
    host.querySelector('[data-open-disp-lang]').onclick = () => openLanguageModal({
      title: L('اختيار لغة العرض', 'Choose display language'),
      current: activeCode,
      includeAuto: false,
      onPick: code => { window.CoreLang?.set?.(code); renderPreferencesView(host); }
    });
    host.querySelector('[data-open-res-lang]').onclick = () => openLanguageModal({
      title: L('فلتر لغة النتائج', 'Results language filter'),
      current: resLang,
      includeAuto: true,
      onPick: code => { window.CoreUserPrefs?.set?.('resultsLang', code); renderPreferencesView(host); }
    });
    host.querySelector('[data-open-region]').onclick = () => {
      if (window.CoreRegion?.openPicker) {
        window.CoreRegion.openPicker(() => renderPreferencesView(host));
      }
    };
    bindUtilHelp(host);
  }

  function openLanguageModal({ title, current, includeAuto, onPick }) {
    let dlg = document.getElementById('core-lang-modal');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'core-lang-modal';
      dlg.className = 'core-m3-dialog';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
    const langs = window.CoreLang?.list?.() || [];
    const renderList = (filter = '') => {
      const q = filter.trim().toLowerCase();
      const filtered = langs.filter(l => !q || l.n.toLowerCase().includes(q) || l.c.toLowerCase().includes(q));
      const box = dlg.querySelector('.core-lang-modal-list');
      box.innerHTML = (includeAuto && !q ? `
        <button type="button" class="core-radio-dlg-item ${current === 'auto' ? 'sel' : ''}" data-lcode="auto">
          <span class="radio-dot"><i></i></span>
          <span>${esc(L('تلقائي (كل اللغات)', 'Automatic (all languages)'))}</span>
        </button>` : '') + filtered.map(l => `
        <button type="button" class="core-radio-dlg-item ${current === l.c ? 'sel' : ''}" data-lcode="${esc(l.c)}">
          <span class="radio-dot"><i></i></span>
          <span>${esc(l.n)}</span>
          <small dir="ltr">${esc(l.c.toUpperCase())}</small>
        </button>
      `).join('');
      box.querySelectorAll('[data-lcode]').forEach(b => {
        b.onclick = () => { dlg.close(); onPick(b.dataset.lcode); };
      });
    };

    dlg.dir = isRtl() ? 'rtl' : 'ltr';
    dlg.innerHTML = `
      <div class="core-m3-dlg-box tall">
        <header class="core-m3-dlg-head">
          <h3>${esc(title)}</h3>
          <button type="button" class="core-icon-x" data-close>${IC.close}</button>
        </header>
        <div class="core-dlg-search">
          ${IC.search}
          <input type="search" placeholder="${esc(L('ابحث عن لغة…', 'Search language…'))}" autocomplete="off">
        </div>
        <div class="core-lang-modal-list"></div>
      </div>`;
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    const inp = dlg.querySelector('input');
    inp.oninput = () => renderList(inp.value);
    renderList('');
    dlg.showModal();
  }

  /* --- Search History Page (#/history) --- */
  function fmtTime(ts) {
    if (!ts) return '';
    try {
      return new Intl.DateTimeFormat(curLang(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts));
    } catch { return new Date(ts).toLocaleString(); }
  }

  function renderHistoryView(host) {
    const H = window.CoreSearchHistory;
    const allItems = H?.list?.() || [];
    const saving = H?.isSavingEnabled?.() !== false;
    const active = getActiveAccount();
    const syncMeta = H?.sync?.getMeta?.() || { lastSyncAt: 0 };
    const pendingSync = H?.sync?.getPending?.()?.length || 0;

    const filtered = allItems.filter(it => {
      if (historyFilterSec !== 'all' && it.section !== historyFilterSec) return false;
      if (historySearchQ && !it.q.toLowerCase().includes(historySearchQ.toLowerCase())) return false;
      return true;
    });

    const secLabels = {
      all: L('الكل', 'All'),
      images: L('الصور', 'Images'),
      videos: L('الفيديو', 'Videos'),
      islam: L('البحث الإسلامي', 'Islamic'),
      audio: L('الصوتيات', 'Audio'),
      ai: 'Core AI'
    };

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('سجلّ البحث', 'Search history'), { backTo: '#/settings' })}
      <div class="core-util-container">
        <div class="core-hist-banner">
          <div class="core-hist-banner-info">
            <strong>${esc(active ? L(`سجلّ بحث حساب ${active.name}`, `${active.name}’s Search History`) : L('سجلّ البحث على هذا الجهاز', 'Search History on this device'))}</strong>
            <small>${esc(L('يُحفظ السجلّ محليًا لكل حساب وتتم جدولة المزامنة الدورية كل 8 ساعات.', 'Saved per account with scheduled 8-hour background engine sync.'))}</small>
          </div>
          <div class="core-hist-banner-controls">
            <label class="core-inline-switch">
              <span>${esc(saving ? L('يتم حفظ السجلّ', 'Saving on') : L('الحفظ متوقّف', 'Saving paused'))}</span>
              <button type="button" role="switch" aria-checked="${saving}" class="core-m3-switch ${saving ? 'on' : ''}" data-toggle-hist-save><span class="sw-knob"></span></button>
            </label>
            <button type="button" class="core-m3-btn tonal" data-sync-now title="${esc(syncMeta.lastSyncAt ? fmtTime(syncMeta.lastSyncAt) : '')}">
              ${IC.sync}
              <span>${esc(pendingSync ? L(`مزامنة (${pendingSync})`, `Sync (${pendingSync})`) : L('متزامن · 8 س', 'Synced · 8h'))}</span>
            </button>
            <button type="button" class="core-m3-btn danger-tonal" data-open-del-sheet>
              ${IC.delHist}
              <span>${esc(L('حذف', 'Delete'))}</span>
            </button>
          </div>
        </div>

        <div class="core-util-searchbar">
          ${IC.search}
          <input id="core-hist-q" type="search" value="${esc(historySearchQ)}" placeholder="${esc(L('ابحث في سجلّ البحث…', 'Search your history…'))}" autocomplete="off">
        </div>

        <div class="core-filter-chips">
          ${Object.entries(secLabels).map(([k, lbl]) => `
            <button type="button" class="core-fchip ${historyFilterSec === k ? 'active' : ''}" data-hsec="${k}">${esc(lbl)}</button>
          `).join('')}
        </div>

        ${filtered.length ? `
          <div class="core-hist-list">
            ${filtered.map(it => {
              const targetHref = `#/search?q=${encodeURIComponent(it.q)}${it.section && it.section !== 'all' ? '&tab=' + encodeURIComponent(it.section) : ''}`;
              return `
                <article class="core-hist-item">
                  <a class="core-hist-link" href="${esc(targetHref)}" data-route="${esc(targetHref)}">
                    <span class="core-hist-ic">${IC.history}</span>
                    <div class="core-hist-txt">
                      <strong dir="auto">${esc(it.q)}</strong>
                      <small>${esc(secLabels[it.section] || it.section)} · ${esc(fmtTime(it.ts))}</small>
                    </div>
                  </a>
                  <button type="button" class="core-hist-del" data-del-hid="${esc(it.id)}" aria-label="${esc(L('حذف', 'Delete'))}">${IC.close}</button>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="core-empty-state">
            <div class="core-empty-ic">${IC.history}</div>
            <h3>${esc(L('لا توجد عمليات بحث محفوظة', 'No saved searches'))}</h3>
            <p>${esc(L('ستظهر هنا عمليات البحث التي تُجريها على Core عندما يكون حفظ السجلّ مفعّلًا.', 'Searches you run on Core will appear here while history saving is enabled.'))}</p>
          </div>
        `}
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    host.querySelector('[data-toggle-hist-save]').onclick = () => {
      H?.setSavingEnabled?.(!saving);
      renderHistoryView(host);
    };
    host.querySelector('[data-sync-now]').onclick = async () => {
      const r = await H?.sync?.syncNow?.({ force: true });
      renderHistoryView(host);
      showToast(r?.synced ? L('تمت مزامنة سجلّ البحث مع الخادم', 'Search history synced') : L('تم تحديث قائمة المزامنة الدورية (كل 8 ساعات)', 'Updated 8-hour sync queue'));
    };
    host.querySelector('[data-open-del-sheet]').onclick = () => openDeleteHistoryDialog(() => renderHistoryView(host));
    const qInput = host.querySelector('#core-hist-q');
    qInput.oninput = () => {
      historySearchQ = qInput.value;
      const pos = qInput.selectionStart;
      renderHistoryView(host);
      const nextInp = host.querySelector('#core-hist-q');
      if (nextInp) { nextInp.focus(); try { nextInp.setSelectionRange(pos, pos); } catch {} }
    };
    host.querySelectorAll('[data-hsec]').forEach(b => {
      b.onclick = () => { historyFilterSec = b.dataset.hsec; renderHistoryView(host); };
    });
    host.querySelectorAll('[data-del-hid]').forEach(b => {
      b.onclick = () => { H?.remove?.(b.dataset.delHid); renderHistoryView(host); };
    });
    bindUtilHelp(host);
  }

  /* --- Favorites Page (#/favorites — "العناصر المفضلة") --- */
  function renderFavoritesView(host) {
    const F = window.CoreFavorites;
    const items = F?.list?.(favFilterKind, favSearchQ) || [];
    const active = getActiveAccount();
    const kinds = [
      { k: 'all',      ar: 'الكل',               en: 'All' },
      { k: 'web',      ar: 'صفحات الويب',        en: 'Web' },
      { k: 'image',    ar: 'الصور',              en: 'Images' },
      { k: 'video',    ar: 'الفيديو',            en: 'Videos' },
      { k: 'islam',    ar: 'القرآن والإسلاميات', en: 'Quran & Islamic' },
      { k: 'audio',    ar: 'الصوتيات',           en: 'Audio' },
      { k: 'research', ar: 'الأبحاث العلمية',    en: 'Research' }
    ];
    const kindBadge = k => {
      const found = kinds.find(x => x.k === (k === 'quran' ? 'islam' : k));
      return found ? L(found.ar, found.en) : k;
    };

    host.dir = isRtl() ? 'rtl' : 'ltr';
    host.innerHTML = `
      ${utilTopbarHtml(L('العناصر المفضلة', 'Favorites'))}
      <div class="core-util-container">
        <div class="core-hist-banner">
          <div class="core-hist-banner-info">
            <strong>${esc(active ? L(`العناصر المفضلة في حساب ${active.name}`, `${active.name}’s Favorites`) : L('العناصر المفضلة المحفوظة', 'Saved Favorites'))}</strong>
            <small>${esc(L('احفظ أي نتيجة ويب أو صورة أو فيديو أو آية قرآنية أو بحث علمي من قائمة الثلاث نقاط (⋮) للرجوع إليها في أي وقت.', 'Save any web result, image, video, Quran verse, or paper via its 3-dot (⋮) menu.'))}</small>
          </div>
          ${items.length ? `<button type="button" class="core-m3-btn danger-tonal" data-clear-favs>${IC.delHist}<span>${esc(L('مسح الكل', 'Clear all'))}</span></button>` : ''}
        </div>

        <div class="core-util-searchbar">
          ${IC.search}
          <input id="core-fav-q" type="search" value="${esc(favSearchQ)}" placeholder="${esc(L('ابحث في العناصر المفضلة…', 'Search favorites…'))}" autocomplete="off">
        </div>

        <div class="core-filter-chips">
          ${kinds.map(x => `
            <button type="button" class="core-fchip ${favFilterKind === x.k ? 'active' : ''}" data-fkind="${x.k}">${esc(L(x.ar, x.en))}</button>
          `).join('')}
        </div>

        ${items.length ? `
          <div class="core-fav-grid">
            ${items.map(it => {
              const isExternal = Boolean(it.url && /^https?:\/\//i.test(it.url));
              const openHref = isExternal ? it.url : (it.route || '#/');
              return `
                <article class="core-fav-card kind-${esc(it.kind)}">
                  ${it.thumb ? `<a class="core-fav-thumb" href="${esc(openHref)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : `data-route="${esc(openHref)}"`}><img src="${esc(it.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer"></a>` : ''}
                  <div class="core-fav-body">
                    <div class="core-fav-meta">
                      <span class="core-fav-badge">${esc(kindBadge(it.kind))}</span>
                      ${it.subtitle ? `<small dir="auto">${esc(it.subtitle)}</small>` : ''}
                    </div>
                    <h3 dir="auto">
                      <a href="${esc(openHref)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : `data-route="${esc(openHref)}"`}>${esc(it.title)}</a>
                    </h3>
                    ${it.snippet ? `<p dir="auto">${esc(it.snippet)}</p>` : ''}
                    <div class="core-fav-actions">
                      ${it.route ? `<a class="core-fav-act" href="${esc(it.route)}" data-route="${esc(it.route)}">${esc(L('فتح في Core', 'Open in Core'))}</a>` : ''}
                      ${isExternal ? `<a class="core-fav-act" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${IC.ext}<span>${esc(L('المصدر', 'Source'))}</span></a>` : ''}
                      <button type="button" class="core-fav-act danger" data-rm-fav="${esc(it.id)}">${esc(L('إزالة', 'Remove'))}</button>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="core-empty-state">
            <div class="core-empty-ic">${IC.bookmark}</div>
            <h3>${esc(L('لا توجد عناصر مفضلة بعد', 'No favorites saved yet'))}</h3>
            <p>${esc(L('اضغط على زر النقاط الثلاث (⋮) بجانب أي نتيجة بحث أو صورة أو فيديو أو آية ثم اختر «إضافة إلى المفضلة».', 'Tap the 3-dot (⋮) button on any search result, image, video, or verse and choose “Add to Favorites”.'))}</p>
          </div>
        `}
      </div>
      ${utilFooterHtml()}
    `;

    syncButtons();
    const clr = host.querySelector('[data-clear-favs]');
    if (clr) clr.onclick = () => {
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
      if (nextInp) { nextInp.focus(); try { nextInp.setSelectionRange(pos, pos); } catch {} }
    };
    host.querySelectorAll('[data-fkind]').forEach(b => {
      b.onclick = () => { favFilterKind = b.dataset.fkind; renderFavoritesView(host); };
    });
    host.querySelectorAll('[data-rm-fav]').forEach(b => {
      b.onclick = () => {
        F?.remove?.(b.dataset.rmFav);
        renderFavoritesView(host);
        showToast(L('تمت الإزالة من العناصر المفضلة', 'Removed from Favorites'));
      };
    });
    bindUtilHelp(host);
  }

  function bindUtilHelp(host) {
    host.querySelectorAll('[data-util-help]').forEach(b => {
      b.onclick = () => openHelpDialog();
    });
  }

  function renderActiveUtilityPage(ev) {
    const host = ensureUtilHost();
    const hash = ev?.detail?.hash || (window.CoreRoute ? window.CoreRoute.hash : (location.hash || '#/'));
    const m = hash.match(/^#\/(\w+)(?:\/(\w+))?(?:\?(.*))?$/);
    const id = m?.[1] || 'home';
    const params = new URLSearchParams(m?.[3] || '');
    const isUtil = ['account', 'settings', 'safesearch', 'preferences', 'history', 'favorites'].includes(id);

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
    const route = window.CoreRoute ? CoreRoute.hash : location.hash;
    // Image card
    if (card.matches('.im-entry')) {
      const img = card.querySelector('img');
      const cap = card.querySelector('figcaption span')?.textContent?.trim() || img?.alt || L('صورة محفوظة', 'Saved image');
      const sub = card.querySelector('figcaption small')?.textContent?.trim() || 'Core Image';
      const thumb = img?.currentSrc || img?.src || '';
      return { kind: 'image', key: 'img:' + (thumb || cap), title: cap, subtitle: sub, thumb, url: thumb.startsWith('http') ? thumb : '', route };
    }
    // Video card
    if (card.matches('.vd-entry')) {
      const img = card.querySelector('.vd-thumb img');
      const title = card.querySelector('.vd-title')?.textContent?.trim() || L('فيديو محفوظ', 'Saved video');
      const sub = card.querySelector('.vd-sub')?.textContent?.trim() || 'Core Video';
      const thumb = img?.currentSrc || img?.src || '';
      return { kind: 'video', key: 'vid:' + (thumb || title), title, subtitle: sub, thumb, url: '', route };
    }
    // Audio card
    if (card.matches('.au-entry, .au-card')) {
      const title = card.querySelector('h3, strong, .au-title, .vd-title')?.textContent?.trim() || L('مقطع صوتي', 'Audio item');
      const sub = card.querySelector('small, .au-sub, .vd-sub')?.textContent?.trim() || 'Core Audio';
      const link = card.querySelector('a[href^="http"]')?.href || '';
      return { kind: 'audio', key: link || ('aud:' + title), title, subtitle: sub, url: link, route };
    }
    // Quran & Islamic cards
    if (card.matches('.is-ayahcard, .is-surahcard, .is-ayahrow, .is-hadith, .is-row')) {
      const isQuran = card.matches('.is-ayahcard, .is-surahcard, .is-ayahrow');
      const qText = card.querySelector('.is-qtext, .is-htext')?.textContent?.trim() || '';
      const head = card.querySelector('header a, strong, h3')?.textContent?.trim() || (isQuran ? L('آية قرآنية', 'Quranic Verse') : L('مرجع إسلامي', 'Islamic Reference'));
      const inAppLink = card.querySelector('a[href^="#/"]')?.getAttribute('href') || route;
      const extLink = card.querySelector('a[href^="http"]')?.href || '';
      return {
        kind: isQuran ? 'quran' : 'islam',
        key: (isQuran ? 'quran:' : 'islam:') + head + ':' + qText.slice(0, 60),
        title: head,
        subtitle: isQuran ? L('القرآن الكريم · Core', 'Holy Quran · Core') : L('المكتبة الإسلامية · Core', 'Islamic Library · Core'),
        snippet: qText.slice(0, 420),
        url: extLink,
        route: inAppLink
      };
    }
    // Research paper card
    if (card.matches('.rs-card')) {
      const title = card.querySelector('h3')?.textContent?.trim() || L('ورقة علمية', 'Research paper');
      const sub = card.querySelector('.rs-authors, .rs-meta')?.textContent?.trim() || 'Core Research';
      const snippet = card.querySelector('.rs-abs, p')?.textContent?.trim() || '';
      const extLink = card.querySelector('a[href^="http"]')?.href || '';
      const inApp = card.querySelector('a[href^="#/research"]')?.getAttribute('href') || route;
      return { kind: 'research', key: extLink || ('paper:' + title), title, subtitle: sub, snippet: snippet.slice(0, 360), url: extLink, route: inApp };
    }
    return null;
  }

  function openResultPopMenu(anchorBtn, itemData) {
    if (!itemData) return;
    if (!popMenuEl) {
      popMenuEl = document.createElement('div');
      popMenuEl.id = 'core-universal-favmenu';
      popMenuEl.className = 'core-pop-menu';
      popMenuEl.setAttribute('role', 'menu');
      popMenuEl.hidden = true;
      document.body.appendChild(popMenuEl);
    }
    const F = window.CoreFavorites;
    const saved = F?.has?.(itemData);
    popMenuEl.dir = isRtl() ? 'rtl' : 'ltr';
    popMenuEl.innerHTML = `
      <button type="button" role="menuitem" data-pop="fav" class="${saved ? 'is-saved' : ''}">
        ${saved ? IC.bookmarkFill : IC.bookmark}
        <span>${esc(saved ? L('إزالة من المفضلة', 'Remove from Favorites') : L('إضافة إلى المفضلة', 'Add to Favorites'))}</span>
      </button>
      <button type="button" role="menuitem" data-pop="copy">
        ${IC.copy}
        <span>${esc(L('نسخ', 'Copy'))}</span>
      </button>
      ${itemData.url ? `
        <a role="menuitem" href="${esc(itemData.url)}" target="_blank" rel="noopener noreferrer">
          ${IC.ext}
          <span>${esc(L('فتح المصدر الأصلي', 'Open original source'))}</span>
        </a>
      ` : ''}
    `;

    popMenuEl.hidden = false;
    const rect = anchorBtn.getBoundingClientRect();
    const mw = 224;
    let left = isRtl() ? rect.left : (rect.right - mw);
    left = Math.max(10, Math.min(window.innerWidth - mw - 10, left));
    let top = rect.bottom + 6;
    if (top + 140 > window.innerHeight) top = Math.max(10, rect.top - 132);
    popMenuEl.style.left = `${left}px`;
    popMenuEl.style.top = `${top}px`;

    popMenuEl.querySelector('[data-pop="fav"]').onclick = e => {
      e.stopPropagation();
      const res = F.toggle(itemData);
      anchorBtn.classList.toggle('is-saved', res.added);
      closeResultPopMenu();
      showToast(
        res.added ? L('تمت الإضافة إلى العناصر المفضلة', 'Added to Favorites') : L('تمت الإزالة من العناصر المفضلة', 'Removed from Favorites'),
        res.added ? L('عرض المفضلة', 'View') : '',
        res.added ? () => { if (window.CoreRoute) CoreRoute.hash = '#/favorites'; } : null
      );
    };
    popMenuEl.querySelector('[data-pop="copy"]').onclick = async e => {
      e.stopPropagation();
      const txt = itemData.url || itemData.snippet || itemData.title || '';
      try { await navigator.clipboard.writeText(txt); } catch {}
      closeResultPopMenu();
      showToast(L('تم النسخ إلى الحافظة', 'Copied to clipboard'));
    };
  }

  const CARD_SELECTORS = '.im-entry, .vd-entry, .au-entry, .is-ayahcard, .is-surahcard, .is-ayahrow, .is-hadith, .is-row, .rs-card';
  function decorateCardsWithDots(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(CARD_SELECTORS).forEach(card => {
      if (card.querySelector(':scope > .core-fav-dots')) return;
      if (getComputedStyle(card).position === 'static') card.classList.add('core-has-dots');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'core-fav-dots';
      btn.setAttribute('aria-label', L('المزيد من الخيارات · إضافة إلى المفضلة', 'More options · Add to Favorites'));
      btn.innerHTML = IC.dotsV;
      const data = extractCardFavoriteData(card);
      if (data && window.CoreFavorites?.has?.(data)) btn.classList.add('is-saved');
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        openResultPopMenu(btn, extractCardFavoriteData(card));
      });
      card.appendChild(btn);
    });

    // Also add direct Save button inside Image detail dialog (#im11-detail .im-detail-links)
    const imLinks = document.querySelector('#im11-detail .im-detail-links');
    if (imLinks && !imLinks.querySelector('[data-im-fav]')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'im-btn';
      b.dataset.imFav = '1';
      b.innerHTML = `${IC.bookmark}<span>${esc(L('إضافة إلى المفضلة', 'Add to Favorites'))}</span>`;
      b.onclick = () => {
        const img = document.querySelector('#im11-detail .im-canvas img');
        const title = document.querySelector('#im11-detail h2')?.textContent?.trim() || 'Core Image';
        const srcUrl = imLinks.querySelector('a.im-primary')?.href || img?.src || '';
        const res = window.CoreFavorites.toggle({ kind: 'image', key: 'img:' + srcUrl, title, subtitle: 'Core Image', thumb: img?.src || '', url: srcUrl, route: CoreRoute?.hash || '' });
        showToast(res.added ? L('تمت الإضافة إلى العناصر المفضلة', 'Saved to Favorites') : L('تمت الإزالة من المفضلة', 'Removed from Favorites'));
      };
      imLinks.appendChild(b);
    }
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

  document.addEventListener('pointerdown', e => {
    if (popMenuEl && !popMenuEl.hidden && !e.target.closest('#core-universal-favmenu, .core-fav-dots')) {
      closeResultPopMenu();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeResultPopMenu();
      if (accountSheetEl && !accountSheetEl.hidden) closeAccountSheet();
    }
  });

  /* --- 11. Boot & Legacy Token Migration --- */
  async function boot() {
    ensureUtilHost();
    // Migrate legacy single-token session if core.token exists without core.accounts.v1
    const legacyToken = localStorage.getItem(TOKEN_KEY) || '';
    const existing = readAccounts();
    if (legacyToken && !existing.length && canVerifyRemoteEngine()) {
      try {
        const res = await fetch(ENGINE_BASE + '/v1/me', {
          headers: { 'Authorization': 'Bearer ' + legacyToken }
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
      if (active?.token && !isStandaloneFile()) {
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
    switchAccount,
    removeAccount,
    logoutAll,
    startLogin,
    openAccountSheet,
    closeAccountSheet,
    openDeleteHistoryDialog,
    openHelpDialog,
    syncButtons
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { void boot(); });
  } else {
    void boot();
  }
})();
