/* --- modules/app/13-router.js --- */
const VIEWS = [
  'home',
  'trace',
  'about',
  'apps',
  'learn',
  'updates',
  'privacy',
  'choices',
  'contact',
  'terms',
  'ads',
  'brand',
  'research',
  'search',
  'ai',
  'weather',
  'visual',
  'read',
  'account',
  'settings',
  'safesearch',
  'preferences',
  'history',
  'favorites',
  'developers',
  'libraries',
  'notfound',
];
const UTIL_VIEWS = new Set([
  'account',
  'settings',
  'safesearch',
  'preferences',
  'history',
  'favorites',
]);

function resolveRouteState(hashStr) {
  const cleanHash = CoreRoute.normalise(hashStr);
  const qIdx = cleanHash.indexOf('?');
  const pathPart = qIdx < 0 ? cleanHash.slice(2) : cleanHash.slice(2, qIdx);
  const queryPart = qIdx < 0 ? '' : cleanHash.slice(qIdx + 1);
  const segs = pathPart ? pathPart.split('/').filter(Boolean) : [];
  const raw = segs[0] || '';
  const sub = segs[1] || '';
  const params = new URLSearchParams(queryPart);

  let id = 'home';
  if (!segs.length) {
    id = 'home';
  } else if (raw === 'deep') {
    id = segs.length === 1 ? 'ai' : 'notfound';
  } else if (raw === '404' || raw === '404.html') {
    id = 'notfound';
  } else if (VIEWS.includes(raw)) {
    if (segs.length === 1) {
      id = raw;
    } else if (raw === 'research' && segs.length === 2 && sub === 'paper') {
      id = 'research';
    } else {
      id = 'notfound';
    }
  } else {
    id = 'notfound';
  }

  return { raw, sub, id, params, badPath: segs.join('/') };
}

function route() {
  const { raw, sub, id, params, badPath } = resolveRouteState(CoreRoute.hash);
  const search = id === 'search';
  const context = search && params.get('tab') === 'ai';
  const isUtil = UTIL_VIEWS.has(id);

  if (id === 'visual') {
    const extOrigin = String(
      window.CORE_SEARCH_ORIGIN ||
        (typeof CORE_SEARCH_ORIGIN !== 'undefined' ? CORE_SEARCH_ORIGIN : 'https://search.core.kz.ci'),
    ).replace(/\/+$/, '');
    const q = params.get('q') || '';
    location.replace(extOrigin + '/visual/' + (q ? '?q=' + encodeURIComponent(q) : ''));
    return;
  }

  if (
    search ||
    id === 'ai' ||
    id === 'research' ||
    id === 'trace' ||
    id === 'read' ||
    id === 'safesearch' ||
    id === 'favorites'
  ) {
    const extOrigin = String(
      window.CORE_SEARCH_ORIGIN ||
        (typeof CORE_SEARCH_ORIGIN !== 'undefined' ? CORE_SEARCH_ORIGIN : 'https://search.core.kz.ci'),
    ).replace(/\/+$/, '');
    const qs = params.toString();
    if (search && !qs) location.replace(extOrigin + '/');
    else location.replace(extOrigin + '/' + id + '/' + (qs ? '?' + qs : ''));
    return;
  }
  if (id !== 'visual') Visual11.leave(id);
  if (id !== 'weather') CoreWeather.cancel();
  if (id !== 'read') Reader11.cancel();
  if (id !== 'research' && typeof Research11 !== 'undefined') Research11.cancel();
  AtlasDesk.close();
  CoreSearch.save();
  if (!context && id !== 'ai') CoreAI.close();
  if (!search) CoreSearch.leave();

  VIEWS.forEach((v) => {
    const el = $('#v-' + v);
    if (el) el.hidden = v !== id;
  });
  const utilHost = $('#v-account-pages');
  if (utilHost) utilHost.hidden = !isUtil;

  if (id === 'notfound') {
    const nfEl = $('#v-notfound');
    if (nfEl) nfEl.dir = isRtlLang() ? 'rtl' : 'ltr';
    const pathEl = $('#nfPath');
    if (pathEl) {
      const displayPath = badPath ? '/' + badPath : location.pathname || '/404';
      pathEl.textContent = displayPath;
      pathEl.hidden = !displayPath || displayPath === '/';
    }
  }

  if (id === 'home' && !search) {
    input.value = '';
    renderApps(true);
  }

  document.body.classList.toggle('wx-on', id === 'weather');
  document.body.classList.toggle('rd-on', id === 'read');
  document.body.classList.toggle('sr-on', search);
  document.body.classList.toggle('sr-context', context);
  document.body.classList.toggle('with-ai', id === 'ai');
  document.body.classList.toggle('util-on', isUtil);
  document.body.classList.toggle('notfound-on', id === 'notfound');
  document.body.classList.toggle('about-on', id === 'about');
  document.body.classList.toggle('apps-on', id === 'apps');
  document.body.classList.toggle('learn-on', id === 'learn');
  document.body.classList.toggle('updates-on', id === 'updates');
  document.body.classList.toggle('developers-on', id === 'developers');
  document.body.classList.toggle('libraries-on', id === 'libraries');
  document.body.classList.toggle('privacy-on', id === 'privacy');
  document.body.classList.toggle('choices-on', id === 'choices');
  document.body.classList.toggle('contact-on', id === 'contact');
  document.body.classList.toggle('terms-on', id === 'terms');
  document.body.classList.toggle('ads-on', id === 'ads');
  document.body.classList.toggle('brand-on', id === 'brand');

  const isHomePage = id === 'home' && raw !== 'trace' && !search;
  document.body.classList.toggle('on-home', isHomePage);
  if (typeof syncBgControls === 'function') syncBgControls(isHomePage);
  document.body.classList.toggle(
    'page-clean',
    [
      'about',
      'apps',
      'learn',
      'updates',
      'developers',
      'libraries',
      'privacy',
      'choices',
      'contact',
      'terms',
      'ads',
      'brand',
      'research',
    ].includes(id),
  );

  $$('nav button').forEach((b) => b.classList.toggle('act', b.dataset.go === id));
  setLauncher(false);
  setSM(false);

  if (search) {
    CoreSearch.show(params);
  } else {
    scrollTo(0, 0);
    if (id === 'ai') CoreAI.open(params);
    else if (id === 'weather') CoreWeather.open(params);
    else if (id === 'visual') Visual11.open(params);
    else if (id === 'read') Reader11.open(params);
    else if (id === 'research' && typeof Research11 !== 'undefined') Research11.open(params, sub);
    else document.title = CorePage.title('Core');
  }

  Region10.update();
  Visual11.restored();
  if (window.CoreFooter && CoreFooter.mount) CoreFooter.mount(id);
  window.dispatchEvent(
    new CustomEvent('core-route-change', { detail: { id, sub, params, hash: CoreRoute.hash } }),
  );
  const sectionId = params.get('section');
  if (sectionId) {
    const target = document.getElementById(sectionId);
    if (target)
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
}

/* زر تحديث الصفحة في شاشة 404 */
document.addEventListener('click', (e) => {
  const reloadBtn = e.target.closest('[data-nf-reload]');
  if (reloadBtn) {
    e.preventDefault();
    location.reload();
  }
});

$$('nav button').forEach(
  (b) =>
    (b.onclick = () => {
      CoreRoute.hash = '#/' + b.dataset.go;
    }),
);
addEventListener('hashchange', route);
addEventListener('core-safesearch-change', () => {
  if (document.body.classList.contains('sr-on')) route();
});
// A file preview may use an opaque srcdoc/base URL. Keep app links inside this document.
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[type=submit]');
  if (!b?.form || b.disabled || e.defaultPrevented) return;
  e.preventDefault();
  if (b.form.reportValidity())
    b.form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#/"],a[data-route]');
  if (
    !a ||
    e.button !== 0 ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.altKey ||
    e.defaultPrevented
  )
    return;
  const h = String(a.dataset.route || a.getAttribute('href') || '');
  /* In Core Main, any link targeting Search, AI, Visual, or Research opens on Core Search */
  const extOrigin = String(
    window.CORE_SEARCH_ORIGIN ||
      (typeof CORE_SEARCH_ORIGIN !== 'undefined' ? CORE_SEARCH_ORIGIN : 'https://search.core.kz.ci'),
  ).replace(/\/+$/, '');
  if (/^#\/(?:search|ai|deep|visual|research|trace)(?:[/?]|$)/.test(h)) {
    e.preventDefault();
    const qIdx = h.indexOf('?');
    const seg = (qIdx < 0 ? h.slice(2) : h.slice(2, qIdx)).replace(/^deep$/, 'ai').replace(/\/+$/, '');
    const qs = qIdx < 0 ? '' : h.slice(qIdx);
    if (seg === 'search' && !qs) {
      location.href = extOrigin + '/';
    } else {
      location.href = extOrigin + '/' + seg + '/' + qs;
    }
    return;
  }
  e.preventDefault();
  if (CoreRoute.hash === h) route();
  else CoreRoute.hash = h;
});
