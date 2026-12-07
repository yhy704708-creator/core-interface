#!/usr/bin/env node
/**
 * Core Static Route Generator & Validator (build/sync-pages.js)
 * -------------------------------------------------------------
 * Reads the canonical master `index.html` and generates clean, unified
 * static HTML entry points for every valid route (plus `404.html`),
 * ensuring there are NEVER duplicate/stale versions of About Core,
 * Terms, Privacy, Apps, Updates, Contact, or any other route.
 * Also syntax-checks every modular JavaScript file.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SITE_URL = 'https://core.kz.ci';

const ROUTES = {
  home: {
    path: '/',
    title: 'Core — Search, ask and read in one place',
    description:
      'Core brings search, Core AI, weather, images, video, audio, Islamic search and a distraction-free reader into one fast workspace.',
    bodyClass: 'on-home',
    activeMain: 'v-home',
  },
  about: {
    path: '/about/',
    title: 'About Core — عن Core',
    description:
      'What Core is, how it is built, the fields it covers and how the team works.',
    bodyClass: 'about-on page-clean',
    activeMain: 'v-about',
  },
  apps: {
    path: '/apps/',
    title: 'Apps — Core',
    description:
      'Every Core app in one place: Core AI, Core Weather, Core Trace, Core Image, Core Video, Core Audio, Categories, Islamic Search and more.',
    bodyClass: 'apps-on page-clean',
    activeMain: 'v-apps',
  },
  updates: {
    path: '/updates/',
    title: 'Updates — Core',
    description:
      'A version-by-version log of what shipped in Core: every release, its improvements and documented changes.',
    bodyClass: 'updates-on page-clean',
    activeMain: 'v-updates',
  },
  developers: {
    path: '/developers/',
    title: 'Developers — Core',
    description:
      'Build with Core: the DevCore portal, Core Editor plans, integration direction and the developer roadmap.',
    bodyClass: 'developers-on page-clean',
    activeMain: 'v-developers',
  },
  libraries: {
    path: '/libraries/',
    title: 'Library integration — دمج المكتبات — Core',
    description:
      'Add the Core apps launcher to any site with one line: the library, the install steps and how the back button behaves.',
    bodyClass: 'libraries-on page-clean',
    activeMain: 'v-libraries',
  },
  privacy: {
    path: '/privacy/',
    title: 'Privacy Policy — سياسة الخصوصية — Core',
    description:
      'How Core handles data: what stays on your device, what never leaves it, and how privacy is protected.',
    bodyClass: 'privacy-on page-clean',
    activeMain: 'v-privacy',
  },
  choices: {
    path: '/choices/',
    title: 'Privacy Choices — خيارات الخصوصية — Core',
    description:
      'Manage the data linked to your use of Core: search history, account data, device data and sync.',
    bodyClass: 'choices-on page-clean',
    activeMain: 'v-choices',
  },
  contact: {
    path: '/contact/',
    title: 'Contact Core — الاتصال بـ Core',
    description:
      'Reach Core by e-mail or WhatsApp: support, general enquiries and business partnerships.',
    bodyClass: 'contact-on page-clean',
    activeMain: 'v-contact',
  },
  terms: {
    path: '/terms/',
    title: 'Terms of Use — بنود الاستخدام — Core',
    description:
      'The rules and terms that govern access to and use of Core websites, services and products.',
    bodyClass: 'terms-on page-clean',
    activeMain: 'v-terms',
  },
  ads: {
    path: '/ads/',
    title: 'About Our Ads — حول إعلاناتنا — Core',
    description:
      'Core shows no ads today. How Ads Core is planned and why privacy comes first.',
    bodyClass: 'ads-on page-clean',
    activeMain: 'v-ads',
  },
  brand: {
    path: '/brand/',
    title: 'Trademarks & Brand Identity — العلامات التجارية والهوية البصرية — Core',
    description:
      'The Core name, the five colours, the C symbol, the full logo, app icon identity and trademark guidelines.',
    bodyClass: 'brand-on page-clean',
    activeMain: 'v-brand',
  },
  learn: {
    path: '/learn/',
    title: 'Learn More — اعرف المزيد — Core',
    description:
      'How Core works: unified search, Core AI, SafeSearch, Favorites and the Reader, with links to every other Core page.',
    bodyClass: 'learn-on page-clean',
    activeMain: 'v-learn',
  },
  research: {
    path: '/research/',
    title: 'Research & Science — Core',
    description:
      'Search published research, open-access papers and scientific sources without leaving Core.',
    bodyClass: 'page-clean',
    activeMain: 'v-research',
  },
  search: {
    path: '/search/',
    title: 'Search — Core',
    description:
      'Search the web, images, videos, audio and categories from a single Core search box.',
    bodyClass: 'sr-on',
    activeMain: 'v-search',
  },
  trace: {
    path: '/trace/',
    title: 'Core Trace — Core',
    description:
      'Core Trace shows every request Core makes, live: the route, the service, the proxy, the timing and the result.',
    bodyClass: 'trace-on',
    activeMain: null,
  },
  ai: {
    path: '/ai/',
    title: 'Core AI — Core',
    description:
      'A focused Core AI desk: ask, follow up, attach files and keep every conversation in one place.',
    bodyClass: 'with-ai',
    activeMain: null,
  },
  weather: {
    path: '/weather/',
    title: 'Core Weather — Core',
    description:
      'Core Weather gives the forecast for your city with the details that matter, and no account needed.',
    bodyClass: 'wx-on',
    activeMain: 'v-weather',
  },
  visual: {
    path: '/visual/',
    canonical: '/search/?tab=visual',
    title: 'Visual search — Core',
    description:
      'Search with an image: upload or capture a picture and let Core find what it shows.',
    bodyClass: 'sr-on sr-context',
    activeMain: 'v-visual',
    noindex: true,
  },
  read: {
    path: '/read/',
    title: 'Reader — Core',
    description:
      'Read any page in a calm, distraction-free view with a local summary and a word-by-word breakdown.',
    bodyClass: 'rd-on',
    activeMain: 'v-read',
  },
  account: {
    path: '/account/',
    title: 'Core Account — Core',
    description:
      'Manage your Core Account, switch signed-in accounts, and control history, favorites, SafeSearch and preferences.',
    bodyClass: 'util-on',
    activeMain: null,
    noindex: true,
  },
  settings: {
    path: '/settings/',
    title: 'Search Settings — Core',
    description:
      'Privacy, safety, SafeSearch, dark theme, language and search personalization settings for Core.',
    bodyClass: 'util-on',
    activeMain: null,
    noindex: true,
  },
  safesearch: {
    path: '/safesearch/',
    title: 'SafeSearch — Core',
    description:
      'Control how Core SafeSearch filters or blurs explicit content in search results.',
    bodyClass: 'util-on',
    activeMain: null,
    noindex: true,
  },
  preferences: {
    path: '/preferences/',
    title: 'Language & Region — Core',
    description:
      'Choose your Core display language, search results language filter and search region.',
    bodyClass: 'util-on',
    activeMain: null,
    noindex: true,
  },
  history: {
    path: '/history/',
    title: 'Search History — Core',
    description: 'Review, search, sync or delete your Core search history.',
    bodyClass: 'util-on',
    activeMain: null,
    noindex: true,
  },
  favorites: {
    path: '/favorites/',
    title: 'Favorites — Core',
    description:
      'Access web pages, images, videos, Quran verses and papers saved to your Core Favorites.',
    bodyClass: 'util-on',
    activeMain: null,
    noindex: true,
  },
};

function escAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRouteHtml(masterHtml, key, meta) {
  let html = masterHtml;
  const canonicalUrl = SITE_URL + (meta.canonical || meta.path);
  const robots = meta.noindex
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large';

  html = html.replace(/<title>.*?<\/title>/s, `<title>${escAttr(meta.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escAttr(meta.description)}">`,
  );
  html = html.replace(
    /<meta name="robots" content="[^"]*">/,
    `<meta name="robots" content="${robots}">`,
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${canonicalUrl}">`,
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${escAttr(meta.title)}">`,
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escAttr(meta.description)}">`,
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${canonicalUrl}">`,
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${escAttr(meta.title)}">`,
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${escAttr(meta.description)}">`,
  );

  const clsAttr = meta.bodyClass ? ` class="${meta.bodyClass}"` : '';
  html = html.replace(
    /<body[^>]*>/,
    `<body data-mode="light" data-view="${key}"${clsAttr}>`,
  );
  html = html.replace(/<!-- Core [^-]+ — [^-]+ -->/, `<!-- Core 0.2.1 — ${meta.path} -->`);

  // Ensure initial <main> visibility matches the target route before JS hydrates
  html = html.replace(/<main\b([^>]*)>/g, (full, attrs) => {
    const idMatch = attrs.match(/\bid="([^"]+)"/);
    const id = idMatch ? idMatch[1] : '';
    const cleaned = attrs.replace(/\s*\bhidden\b/g, '');
    if (id === meta.activeMain) {
      return `<main${cleaned}>`;
    }
    return `<main${cleaned} hidden>`;
  });

  return html;
}

function buildStandalone404() {
  return `<!doctype html>
<html lang="ar" dir="rtl" data-core-base="/">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>هذه الصفحة غير موجودة — Core</title>
<meta name="description" content="هذه الصفحة غير موجودة على Core.">
<meta name="application-name" content="Core">
<meta name="theme-color" content="#f6f8fd">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/assets/img/favicon-48.png?v=0.2.1" type="image/png" sizes="48x48">
<link rel="icon" href="/assets/img/favicon-32.png?v=0.2.1" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png?v=0.2.1">
<link rel="manifest" href="/site.webmanifest?v=0.2.1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/css/pages/11-notfound-and-diagnostics.css?v=0.2.1">
<style>
  :root {
    --bg: #f6f8fd;
    --card: rgba(255, 255, 255, 0.92);
    --ink: #172033;
    --mute: #5c667a;
    --line: rgba(15, 23, 42, 0.1);
    --blue: #1769e0;
  }
  [data-mode="dark"] {
    --bg: #0b1020;
    --card: rgba(20, 26, 42, 0.92);
    --ink: #f1f5f9;
    --mute: #94a3b8;
    --line: rgba(255, 255, 255, 0.12);
    --blue: #4f94ff;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100svh;
    font-family: "IBM Plex Sans Arabic", "Figtree", system-ui, -apple-system, sans-serif;
    background: var(--bg);
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
  }
</style>
</head>
<body data-mode="light" data-view="404" class="notfound-on">
<main id="v-notfound" class="page nf-page" aria-label="هذه الصفحة غير موجودة">
  <div class="nf-card">
    <div class="nf-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9.5"/>
        <path d="M12 8v4.5"/>
        <circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none"/>
      </svg>
    </div>
    <span class="nf-badge" id="nfBadge">خطأ 404</span>
    <h1 class="nf-title" id="nfTitle">هذه الصفحة غير موجودة</h1>
    <p class="nf-desc" id="nfDesc">الرابط الذي فتحته لا يطابق أي صفحة موجودة في Core. تأكد من الرابط أو ارجع إلى الصفحة الرئيسية أو قم بتحديث الصفحة.</p>
    <code class="nf-path" id="nfPath"></code>
    <div class="nf-actions">
      <a class="nf-btn nf-btn-primary" href="/">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7"/><path d="M5 9v11h5v-6h4v6h5V9"/></svg>
        <span id="nfHome">الرجوع للصفحة الرئيسية</span>
      </a>
      <button type="button" class="nf-btn nf-btn-secondary" id="nfReloadBtn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
        <span id="nfReload">تحديث الصفحة</span>
      </button>
    </div>
  </div>
</main>
<script>
(function () {
  'use strict';
  try {
    var savedTheme = localStorage.getItem('theme') || '';
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.body.setAttribute('data-mode', 'dark');
    }
    var explicitManual = localStorage.getItem('core:lang:manual') === '1';
    var explicitLang = (localStorage.getItem('lang') || '').toLowerCase().split('-')[0];
    if (explicitManual && explicitLang && explicitLang !== 'ar') {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      document.title = 'This page does not exist — Core';
      document.getElementById('nfBadge').textContent = '404';
      document.getElementById('nfTitle').textContent = 'This page does not exist';
      document.getElementById('nfDesc').textContent = 'The link you opened does not match any page on Core. Check the address, return to the home page, or reload.';
      document.getElementById('nfHome').textContent = 'Back to Home';
      document.getElementById('nfReload').textContent = 'Reload Page';
    }
  } catch (e) {}
  var pathEl = document.getElementById('nfPath');
  if (pathEl) {
    pathEl.textContent = location.pathname + (location.search || '');
  }
  var reloadBtn = document.getElementById('nfReloadBtn');
  if (reloadBtn) {
    reloadBtn.addEventListener('click', function () {
      location.reload();
    });
  }
})();
</script>
</body>
</html>
`;
}

function buildCssBundle() {
  const modDir = path.join(ROOT, 'assets/css/modules');
  const pageDir = path.join(ROOT, 'assets/css/pages');
  const parts = [
    '/* Core — Unified Stylesheet Bundle (generated by build/sync-pages.js) */\n',
  ];
  for (const dir of [modDir, pageDir]) {
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.css'))
      .sort();
    for (const f of files) {
      const full = path.join(dir, f);
      const rel = path.relative(ROOT, full);
      parts.push(`/* === ${rel} === */\n` + fs.readFileSync(full, 'utf8').trim() + '\n');
    }
  }
  fs.writeFileSync(path.join(ROOT, 'assets/css/core.css'), parts.join('\n'));
}

function checkJsSyntax(dir) {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += checkJsSyntax(full);
    } else if (entry.name.endsWith('.js')) {
      execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
      count++;
    }
  }
  return count;
}

function main() {
  buildCssBundle();
  const masterPath = path.join(ROOT, 'index.html');
  const masterHtml = fs.readFileSync(masterPath, 'utf8');

  // Sync master index.html
  fs.writeFileSync(masterPath, buildRouteHtml(masterHtml, 'home', ROUTES.home));

  // Sync every sub-route directory index.html from the single canonical master
  let routeCount = 0;
  for (const [key, meta] of Object.entries(ROUTES)) {
    if (key === 'home') continue;
    const subDir = path.join(ROOT, key);
    fs.mkdirSync(subDir, { recursive: true });
    fs.writeFileSync(path.join(subDir, 'index.html'), buildRouteHtml(masterHtml, key, meta));
    routeCount++;
  }

  // Write standalone 404.html
  fs.writeFileSync(path.join(ROOT, '404.html'), buildStandalone404());

  // Remove any obsolete soon/ or terms-contact/ directories if present
  for (const deadDir of ['soon', 'terms-contact', 'about-core']) {
    const p = path.join(ROOT, deadDir);
    if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
  }

  // Syntax-check all JS files
  const checkedJs = checkJsSyntax(path.join(ROOT, 'assets/js'));
  console.log(
    `[Core Build] Synced master + ${routeCount} route directories + 404.html | Syntax-verified ${checkedJs} JS files (0 errors).`,
  );
}

main();
