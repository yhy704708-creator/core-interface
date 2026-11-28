/* Core — sign in state for the header.
   Talks to the engine (see ENGINE_BASE). The Core Account secret never reaches this file. */
(function () {
  'use strict';

  // Where "My account" opens. Override with <html data-core-account="...">.
  var ACCOUNT_URL =
    document.documentElement.getAttribute('data-core-account') ||
    'https://core-account.yhy704708.workers.dev/account';
  var AVATAR_FALLBACK = true;

  // The engine (search history and the 8h sync). Nothing calls it yet: visitors
  // must never touch it, and history is not built. Override with
  // <html data-core-engine="..."> when the worker moves.
  var ENGINE_BASE = (
    document.documentElement.getAttribute('data-core-engine') ||
    'https://core-engine.yhy878201.workers.dev'
  ).replace(/\/+$/, '');
  window.CORE_ENGINE = {
    base: ENGINE_BASE,
    url: function (path) { return ENGINE_BASE + path; }
  };

  // The session token the engine gave us. No cookie: the engine is on another
  // host, so the browser would drop it. Nothing else is stored.
  var TOKEN_KEY = 'core.token';

  function tokenGet() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }

  function tokenSet(value) {
    try {
      if (value) localStorage.setItem(TOKEN_KEY, value);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) { /* private mode */ }
  }

  function call(path, options) {
    var opts = options || {};
    var headers = { Accept: 'application/json' };
    var token = tokenGet();
    if (token) headers.Authorization = 'Bearer ' + token;
    if (opts.body) headers['Content-Type'] = 'application/json';
    return fetch(ENGINE_BASE + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body || undefined,
      credentials: 'omit',
      mode: 'cors'
    });
  }

  var T = {
    ar: {
      signIn: 'تسجيل الدخول',
      account: 'حسابي',
      signOut: 'تسجيل الخروج',
      menu: 'قائمة الحساب',
      failed: 'تعذّر التحقق من حالة الدخول. جرّب تحديث الصفحة.',
      signingOut: 'بنسجّل خروج…'
    },
    en: {
      signIn: 'Sign in',
      account: 'My account',
      signOut: 'Sign out',
      menu: 'Account menu',
      failed: 'Could not check your sign in state. Try reloading.',
      signingOut: 'Signing out…'
    }
  };

  function lang() {
    var code = (document.documentElement.lang || 'en').toLowerCase();
    return code.indexOf('ar') === 0 ? 'ar' : 'en';
  }

  function t(key) {
    return T[lang()][key] || T.en[key];
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function initial(user) {
    var source = (user && (user.name || user.username)) || '?';
    return source.trim().charAt(0).toUpperCase();
  }

  function avatar(user, size) {
    var box = el('span', 'core-acct-av');
    box.style.width = size + 'px';
    box.style.height = size + 'px';
    if (user && (user.avatar || user.picture)) {
      var img = document.createElement('img');
      img.src = user.avatar || user.picture;
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', function () {
        img.remove();
        box.textContent = initial(user);
      });
      box.appendChild(img);
    } else if (AVATAR_FALLBACK) {
      box.textContent = initial(user);
    }
    return box;
  }

  function style() {
    if (document.getElementById('core-acct-css')) return;
    var css = document.createElement('style');
    css.id = 'core-acct-css';
    css.textContent = [
      '.core-acct-wrap{position:relative;display:flex;align-items:center;margin-inline-start:auto}',
      '.core-acct-chip{display:flex;align-items:center;gap:10px;height:42px;padding:0 14px 0 6px;border-radius:999px;',
      'border:1px solid var(--line);background:var(--glass);color:var(--ink);font:inherit;font-size:15px;cursor:pointer;',
      'max-width:220px}',
      '.core-acct-chip:hover{border-color:var(--blue)}',
      '.core-acct-chip .core-acct-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}',
      '.core-acct-av{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;',
      'background:var(--blue);color:#fff;font-weight:600;font-size:14px;flex:0 0 auto;line-height:1}',
      '.core-acct-av img{width:100%;height:100%;object-fit:cover;display:block}',
      '.core-acct-menu{position:absolute;top:calc(100% + 10px);inset-inline-end:0;min-width:250px;padding:8px;',
      'border-radius:18px;border:1px solid var(--line);background:var(--paper,#fff);box-shadow:0 18px 46px rgba(11,20,60,.18);',
      'z-index:80;display:none}',
      '.core-acct-menu[data-open="1"]{display:block}',
      '.core-acct-head{display:flex;align-items:center;gap:12px;padding:10px 12px 12px}',
      '.core-acct-head b{display:block;font-size:15px;font-weight:600;color:var(--ink);overflow:hidden;',
      'text-overflow:ellipsis;white-space:nowrap;max-width:170px}',
      '.core-acct-head small{display:block;font-size:12.5px;color:var(--mute);direction:ltr;text-align:start;',
      'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px}',
      '.core-acct-sep{height:1px;background:var(--line);margin:4px 6px}',
      '.core-acct-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:11px 12px;',
      'border-radius:12px;border:0;background:none;color:var(--ink);font:inherit;font-size:14.5px;text-decoration:none;',
      'cursor:pointer;text-align:start}',
      '.core-acct-item:hover{background:var(--line)}',
      '.core-acct-note{position:absolute;top:calc(100% + 10px);inset-inline-end:0;max-width:280px;padding:10px 12px;',
      'border-radius:12px;border:1px solid var(--line);background:var(--paper,#fff);color:var(--mute);font-size:13px;',
      'box-shadow:0 12px 30px rgba(11,20,60,.14);z-index:80}',
      '@media (max-width:640px){.core-acct-chip .core-acct-name{display:none}.core-acct-chip{padding:0 6px}}'
    ].join('');
    document.head.appendChild(css);
  }

  function clear(wrap) {
    var chip = wrap.querySelector('.core-acct-chip');
    if (chip) chip.remove();
    var menu = wrap.querySelector('.core-acct-menu');
    if (menu) menu.remove();
  }

  function buildMenu(wrap, user) {
    var menu = el('div', 'core-acct-menu');
    menu.setAttribute('role', 'menu');

    var head = el('div', 'core-acct-head');
    head.appendChild(avatar(user, 38));
    var headText = el('div', '');
    headText.appendChild(el('b', '', user.name || user.username || ''));
    if (user.username) headText.appendChild(el('small', '', '@' + String(user.username).replace(/^@/, '')));
    head.appendChild(headText);
    menu.appendChild(head);

    menu.appendChild(el('div', 'core-acct-sep'));

    var accountLink = el('a', 'core-acct-item');
    accountLink.href = ACCOUNT_URL;
    accountLink.appendChild(el('span', '', t('account')));
    accountLink.appendChild(el('span', '', '\u2197'));
    menu.appendChild(accountLink);

    var out = el('button', 'core-acct-item');
    out.type = 'button';
    out.appendChild(el('span', '', t('signOut')));
    out.appendChild(el('span', '', '\u2192'));
    out.addEventListener('click', function () {
      out.disabled = true;
      var first = out.querySelector('span');
      if (first) first.textContent = t('signingOut');
      call('/v1/auth/logout', { method: 'POST' })
        .catch(function () {})
        .then(function () {
          tokenSet('');
          window.location.reload();
        });
    });
    menu.appendChild(out);

    wrap.appendChild(menu);
    return menu;
  }

  function paint(wrap, button, user) {
    clear(wrap);

    if (button) button.style.display = user ? 'none' : '';

    if (!user) return;

    var chip = el('button', 'core-acct-chip');
    chip.type = 'button';
    chip.setAttribute('aria-haspopup', 'true');
    chip.setAttribute('aria-expanded', 'false');
    chip.setAttribute('aria-label', t('menu'));
    chip.appendChild(avatar(user, 30));
    chip.appendChild(el('span', 'core-acct-name', user.name || user.username || ''));

    var menu = buildMenu(wrap, user);

    chip.addEventListener('click', function (event) {
      event.preventDefault();
      var open = menu.getAttribute('data-open') === '1';
      menu.setAttribute('data-open', open ? '0' : '1');
      chip.setAttribute('aria-expanded', open ? 'false' : 'true');
    });

    wrap.appendChild(chip);
  }

  function startLogin() {
    var next = window.location.pathname + window.location.search;
    call('/v1/auth/core-account/start', { method: 'POST', body: JSON.stringify({ next: next }) })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && data.url) window.location.href = data.url;
      })
      .catch(function () {});
  }

  function init() {
    if (window.location.pathname.indexOf('/auth/') === 0) return;

    var button = document.querySelector('.signin');
    if (!button) return;

    style();

    var wrap = el('div', 'core-acct-wrap');
    button.parentNode.insertBefore(wrap, button);
    wrap.appendChild(button);

    button.addEventListener('click', function (event) {
      event.preventDefault();
      startLogin();
    });

    var current = null;

    function repaint() {
      paint(wrap, button, current);
    }

    document.addEventListener('click', function (event) {
      var menu = wrap.querySelector('.core-acct-menu');
      var chip = wrap.querySelector('.core-acct-chip');
      if (!menu || !chip) return;
      if (chip.contains(event.target)) return;
      menu.setAttribute('data-open', '0');
      chip.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      var menu = wrap.querySelector('.core-acct-menu');
      var chip = wrap.querySelector('.core-acct-chip');
      if (!menu || !chip) return;
      menu.setAttribute('data-open', '0');
      chip.setAttribute('aria-expanded', 'false');
    });

    repaint();

    if (tokenGet()) {
      call('/v1/me')
        .then(function (res) {
          if (res.status === 401) { tokenSet(''); return null; }
          if (!res.ok) return null;
          return res.json();
        })
        .then(function (data) {
          current = data && data.user ? data.user : null;
          repaint();
        })
        .catch(function () {});
    }

    new MutationObserver(repaint).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang', 'dir']
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
