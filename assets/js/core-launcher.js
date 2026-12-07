/*! Core Launcher — embeddable apps library
 *  ------------------------------------------------------------------
 *  Drop this file on any site and one button opens the Core app launcher:
 *
 *    <script src="https://core.kz.ci/assets/js/core-launcher.js" defer></script>
 *    <button data-core-launcher>Open Core apps</button>
 *
 *  The app list is fetched from core.kz.ci every time the launcher opens,
 *  so new apps appear without changing your code. The browser back button
 *  closes the launcher and returns to your page.
 *  ------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.CoreLauncher) return;

  var script = document.currentScript;
  var ORIGIN = 'https://core.kz.ci';
  try {
    if (script && script.src && /^https?:\/\//i.test(script.src)) {
      var u = new URL(script.src);
      if (u.hostname === 'core.kz.ci') ORIGIN = u.origin;
    }
  } catch (e) {}

  var FEED = ORIGIN + '/assets/data/apps.json';
  var LOCAL_FEED = '/assets/data/apps.json';
  var CACHE_KEY = 'core:launcher:apps';
  var CACHE_MS = 5 * 60 * 1000;
  var CSS_ID = 'core-launcher-css';

  var isAr = function () {
    var l = (document.documentElement.lang || '').toLowerCase();
    return l.indexOf('ar') === 0 || l.indexOf('fa') === 0 || l.indexOf('ur') === 0;
  };

  var L = function () {
    return isAr()
      ? {
          search: 'ابحث في تطبيقات Core…',
          apps: 'التطبيقات',
          about: 'عن Core',
          close: 'إغلاق',
          empty: 'لا يوجد تطبيق بهذا الاسم',
          loading: 'جارٍ تحميل التطبيقات…',
          failed: 'تعذّر تحميل التطبيقات',
          retry: 'إعادة المحاولة',
        }
      : {
          search: 'Search Core apps…',
          apps: 'Apps',
          about: 'About Core',
          close: 'Close',
          empty: 'No app matches that name',
          loading: 'Loading apps…',
          failed: 'Could not load the apps',
          retry: 'Try again',
        };
  };

  var CSS =
    '.cl-root{position:fixed;inset:0;z-index:2147483000;display:none;align-items:flex-start;justify-content:center;padding:min(9vh,72px) 16px 24px;background:rgba(12,18,38,.42);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}' +
    '.cl-root.cl-on{display:flex}' +
    '.cl-panel{width:100%;max-width:880px;max-height:100%;overflow:auto;background:#fff;border-radius:26px;box-shadow:0 30px 80px rgba(12,25,60,.32);padding:18px 18px 14px;direction:inherit}' +
    '.cl-root[dir="rtl"] .cl-panel{direction:rtl}' +
    '.cl-bar{display:flex;align-items:center;gap:10px}' +
    '.cl-search{flex:1;display:flex;align-items:center;gap:10px;background:#f2f5fb;border:1px solid #e3e9f4;border-radius:14px;padding:11px 14px;min-width:0}' +
    '.cl-search input{flex:1;min-width:0;border:0;background:transparent;outline:0;font:inherit;font-size:15px;color:#0f1c33}' +
    '.cl-search svg{flex:none;color:#6b7a94}' +
    '.cl-close{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid #e3e9f4;background:#fff;color:#41506b;cursor:pointer;display:grid;place-items:center}' +
    '.cl-close:hover{background:#f4f7fc}' +
    '.cl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px 4px;margin:16px 0 6px}' +
    '.cl-app{display:flex;flex-direction:column;align-items:center;gap:9px;padding:12px 6px;border:0;background:transparent;border-radius:18px;cursor:pointer;text-decoration:none;color:inherit;font:inherit}' +
    '.cl-app:hover{background:#f4f7fc}' +
    '.cl-tile{width:62px;height:62px;border-radius:19px;display:grid;place-items:center;overflow:hidden;background:#fff;box-shadow:0 8px 18px rgba(30,60,120,.13),inset 0 0 0 1px rgba(20,45,95,.07)}' +
    '.cl-tile svg{width:58%;height:58%}' +
    '.cl-tile img{width:100%;height:100%;object-fit:contain;display:block}' +
    '.cl-app.is-white .cl-tile{background:#fff}' +
    '.cl-name{font-size:12.5px;line-height:1.2;text-align:center;color:#2a3a57;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.cl-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;border-top:1px solid #eef2f8;margin-top:8px;padding-top:10px}' +
    '.cl-foot a{font-size:13.5px;color:#1a5fd0;text-decoration:none;padding:6px 10px;border-radius:10px}' +
    '.cl-foot a:hover{background:#f2f6fd}' +
    '.cl-note{font-size:13.5px;color:#6b7a94;padding:22px 6px;text-align:center}' +
    '.cl-note button{margin-inline-start:8px;border:1px solid #dbe4f2;background:#fff;border-radius:10px;padding:6px 12px;cursor:pointer;font:inherit}' +
    'html.cl-lock,html.cl-lock body{overflow:hidden}' +
    '@media (max-width:560px){.cl-root{padding:0}.cl-panel{border-radius:0;max-height:100%;height:100%;padding:14px 12px 10px}.cl-grid{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}.cl-tile{width:56px;height:56px;border-radius:17px}}';

  function ensureCss() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  var state = {
    open: false,
    apps: null,
    root: null,
    grid: null,
    note: null,
    input: null,
    pushed: false,
  };

  function build() {
    var t = L();
    var root = document.createElement('div');
    root.className = 'cl-root';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('dir', isAr() ? 'rtl' : 'ltr');
    root.innerHTML =
      '<div class="cl-panel" role="document">' +
      '<div class="cl-bar">' +
      '<label class="cl-search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/></svg>' +
      '<input type="search" autocomplete="off" aria-label="' +
      t.search +
      '" placeholder="' +
      t.search +
      '"></label>' +
      '<button class="cl-close" type="button" aria-label="' +
      t.close +
      '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '</div>' +
      '<div class="cl-grid" role="list"></div>' +
      '<div class="cl-note" hidden></div>' +
      '<div class="cl-foot"><a href="' +
      ORIGIN +
      '/apps/">' +
      t.apps +
      '</a><a href="' +
      ORIGIN +
      '/about/">' +
      t.about +
      '</a></div>' +
      '</div>';
    root.addEventListener('click', function (e) {
      if (e.target === root) close();
    });
    root.querySelector('.cl-close').addEventListener('click', function () {
      close();
    });
    root.querySelector('input').addEventListener('input', function (e) {
      filter(e.target.value);
    });
    document.body.appendChild(root);
    state.root = root;
    state.grid = root.querySelector('.cl-grid');
    state.note = root.querySelector('.cl-note');
    state.input = root.querySelector('input');
  }

  function tile(a) {
    var el = document.createElement(a.url ? 'a' : 'button');
    el.className = 'cl-app' + (a.cls ? ' ' + a.cls : '');
    if (a.url) {
      el.href = a.url;
      el.rel = 'noopener';
    } else {
      el.type = 'button';
    }
    el.setAttribute('role', 'listitem');
    el.setAttribute('data-name', (a.name || '').toLowerCase());
    var t = document.createElement('span');
    t.className = 'cl-tile';
    var imSrc = a.img;
    if (imSrc) {
      var im = document.createElement('img');
      im.src = imSrc.indexOf('http') === 0 ? imSrc : imSrc;
      im.onerror = function () {
        if (imSrc.indexOf('http') !== 0 && im.src.indexOf(ORIGIN) !== 0) im.src = ORIGIN + imSrc;
      };
      im.alt = '';
      im.loading = 'lazy';
      t.appendChild(im);
    } else {
      t.innerHTML = (a.svg || '').replace(/__U__/g, 'l' + Math.random().toString(36).slice(2, 7));
    }
    var n = document.createElement('span');
    n.className = 'cl-name';
    n.textContent = a.name;
    el.appendChild(t);
    el.appendChild(n);
    return el;
  }

  function render() {
    var t = L();
    if (!state.grid) return;
    state.grid.innerHTML = '';
    if (!state.apps) {
      state.note.hidden = false;
      state.note.textContent = t.loading;
      return;
    }
    state.note.hidden = true;
    state.apps.forEach(function (a) {
      state.grid.appendChild(tile(a));
    });
  }

  function filter(q) {
    if (!state.grid) return;
    var t = L();
    var term = String(q || '')
      .trim()
      .toLowerCase();
    var shown = 0;
    Array.prototype.forEach.call(state.grid.children, function (el) {
      var hit = !term || (el.getAttribute('data-name') || '').indexOf(term) !== -1;
      el.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    if (!shown && term) {
      state.note.hidden = false;
      state.note.textContent = t.empty;
    } else if (state.apps) {
      state.note.hidden = true;
    }
  }

  function load() {
    var t = L();
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        var cached = JSON.parse(raw);
        if (cached && cached.t && Date.now() - cached.t < CACHE_MS && cached.apps) {
          state.apps = cached.apps;
          render();
        }
      }
    } catch (e) {}
    fetch(FEED, { credentials: 'omit', cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('feed');
        return r.json();
      })
      .catch(function () {
        return fetch(LOCAL_FEED, { credentials: 'omit', cache: 'no-cache' }).then(function (r2) {
          if (!r2.ok) throw new Error('feed');
          return r2.json();
        });
      })
      .then(function (data) {
        if (!data || !data.apps) throw new Error('feed');
        state.apps = data.apps;
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), apps: data.apps }));
        } catch (e) {}
        render();
      })
      .catch(function () {
        if (state.apps) return;
        state.note.hidden = false;
        state.note.innerHTML = t.failed + ' <button type="button">' + t.retry + '</button>';
        var b = state.note.querySelector('button');
        if (b)
          b.addEventListener('click', function () {
            state.note.textContent = t.loading;
            load();
          });
      });
  }

  function open() {
    if (state.open) return;
    ensureCss();
    if (!state.root) build();
    else {
      var t = L();
      state.root.setAttribute('dir', isAr() ? 'rtl' : 'ltr');
      if (state.input) {
        state.input.placeholder = t.search;
        state.input.setAttribute('aria-label', t.search);
      }
      var closeBtn = state.root.querySelector('.cl-close');
      if (closeBtn) closeBtn.setAttribute('aria-label', t.close);
      var footLinks = state.root.querySelectorAll('.cl-foot a');
      if (footLinks[0]) footLinks[0].textContent = t.apps;
      if (footLinks[1]) footLinks[1].textContent = t.about;
    }
    state.open = true;
    state.root.classList.add('cl-on');
    document.documentElement.classList.add('cl-lock');
    render();
    load();
    try {
      history.pushState({ coreLauncher: 1 }, '');
      state.pushed = true;
    } catch (e) {
      state.pushed = false;
    }
    if (window.matchMedia && !window.matchMedia('(max-width:560px)').matches) {
      setTimeout(function () {
        if (state.input) state.input.focus();
      }, 220);
    }
    document.dispatchEvent(new CustomEvent('core-launcher:open'));
  }

  function close(fromPop) {
    if (!state.open) return;
    state.open = false;
    state.root.classList.remove('cl-on');
    document.documentElement.classList.remove('cl-lock');
    if (!fromPop && state.pushed) {
      state.pushed = false;
      try {
        history.back();
      } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('core-launcher:close'));
  }

  window.addEventListener('popstate', function () {
    if (state.open) close(true);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.open) close();
  });

  function bind(root) {
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll('[data-core-launcher]'), function (el) {
      if (el.getAttribute('data-core-launcher-bound') === '1') return;
      el.setAttribute('data-core-launcher-bound', '1');
      el.addEventListener('click', function (e) {
        e.preventDefault();
        open();
      });
    });
  }

  window.CoreLauncher = {
    open: open,
    close: close,
    toggle: function () {
      state.open ? close() : open();
    },
    mount: bind,
  };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', function () {
      bind();
    });
  else bind();
})();
