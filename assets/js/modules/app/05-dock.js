/* --- modules/app/05-dock.js --- */
/* Home apps keep the order of APPS. The dock is always two rows: row 1 is full, row 2 holds what is
   left and ends with More (phones 4 + 3 + More, tablets 5 + 3 + More, wide screens 8 + 7 + More).
   An app without a url is an icon only: the service itself stays reachable from the rest of the site. */
const ACCOUNT_PAGE = 'https://account.core.kz.ci/#/account';
/* Sign-in and account creation belong to the external Core Account service: this slot only links to it. */
const activeAccount = () => {
  try {
    return window.CoreAuth && typeof window.CoreAuth.getActiveAccount === 'function'
      ? window.CoreAuth.getActiveAccount()
      : null;
  } catch (e) {
    return null;
  }
};
const accountInitial = (acct) => {
  const s = String((acct && (acct.name || acct.username)) || 'C').trim();
  return (Array.from(s)[0] || 'C').toUpperCase();
};
const accountLetter = (acct) => {
  const s = document.createElement('span');
  s.className = 'core-acct-tile-letter';
  s.style.setProperty('--av-bg', acct.color || '#1a79f8');
  s.textContent = accountInitial(acct);
  return s;
};
const accountPhoto = (acct) => {
  const i = document.createElement('img');
  i.className = 'core-acct-tile-img';
  i.alt = '';
  i.referrerPolicy = 'no-referrer';
  i.src = acct.avatar;
  i.addEventListener('error', () => i.replaceWith(accountLetter(acct)), { once: true });
  return i;
};
let coreIconSeq = 0;
const coreIcon = (svg) => svg.replace(/__U__/g, 'u' + ++coreIconSeq);
const appEl = (a) => {
  const acct = a.id === 'account' ? activeAccount() : null;
  const url = a.id === 'account' ? ACCOUNT_PAGE : a.url;
  const e = document.createElement(url ? 'a' : 'button');
  e.className = 'app' + (a.cls ? ' ' + a.cls : '') + (acct ? ' is-signed' : '');
  if (url) {
    e.href = url;
    if (!url.startsWith('#') && !a.sameTab && a.id !== 'account' && a.id !== 'search' && a.id !== 'islam') {
      e.target = '_blank';
      e.rel = 'noopener noreferrer';
    }
  } else e.type = 'button';
  const tile = document.createElement('span');
  tile.className = 'tile';
  if (acct) tile.append(acct.avatar ? accountPhoto(acct) : accountLetter(acct));
  else if (a.img) {
    const i = document.createElement('img');
    i.className = 'core-app-img';
    i.alt = '';
    i.decoding = 'async';
    i.src = a.img;
    tile.append(i);
  } else tile.innerHTML = coreIcon(a.svg);
  const name = document.createElement('span');
  name.className = 'core-app-name';
  const key = a.id === 'account' ? (acct ? 'accountApp' : 'createAccountApp') : a.i18n;
  if (key) name.dataset.i = key;
  name.textContent = a.id === 'account' && !acct ? 'Create account' : a.n;
  e.append(tile, name);
  return e;
};
const moreEl = () => {
  const e = document.createElement('button');
  e.type = 'button';
  e.className = 'app more';
  e.innerHTML = `<span class="tile">${coreIcon(MORE_SVG)}</span><span class="core-app-name" data-i="more"></span>`;
  e.onclick = () => setLauncher(true);
  return e;
};
/* How often an app was opened is still counted on this device (localStorage only); it no longer reorders the dock. */
const USE_KEY = 'core:apps:usage:v2';
const appUsage = () => {
  try {
    const v2 = JSON.parse(store.get(USE_KEY, 'null'));
    if (v2 && typeof v2 === 'object') return v2;
    const v1 = JSON.parse(store.get('core:apps:usage:v1', '{}')) || {};
    const out = {};
    for (const [k, n] of Object.entries(v1)) out[k] = { n: Number(n) || 0, t: 0 };
    return out;
  } catch (e) {
    return {};
  }
};
const DOCK_LAYOUT = Object.freeze({
  mobileBreakpointPx: 720,
  tabletBreakpointPx: 1024,
  rows: Object.freeze({
    mobile: Object.freeze([4, 3]),
    tablet: Object.freeze([5, 3]),
    wide: Object.freeze([8, 7]),
  }),
});
const dockRows = () => {
  const mq = (q) => typeof matchMedia === 'function' && matchMedia(q).matches;
  return mq(`(max-width:${DOCK_LAYOUT.tabletBreakpointPx}px)`)
    ? mq(`(max-width:${DOCK_LAYOUT.mobileBreakpointPx}px)`)
      ? DOCK_LAYOUT.rows.mobile
      : DOCK_LAYOUT.rows.tablet
    : DOCK_LAYOUT.rows.wide;
};
function renderApps(translate) {
  const dock = $('#dock'),
    grid = $('#lgrid');
  if (!dock || !grid) return;
  const list = APPS.slice(),
    [top, bottom] = dockRows();
  const row = (items, more) => {
    const r = document.createElement('div');
    r.className = 'dock-row';
    items.forEach((a) => r.append(appEl(a)));
    if (more) r.append(moreEl());
    return r;
  };
  dock.replaceChildren(row(list.slice(0, top), false), row(list.slice(top, top + bottom), true));
  grid.replaceChildren(...list.map(appEl));
  if (translate) {
    const curLang = typeof lang !== 'undefined' ? lang : 'en';
    const t = T[curLang] || T.en;
    document.querySelectorAll('#dock [data-i],#lgrid [data-i]').forEach((e) => {
      if (t[e.dataset.i]) e.textContent = t[e.dataset.i];
    });
  }
  fitNames();
}
/* Names stay on one line: when one would wrap, every name in that grid shrinks a little instead. */
let fitRaf = 0;
function fitNames() {
  [
    ['#dock .core-app-name', 9],
    ['#lgrid .core-app-name', 11],
  ].forEach(([sel, floor]) => {
    const names = [...document.querySelectorAll(sel)];
    if (!names.length) return;
    const base = names.map((n) => {
      n.style.fontSize = '';
      n.style.whiteSpace = 'nowrap';
      return parseFloat(getComputedStyle(n).fontSize) || 12;
    });
    const room = names.map((n) => n.parentElement.clientWidth - 4);
    let k = 1;
    for (let pass = 0; pass < 3; pass++) {
      let k2 = 1;
      names.forEach((n, i) => {
        const w = n.getBoundingClientRect().width;
        if (room[i] > 0 && w > room[i] * 0.985) k2 = Math.min(k2, (room[i] * 0.985) / w);
      });
      if (k2 >= 1) break;
      k *= k2;
      names.forEach((n, i) => {
        n.style.fontSize = Math.max(floor, base[i] * k) + 'px';
      });
    }
    names.forEach((n, i) => {
      n.style.whiteSpace =
        room[i] > 0 && n.getBoundingClientRect().width > room[i] ? 'normal' : 'nowrap';
    });
  });
}
const fitSoon = () => {
  cancelAnimationFrame(fitRaf);
  fitRaf = requestAnimationFrame(fitNames);
};
window.addEventListener('resize', fitSoon);
window.addEventListener('core-lang-change', fitSoon);
try {
  const ro = new ResizeObserver(fitSoon);
  ro.observe($('#dock'));
  ro.observe($('#lgrid'));
} catch {}
[DOCK_LAYOUT.tabletBreakpointPx, DOCK_LAYOUT.mobileBreakpointPx].forEach((px) => {
  try {
    matchMedia(`(max-width:${px}px)`).addEventListener('change', () => renderApps(true));
  } catch {}
});
renderApps(false);
window.addEventListener('core-account-change', () => renderApps(true));
if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', () => renderApps(true));
else renderApps(true);
document.addEventListener(
  'click',
  (e) => {
    const a = e.target.closest('#dock .app[href],#lgrid .app[href]');
    if (!a) return;
    const u = appUsage(),
      k = a.getAttribute('href'),
      r = u[k] && typeof u[k] === 'object' ? u[k] : { n: 0, t: 0 };
    u[k] = { n: (Number(r.n) || 0) + 1, t: Date.now() };
    store.set(USE_KEY, JSON.stringify(u));
  },
  true,
);
/* #v-apps renders from CORE_APPS_CATALOG via renderAppsCatalog() */

/* ===== language (layout never flips; only text changes) ===== */
