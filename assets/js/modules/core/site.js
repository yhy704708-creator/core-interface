/* --- modules/core/site.js --- */
const SITE = Object.freeze({
  name: 'Core',
  tagline: 'Search, ask and read in one place',
  version: '0.1.16',
  locale: 'en',
  locales: [
    'en',
    'ar',
    'fr',
    'es',
    'de',
    'it',
    'pt',
    'tr',
    'ja',
    'zh',
    'ru',
    'hi',
    'ur',
    'fa',
    'id',
    'ms',
    'bn',
    'ko',
    'nl',
    'pl',
    'sv',
    'sw',
  ],
  url: 'https://core.kz.ci',
  base: '/',
  themeColor: '#f6f8fd',
  themeColorDark: '#0b1020',
  background: '#f6f8fd',
  email: 'hello\u0040coree.uu.me',
});

/* Core — router bridge.
   The application is written against an internal route string ("#/view/sub?query").
   This bridge maps that internal route onto a real URL path ("/view/sub/?query"),
   keeps the browser history in sync and re-broadcasts the legacy "hashchange"
   event so every existing listener keeps working unchanged. */
const CoreRoute = (() => {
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
  const ALIAS = { deep: 'ai', '': 'home', '/': 'home', '404': 'notfound', '404.html': 'notfound' };
  const isLocalFile = () =>
    /^(file|content|blob|about):$/i.test(location.protocol) ||
    document.documentElement.hasAttribute('data-core-standalone');

  const attr = (document.documentElement.getAttribute('data-core-base') || '/').replace(/\/+$/, '');
  const base = attr === '' ? '' : attr;

  let current = '#/';
  let lastPath = '/';

  /* --- internal route helpers ------------------------------------------- */
  function normalise(value) {
    let s = String(value == null ? '' : value).trim();
    if (!s) return '#/';
    if (s.charAt(0) !== '#') s = '#' + (s.charAt(0) === '/' ? s : '/' + s);
    if (s === '#') return '#/';
    if (s.indexOf('#/') !== 0) return '#/';
    return s;
  }

  function splitRoute(hash) {
    const h = normalise(hash);
    const i = h.indexOf('?');
    return { path: i < 0 ? h : h.slice(0, i), query: i < 0 ? '' : h.slice(i + 1) };
  }

  /* "#/search?q=x" -> "/search/?q=x" */
  function pathFor(hash) {
    const parts = splitRoute(hash);
    const segs = parts.path.slice(2).split('/').filter(Boolean);
    const view = segs[0] || 'home';
    const sub = segs.slice(1).join('/');
    let url = base + '/' + (view === 'home' ? '' : view) + (sub ? '/' + sub : '') + '/';
    if (parts.query) url += '?' + parts.query;
    return url;
  }

  /* "/search/?q=x" -> "#/search?q=x" */
  function hashFor(pathname, search) {
    let p = String(pathname == null ? '/' : pathname);
    if (base && p.indexOf(base) === 0) p = p.slice(base.length);
    p = p.replace(/^\/+/, '').replace(/\/+$/, '');
    const segs = p ? p.split('/').filter(Boolean) : [];
    const view = segs[0] || 'home';
    const sub = segs.slice(1).join('/');
    const q = String(search == null ? '' : search).replace(/^\?/, '');
    let h = '#/' + (view === 'home' ? '' : view) + (sub ? '/' + sub : '');
    if (q) h += '?' + q;
    return h;
  }

  function viewOf(hash) {
    const parts = splitRoute(hash);
    const segs = parts.path.slice(2).split('/').filter(Boolean);
    if (!segs.length) return 'home';
    const raw = segs[0];
    const id = ALIAS[raw] || (VIEWS.indexOf(raw) >= 0 ? raw : 'notfound');
    if (segs.length > 1) {
      if (id === 'research' && segs.length === 2 && segs[1] === 'paper') return 'research';
      return 'notfound';
    }
    return id;
  }

  /* --- history + events -------------------------------------------------- */
  function emit() {
    const url = location.href;
    let ev;
    try {
      ev = new HashChangeEvent('hashchange', { oldURL: url, newURL: url });
    } catch (e) {
      ev = new Event('hashchange');
    }
    setTimeout(() => {
      dispatchEvent(ev);
    }, 0);
  }

  function go(hash, replaceMode) {
    const next = normalise(hash);
    if (next === current) return false;
    current = next;
    if (isLocalFile()) {
      try {
        if (replaceMode) history.replaceState(null, '', next);
        else location.hash = next;
      } catch (e) {
        location.hash = next;
      }
      emit();
      return true;
    }
    const resolved = viewOf(next);
    if (resolved === 'notfound') {
      try {
        if (replaceMode) history.replaceState(null, '', next);
        else history.pushState(null, '', next);
      } catch (e) {
        location.hash = next;
        return true;
      }
      emit();
      return true;
    }
    const url = pathFor(next);
    lastPath = url;
    try {
      if (replaceMode) history.replaceState(null, '', url);
      else history.pushState(null, '', url);
    } catch (e) {
      location.hash = next;
      return true;
    }
    emit();
    return true;
  }

  function replaceState(hash) {
    const next = normalise(hash);
    current = next;
    if (isLocalFile()) {
      try {
        history.replaceState(null, '', next);
      } catch (e) {
        /* ignore */
      }
      return;
    }
    const url = pathFor(next);
    lastPath = url;
    try {
      history.replaceState(null, '', url);
    } catch (e) {
      /* ignore */
    }
  }

  function replace(hash) {
    go(hash, true);
  }

  function init() {
    const legacy = location.hash || '';
    if (legacy && legacy !== '#') current = normalise(legacy);
    else if (isLocalFile()) current = '#/';
    else current = hashFor(location.pathname, location.search);
    const resolvedView = viewOf(current);
    lastPath = resolvedView === 'notfound' ? location.pathname + (location.search || '') : pathFor(current);
    if (location.hash && !isLocalFile() && resolvedView !== 'notfound') {
      /* upgrade a valid legacy "#/view" address to the clean path */
      try {
        history.replaceState(null, '', lastPath);
      } catch (e) {
        /* ignore */
      }
    }
  }

  function onNavChange() {
    const legacy = location.hash || '';
    const next =
      legacy && legacy !== '#'
        ? normalise(legacy)
        : isLocalFile()
          ? '#/'
          : hashFor(location.pathname, location.search);
    if (next === current) return;
    current = next;
    if (!isLocalFile()) {
      lastPath = pathFor(current);
      if (legacy && legacy !== '#') {
        try {
          history.replaceState(null, '', lastPath);
        } catch (e) {
          /* ignore */
        }
      }
    }
    emit();
  }
  addEventListener('popstate', onNavChange);
  addEventListener('hashchange', onNavChange);

  init();

  return {
    get hash() {
      return current;
    },
    set hash(value) {
      go(value, false);
    },
    get current() {
      return current;
    },
    get path() {
      return lastPath;
    },
    get base() {
      return base;
    },
    views: VIEWS,
    view: () => viewOf(current),
    normalise,
    pathFor,
    hashFor,
    go: (hash) => go(hash, false),
    replace,
    replaceState,
    is: (view) => viewOf(current) === view,
  };
})();
window.CoreRoute = CoreRoute;

/* Core — page registry.
   One entry per public route. The static build reads this same file to emit the
   <title>, meta description, canonical URL, Open Graph tags and JSON-LD, and the
   client uses it to keep the document title in sync during client-side navigation. */
const CORE_PAGES = {
  notfound: {
    path: '/404.html',
    titles: {
      en: 'Page not found — Core',
      ar: 'هذه الصفحة غير موجودة — Core',
    },
    descriptions: {
      en: 'This page does not exist on Core.',
      ar: 'هذه الصفحة غير موجودة على Core.',
    },
  },
  developers: {
    path: '/developers/',
    titles: { en: 'Developers — Core', ar: 'المطورون — Core' },
    descriptions: {
      en: 'Build with Core: the DevCore portal, Core Editor plans, integration direction and the developer roadmap.',
      ar: 'ابنِ مع Core: بوابة DevCore وخطط Core Editor ورؤية التكامل وخارطة طريق المطورين.',
    },
  },
  home: {
    path: '/',
    titles: {
      en: 'Core — Search, ask and read in one place',
      ar: 'Core — ابحث واسأل واقرأ في مكان واحد',
    },
    descriptions: {
      en: 'Core brings search, Core AI, weather, images, video, audio, Islamic search and a distraction-free reader into one fast workspace.',
      ar: 'يجمع Core البحث والذكاء الاصطناعي والطقس والصور والفيديو والصوتيات والبحث الإسلامي وقارئًا بلا تشتيت في مساحة عمل واحدة سريعة.',
    },
  },
  about: {
    path: '/about/',
    titles: { en: 'About Core', ar: 'عن Core' },
    descriptions: {
      en: 'What Core is, how it is built, the fields it covers and how the team works — plus the three ways to reach us.',
      ar: 'ما هو Core وكيف يُبنى والمجالات التي يغطيها وطريقة عمل الفريق — مع ثلاث طرق للتواصل معنا.',
    },
  },
  apps: {
    path: '/apps/',
    titles: { en: 'Apps — Core', ar: 'التطبيقات — Core' },
    descriptions: {
      en: 'Every Core app in one place: Core AI, Core Weather, Core Trace, Core Image, Core Video, Core Audio, Categories, Islamic Search, Core Drive, Core Mail and Core Maps.',
      ar: 'كل تطبيقات Core في مكان واحد: Core AI وCore Weather وCore Trace وCore Image وCore Video وCore Audio والتصنيفات والبحث الإسلامي وCore Drive وCore Mail وCore Maps.',
    },
  },
  updates: {
    path: '/updates/',
    titles: { en: 'Updates — Core', ar: 'التحديثات — Core' },
    descriptions: {
      en: 'A version-by-version log of what shipped in Core: every release, its improvements and the edits that came with it.',
      ar: 'سجلّ إصدارًا بإصدار لما وصل في Core: كل إصدار وتحسيناته والتعديلات التي رافقتـه.',
    },
  },
  privacy: {
    path: '/privacy/',
    titles: { en: 'Privacy Policy — Core', ar: 'سياسة الخصوصية — Core' },
    descriptions: {
      en: 'How Core handles data: what stays on your device, what never leaves it, how the region estimate works and where to send privacy questions.',
      ar: 'كيف يتعامل Core مع البيانات: ما يبقى على جهازك وما لا يغادره، وكيف يعمل تقدير المنطقة، وأين ترسل أسئلة الخصوصية.',
    },
  },
  choices: {
    path: '/choices/',
    titles: { en: 'Privacy Choices — Core', ar: 'خيارات الخصوصية — Core' },
    descriptions: {
      en: 'Manage the data linked to your use of Core: search history, account data, device data, sync and operational logs.',
      ar: 'إدارة البيانات المرتبطة باستخدامك لـ Core: سجل البحث وبيانات الحساب وبيانات الجهاز والمزامنة وسجلات التشغيل.',
    },
  },
  contact: {
    path: '/contact/',
    titles: { en: 'Contact Core — Core', ar: 'الاتصال بـ Core' },
    descriptions: {
      en: 'Reach Core by e-mail or WhatsApp: support, general enquiries and business partnerships.',
      ar: 'تواصل مع Core عبر البريد الإلكتروني أو واتساب: الدعم والتواصل العام والأعمال والشراكات.',
    },
  },
  terms: {
    path: '/terms/',
    titles: { en: 'Terms of Use — Core', ar: 'بنود الاستخدام — Core' },
    descriptions: {
      en: 'The rules and terms that govern access to and use of Core websites, services and products.',
      ar: 'القواعد والأحكام التي تنظم الوصول إلى مواقع Core وخدماتها ومنتجاتها واستخدامها.',
    },
  },
  ads: {
    path: '/ads/',
    titles: { en: 'About Our Ads — Core', ar: 'حول إعلاناتنا — Core' },
    descriptions: {
      en: 'Core shows no ads today. How Ads Core is planned, what it means for users, developers and advertisers, and why privacy comes first.',
      ar: 'لا تعرض Core إعلانات حاليًا. كيف نخطط لمنصة Ads Core، وما الذي يعنيه ذلك للمستخدمين والمطورين والمعلنين، ولماذا تأتي الخصوصية أولًا.',
    },
  },
  brand: {
    path: '/brand/',
    titles: {
      en: 'Trademarks & Brand Identity — Core',
      ar: 'العلامات التجارية والهوية البصرية لـ Core',
    },
    descriptions: {
      en: 'The Core name, the five colours, the C symbol, the full logo, app icon identity and the rules for using Core trademarks.',
      ar: 'اسم Core والألوان الخمسة ورمز C والشعار الكامل وهوية أيقونات التطبيقات وقواعد استخدام علامات Core التجارية.',
    },
  },
  learn: {
    path: '/learn/',
    titles: { en: 'Learn More — Core', ar: 'اعرف المزيد — Core' },
    descriptions: {
      en: 'How Core works: unified search, Core AI, SafeSearch, Favorites and the Reader, with links to every other Core page.',
      ar: 'كيف يعمل Core: البحث الموحّد وCore AI والبحث الآمن والمفضلة والقارئ، مع روابط إلى بقية صفحات Core.',
    },
  },
  research: {
    path: '/research/',
    titles: { en: 'Research & Science — Core', ar: 'البحث والعلوم — Core' },
    descriptions: {
      en: 'Search published research, open-access papers and scientific sources without leaving Core.',
      ar: 'ابحث في الأبحاث المنشورة والأوراق مفتوحة الوصول والمصادر العلمية دون مغادرة Core.',
    },
  },
  search: {
    path: '/search/',
    titles: { en: 'Search — Core', ar: 'البحث — Core' },
    descriptions: {
      en: 'Search the web, images, videos, audio and categories from a single Core search box.',
      ar: 'ابحث في الويب والصور والفيديو والصوتيات والتصنيفات من مربع بحث Core واحد.',
    },
  },
  trace: {
    path: '/trace/',
    titles: { en: 'Core Trace — Core', ar: 'Core Trace — Core' },
    descriptions: {
      en: 'Core Trace shows every request Core makes, live: the route, the service, the proxy, the timing and the result.',
      ar: 'يعرض Core Trace كل طلب يرسله Core مباشرةً: المسار والخدمة والوكيل والتوقيت والنتيجة.',
    },
  },
  ai: {
    path: '/ai/',
    titles: { en: 'Core AI — Core', ar: 'Core AI — Core' },
    descriptions: {
      en: 'A focused Core AI desk: ask, follow up, attach files and keep every conversation in one place.',
      ar: 'مساحة Core AI مركّزة: اسأل وتابع وأرفق ملفات واحتفظ بكل محادثة في مكان واحد.',
    },
  },
  weather: {
    path: '/weather/',
    titles: { en: 'Core Weather — Core', ar: 'Core Weather — Core' },
    descriptions: {
      en: 'Core Weather gives the forecast for your city with the details that matter, and no account needed.',
      ar: 'يقدّم Core Weather طقس مدينتك بالتفاصيل المهمة، ودون الحاجة إلى حساب.',
    },
  },
  visual: {
    path: '/visual/',
    canonical: '/search/?tab=visual',
    titles: { en: 'Visual search — Core', ar: 'البحث البصري — Core' },
    descriptions: {
      en: 'Search with an image: upload or capture a picture and let Core find what it shows.',
      ar: 'ابحث بصورة: ارفع صورة أو التقطها ودع Core يجد ما تعرضه.',
    },
  },
  read: {
    path: '/read/',
    titles: { en: 'Reader — Core', ar: 'القارئ — Core' },
    descriptions: {
      en: 'Read any page in a calm, distraction-free view with a local summary and a word-by-word breakdown.',
      ar: 'اقرأ أي صفحة في عرض هادئ بلا تشتيت مع ملخّص محلي وتحليل كلمة بكلمة.',
    },
  },
  account: {
    path: '/account/',
    titles: { en: 'Core Account — Core', ar: 'حسابك على Core' },
    descriptions: {
      en: 'Manage your Core Account, switch signed-in accounts, and control history, favorites, SafeSearch and preferences.',
      ar: 'إدارة حسابك على Core والتبديل بين الحسابات والتحكم في سجلّ البحث والعناصر المفضلة والبحث الآمن.',
    },
  },
  settings: {
    path: '/settings/',
    titles: { en: 'Search Settings — Core', ar: 'إعدادات البحث — Core' },
    descriptions: {
      en: 'Privacy, safety, SafeSearch, dark theme, language and search personalization settings for Core.',
      ar: 'إعدادات الخصوصية والأمان والبحث الآمن والمظهر الداكن واللغة وتخصيص البحث في Core.',
    },
  },
  safesearch: {
    path: '/safesearch/',
    titles: { en: 'SafeSearch — Core', ar: 'البحث الآمن — Core' },
    descriptions: {
      en: 'Control how Core SafeSearch filters or blurs explicit content in search results.',
      ar: 'التحكم في كيفية فلترة المحتوى الفاضح أو تمويهه في نتائج بحث Core.',
    },
  },
  preferences: {
    path: '/preferences/',
    titles: { en: 'Language & Region — Core', ar: 'اللغة والمنطقة — Core' },
    descriptions: {
      en: 'Choose your Core display language, search results language filter and search region.',
      ar: 'اختيار لغة العرض وفلتر لغة النتائج ومنطقة البحث في Core.',
    },
  },
  history: {
    path: '/history/',
    titles: { en: 'Search History — Core', ar: 'سجلّ البحث — Core' },
    descriptions: {
      en: 'Review, search, sync or delete your Core search history.',
      ar: 'مراجعة سجلّ البحث في Core أو البحث فيه أو مزامنته أو حذفه.',
    },
  },
  favorites: {
    path: '/favorites/',
    titles: { en: 'Favorites — Core', ar: 'العناصر المفضلة — Core' },
    descriptions: {
      en: 'Access web pages, images, videos, Quran verses and papers saved to your Core Favorites.',
      ar: 'الوصول إلى الصفحات والصور والفيديوهات والآيات والأبحاث المحفوظة في العناصر المفضلة.',
    },
  },
  developers: {
    path: '/developers/',
    titles: { en: 'Developers — Core', ar: 'المطورون — Core' },
    descriptions: {
      en: 'Build with Core: the DevCore portal, Core Editor plans, integration direction and the developer roadmap.',
      ar: 'ابنِ مع Core: بوابة DevCore وخطط Core Editor واتجاه التكامل وخارطة طريق المطورين.',
    },
  },
  libraries: {
    path: '/libraries/',
    titles: { en: 'Library integration — Core', ar: 'دمج المكتبات — Core' },
    descriptions: {
      en: 'Add the Core apps launcher to any site with one line: the library, the install steps and how the back button behaves.',
      ar: 'أضف مكتبة تطبيقات Core لأي موقع بسطر واحد: اللانشر وخطوات التركيب وسلوك زر الرجوع والتحديث التلقائي.',
    },
  },
};

/* Core — page metadata helper used by the client after navigation. */
const CorePage = (() => {
  /* views whose title belongs to the page rather than to a query */
  const STATIC = [
    'home',
    'about',
    'apps',
    'updates',
    'privacy',
    'choices',
    'contact',
    'terms',
    'ads',
    'brand',
    'learn',
    'research',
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
  function locale() {
    return String(document.documentElement.lang || 'en')
      .toLowerCase()
      .split('-')[0];
  }
  function pick(obj, fallback) {
    if (!obj) return fallback;
    const l = locale();
    return obj[l] || obj.en || fallback;
  }
  function view() {
    try {
      return CoreRoute ? CoreRoute.view() : 'home';
    } catch (e) {
      return 'home';
    }
  }
  function entry(v) {
    return CORE_PAGES[v || view()] || null;
  }
  return {
    pages: CORE_PAGES,
    entry,
    path: (v) => {
      const e = entry(v);
      return e ? e.canonical || e.path : '/';
    },
    title(fallback) {
      const e = entry();
      return e ? pick(e.titles, fallback || SITE.name) : fallback || SITE.name;
    },
    description() {
      const e = entry();
      return e ? pick(e.descriptions, '') : '';
    },
    /* called after a language change so the title follows the locale */
    syncTitle() {
      const v = view();
      if (STATIC.indexOf(v) < 0) return;
      document.title = CorePage.title(document.title);
    },
  };
})();

(function () {
  'use strict';
  /* Core — shared two-level page footer.
     Upper level: the Core wordmark used by search, followed by the
     Discover Core and Developers link groups.  Lower level: the
     persistent language, information and legal strip. */
  const SHOW_ON = new Set([
    'home',
    'search',
    'about',
    'apps',
    'updates',
    'developers',
    'learn',
    'privacy',
    'choices',
    'contact',
    'terms',
    'ads',
    'research',
  ]);
  const DEVCORE = 'https://dev.core.kz.ci';
  const searchLogo = 'https://ik.imagekit.io/1lbs7ykk4/core_asset_28_IJkQQwisM0.webp';
  const groupState = new Map();
  let footer = null;
  let mobileLayout = null;

  const fallback = Object.freeze({
    en: Object.freeze({
      footDiscover: 'Discover Core',
      footDevelopers: 'Developers',
      footDevelopersPage: 'Developer hub',
      footLibraries: 'Library integration',
      footDevCore: 'DevCore',
      footPrivacyChoices: 'Privacy choices',
      footContactCore: 'Contact Core',
      footTermsUse: 'Terms of use',
      footTrademarks: 'Trademarks',
      footAboutAds: 'About our ads',
      footFooter: 'Footer',
      footLanguage: 'Language',
      footHome: 'Home',
      footAbout: 'About Core',
      footApps: 'Apps',
      footUpdates: 'Updates',
      footPrivacy: 'Privacy',
    }),
    ar: Object.freeze({
      footDiscover: 'اكتشف Core',
      footDevelopers: 'المطورين',
      footDevelopersPage: 'صفحة المطورين',
      footLibraries: 'دمج المكتبات',
      footDevCore: 'DevCore',
      footPrivacyChoices: 'خيارات الخصوصية',
      footContactCore: 'الاتصال بـ Core',
      footTermsUse: 'بنود الاستخدام',
      footTrademarks: 'العلامات التجارية',
      footAboutAds: 'حول إعلاناتنا',
      footFooter: 'تذييل',
      footLanguage: 'اللغة',
      footHome: 'الرئيسية',
      footAbout: 'عن Core',
      footApps: 'التطبيقات',
      footUpdates: 'التحديثات',
      footPrivacy: 'الخصوصية',
    }),
  });

  const discoverLinks = Object.freeze([
    { href: '/about/', route: '#/about', key: 'footAbout' },
    { href: '/apps/', route: '#/apps', key: 'footApps' },
    { href: '/updates/', route: '#/updates', key: 'footUpdates' },
  ]);
  const developerLinks = Object.freeze([
    { href: '/developers/', route: '#/developers', key: 'footDevelopersPage' },
    { href: '/libraries/', route: '#/libraries', key: 'footLibraries' },
    { href: DEVCORE, external: true, key: 'footDevCore' },
  ]);
  const legalLinks = Object.freeze([
    { href: '/choices/', route: '#/choices', key: 'footPrivacyChoices' },
    { href: '/contact/', route: '#/contact', key: 'footContactCore' },
    { href: '/privacy/', route: '#/privacy', key: 'footPrivacy' },
    { href: '/terms/', route: '#/terms', key: 'footTermsUse' },
    { href: '/brand/', route: '#/brand', key: 'footTrademarks' },
    { href: '/ads/', route: '#/ads', key: 'footAboutAds' },
  ]);

  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  const localeOf = (value) =>
    String(value || document.documentElement.lang || 'en')
      .toLowerCase()
      .split('-')[0];
  const isMobile = () =>
    typeof matchMedia === 'function' && matchMedia('(max-width:720px)').matches;
  function labelsFor(locale) {
    try {
      if (typeof T !== 'undefined' && T[locale]) return T[locale];
    } catch (e) {
      /* T is created later in the bundle */
    }
    return null;
  }
  function text(key, locale, provided) {
    const lc = localeOf(locale);
    const dict = provided || labelsFor(lc) || {};
    return dict[key] || fallback[lc]?.[key] || fallback.en[key] || key;
  }
  function link(item, locale, provided) {
    const route = item.external ? '' : ` data-route="${esc(item.route)}"`;
    return `<a href="${esc(item.href)}"${route}>${esc(text(item.key, locale, provided))}</a>`;
  }
  function localeName(lc) {
    if (lc === 'ar') return 'العربية';
    try {
      return Locale11.names[Locale11.codes.indexOf(lc)] || lc.toUpperCase();
    } catch (e) {
      return lc.toUpperCase();
    }
  }
  function localeLabel(lc) {
    const fallbackRegions = {
      ar: 'EG',
      en: 'US',
      fr: 'FR',
      es: 'ES',
      de: 'DE',
      it: 'IT',
      pt: 'PT',
      tr: 'TR',
      ja: 'JP',
      zh: 'CN',
      ru: 'RU',
      hi: 'IN',
      ur: 'PK',
      fa: 'IR',
      id: 'ID',
      ms: 'MY',
      bn: 'BD',
      ko: 'KR',
      nl: 'NL',
      pl: 'PL',
      sv: 'SE',
      sw: 'TZ',
    };
    let cc = '';
    try {
      cc = String(window.CoreRegion?.getPlace?.()?.cc || '').toUpperCase();
    } catch (e) {
      /* region is optional */
    }
    if (!/^[A-Z]{2}$/.test(cc)) {
      const navLang = String(navigator.language || '');
      const m = navLang.match(/-([A-Za-z]{2})(?:-|$)/);
      cc = m && localeOf(navLang) === lc ? m[1].toUpperCase() : fallbackRegions[lc] || '';
    }
    let country = '';
    if (cc) {
      try {
        country = new Intl.DisplayNames([lc], { type: 'region' }).of(cc) || '';
      } catch (e) {
        country = '';
      }
    }
    return country ? `${localeName(lc)} (${country})` : localeName(lc);
  }
  function group(id, titleKey, items, locale, provided) {
    const open = groupState.has(id) ? groupState.get(id) : !isMobile();
    const title = text(titleKey, locale, provided);
    return (
      `<section class="csf-group" data-group="${id}" data-open="${open}">` +
      `<h2 class="csf-heading"><button type="button" class="csf-toggle" aria-expanded="${open}" aria-controls="csf-${id}-links">` +
      `<span>${esc(title)}</span>` +
      '<svg class="csf-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
      '</button></h2>' +
      '<div class="csf-rule" aria-hidden="true"></div>' +
      `<nav class="csf-links" id="csf-${id}-links" aria-label="${esc(title)}">${items.map((item) => link(item, locale, provided)).join('')}</nav>` +
      '</section>'
    );
  }
  function ensure() {
    if (footer && footer.isConnected) return footer;
    footer = document.getElementById('core-site-footer');
    if (!footer) {
      footer = document.createElement('footer');
      footer.id = 'core-site-footer';
      footer.className = 'core-site-footer';
      footer.hidden = true;
      document.body.appendChild(footer);
    }
    return footer;
  }
  function bindGroups() {
    if (!footer) return;
    footer.querySelectorAll('.csf-group').forEach((section) => {
      const button = section.querySelector('.csf-toggle');
      button?.addEventListener('click', () => {
        const open = section.dataset.open !== 'true';
        section.dataset.open = String(open);
        button.setAttribute('aria-expanded', String(open));
        groupState.set(section.dataset.group, open);
      });
    });
  }
  function renderAll(locale, provided) {
    const lc = localeOf(locale);
    const f = ensure();
    const globe =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19"/></svg>';
    f.dir = lc === 'ar' ? 'rtl' : 'ltr';
    f.setAttribute('aria-label', text('footFooter', lc, provided));
    f.innerHTML =
      '<div class="csf-upper">' +
      `<div class="csf-brand"><a href="/" data-route="#/" title="Core"><img src="${searchLogo}" alt="Core" width="80" height="28" draggable="false"></a></div>` +
      '<div class="csf-columns">' +
      group('discover', 'footDiscover', discoverLinks, lc, provided) +
      group('developers', 'footDevelopers', developerLinks, lc, provided) +
      '</div>' +
      '</div>' +
      '<div class="csf-lower">' +
      '<div class="csf-lower-inner">' +
      '<div class="csf-lower-links">' +
      `<a class="csf-locale" href="/preferences/" data-route="#/preferences" aria-label="${esc(text('footLanguage', lc, provided))}">${globe}<span>${esc(localeLabel(lc))}</span></a>` +
      legalLinks.map((item) => link(item, lc, provided)).join('') +
      '</div>' +
      `<span class="csf-copy">© Core ${new Date().getFullYear()}</span>` +
      '</div>' +
      '</div>';
    bindGroups();
  }
  function currentView() {
    try {
      return window.CoreRoute ? CoreRoute.view() : 'home';
    } catch (e) {
      return 'home';
    }
  }
  const AR_VIEWS = new Set(['privacy', 'choices', 'contact', 'terms', 'ads', 'brand']);
  const pageLocale = () =>
    AR_VIEWS.has(currentView()) ? 'ar' : document.documentElement.lang || 'en';
  function mount(view) {
    const v = view || currentView();
    const f = ensure();
    if (AR_VIEWS.has(v)) renderAll('ar', labelsFor('ar'));
    const inSearchAI = v === 'search' && document.body.classList.contains('sr-context');
    const inHomeSearch = v === 'home' && document.body.classList.contains('sm');
    f.hidden = !(SHOW_ON.has(v) && !inSearchAI && !inHomeSearch);
    f.classList.toggle('csf-search', v === 'search');
    f.classList.toggle(
      'csf-legal',
      v === 'privacy' ||
        v === 'choices' ||
        v === 'contact' ||
        v === 'terms' ||
        v === 'ads' ||
        v === 'brand',
    );
  }

  window.CoreFooter = Object.freeze({
    links: Object.freeze({
      discover: discoverLinks,
      developers: developerLinks,
      legal: legalLinks,
    }),
    renderAll,
    mount,
  });
  window.addEventListener('core-region', () => {
    if (footer) renderAll(pageLocale(), labelsFor(pageLocale()));
  });
  /* A desktop-to-phone resize must not leave every desktop group forced open. */
  try {
    matchMedia('(max-width:720px)').addEventListener('change', () => {
      const next = isMobile();
      if (next === mobileLayout) return;
      if (mobileLayout === null) {
        mobileLayout = next;
        return;
      }
      mobileLayout = next;
      groupState.clear();
      renderAll(pageLocale(), labelsFor(pageLocale()));
    });
  } catch (e) {
    /* matchMedia is available in every supported browser */
  }
  const boot = () => {
    mobileLayout = isMobile();
    renderAll(pageLocale(), labelsFor(pageLocale()));
    mount();
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
