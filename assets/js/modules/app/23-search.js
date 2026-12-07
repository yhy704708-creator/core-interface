/* --- modules/app/23-search.js --- */
const CoreSearch = (() => {
  'use strict';
  const head = $('#sr-head'),
    view = $('#v-search'),
    qbox = $('#sr-q'),
    AI = $('#v-ai'),
    slotTalk = $('#sr-talk-slot'),
    all = $('#cs-all'),
    stage = $('#cs-stage'),
    scene = $('#cs-scene'),
    panel = $('#cs-panel');
  head.querySelectorAll('.sr-tabs button:disabled[data-st]').forEach((b) => {
    b.disabled = false;
    b.onclick = () => {
      const target = b.dataset.st === 'places' ? 'maps' : b.dataset.st;
      const qv = ['images', 'videos', 'islam', 'audio', 'visual'].includes(target)
        ? qbox.value.trim()
        : current?.q || qbox.value.trim();
      nav(href(qv, target, current?.page || 1));
    };
  });
  const reduce = matchMedia('(prefers-reduced-motion:reduce)'),
    staticPreview = location.protocol === 'about:' && window.parent !== window;
  const aiHome = document.createComment('Standalone Core AI');
  AI.before(aiHome);
  const D = {
    ar: {
      home: 'الرئيسية — Core',
      accountNote: 'تسجيل الدخول غير مفعّل في هذه النسخة.',
      search: 'بحث',
      ph: 'ابحث في كور…',
      clear: 'مسح البحث',
      voice: 'البحث الصوتي',
      all: 'الكل',
      images: 'صور',
      videos: 'فيديو',
      islam: 'البحث الإسلامي',
      audio: 'صوتيات',
      visual: 'بحث بالصور',
      news: 'أخبار',
      maps: 'خرائط',
      shopping: 'تسوّق',
      books: 'كتب',
      places: 'أماكن',
      finance: 'أسواق المال',
      later: 'غير متاح حاليًا',
      tabbar: 'أنواع البحث',
      loading: 'جارٍ جلب النتائج…',
      retry: 'إعادة المحاولة',
      close: 'إغلاق',
      failed: 'تعذّر جلب النتائج.',
      offline: 'معاينة الملف غير متصلة. افتح المعاينة الحيّة أو الملف في متصفحك للبحث.',
      image: 'البحث بالصور غير متاح حاليًا. اكتب نصًا للبحث.',
      missing: 'اكتب ما تريد البحث عنه.',
      long: 'الحد الأقصى للبحث ٤٠٠٠ حرف.',
      busy: 'Core AI يكتب الرد…',
      complete: 'رد Core AI جاهز.',
      aiError: 'تعذّر عرض رد Core AI.',
      stopped: 'توقّف الرد.',
      continueAI: 'انزل إلى محادثة Core AI',
      native: 'فهرس Core',
      nativeEmpty: 'لا توجد نتائج في فهرس Core لهذا البحث حاليًا.',
      more: 'عرض المزيد',
      windows: 'نوافذ البحث',
      prev: 'النافذة السابقة',
      next: 'النافذة التالية',
      expand: 'توسيع النافذة',
      interact: 'تصفّح داخل النافذة',
      collapse: 'تصغير النافذة',
      strip: 'عرض النوافذ جنبًا إلى جنب',
      stack: 'عرض النوافذ متراكبة',
      blocked: 'هذا المحرّك لا يتيح عرض نتائجه داخل هذه النافذة.',
      frameFail: 'تعذّر تحميل النافذة.',
      results: 'نتائج البحث',
      noHits: 'لا توجد نتائج لهذا الاستعلام.',
      noDesc: 'لا يتوفر وصف لهذه الصفحة.',
      options: 'خيارات النتيجة',
      copyLink: 'نسخ الرابط',
      readPage: 'قراءة الصفحة',
      copied: 'تم نسخ الرابط',
      copyFailed: 'لم يُنسخ الرابط. يمكنك تحديد عنوانه.',
      pages: 'صفحات النتائج',
      page: 'صفحة',
      prevPage: 'الصفحة السابقة',
      nextPage: 'الصفحة التالية',
      forQ: 'نتائج البحث عن',
    },
    en: {
      home: 'Core home',
      accountNote: 'Sign-in is not enabled in this version.',
      search: 'Search',
      ph: 'Search with Core…',
      clear: 'Clear search',
      voice: 'Voice search',
      all: 'All',
      images: 'Images',
      videos: 'Videos',
      islam: 'Islamic Search',
      audio: 'Audio',
      visual: 'Visual Search',
      news: 'News',
      maps: 'Maps',
      shopping: 'Shopping',
      books: 'Books',
      places: 'Places',
      finance: 'Finance',
      later: 'Not available yet',
      tabbar: 'Search views',
      loading: 'Fetching results…',
      retry: 'Retry',
      close: 'Close',
      failed: 'Couldn’t load the search results.',
      offline:
        'The file preview is offline. Use live preview or open the file in a browser to search.',
      image: 'Image search is not available yet. Enter a text query.',
      missing: 'Enter a search query.',
      long: 'Search queries are limited to 4,000 characters.',
      busy: 'Core AI is preparing an answer…',
      complete: 'The Core AI answer is ready.',
      aiError: 'Couldn’t load the Core AI answer.',
      stopped: 'The answer was stopped.',
      continueAI: 'Scroll to the Core AI conversation',
      native: 'Core index',
      nativeEmpty: 'No results in Core’s own index for this query yet.',
      more: 'Show more',
      windows: 'Search windows',
      prev: 'Previous window',
      next: 'Next window',
      expand: 'Expand window',
      interact: 'Browse inside this window',
      collapse: 'Shrink window',
      strip: 'Show windows side by side',
      stack: 'Stack the windows',
      blocked: 'This engine does not offer its results in an embedded window.',
      frameFail: 'The window could not load.',
      results: 'Search results',
      noHits: 'No results for this query.',
      noDesc: 'No description available for this page.',
      options: 'Result options',
      copyLink: 'Copy link',
      readPage: 'Read page',
      copied: 'Link copied',
      copyFailed: 'Couldn’t copy the link. You can select its address.',
      pages: 'Results pages',
      page: 'Page',
      prevPage: 'Previous page',
      nextPage: 'Next page',
      forQ: 'Search results for',
    },
  };
  const tx = (k) => D[lang]?.[k] || X11(D.en[k] || k),
    num = (n) => Number(n).toLocaleString(lang),
    clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n)),
    rtl = () => (head.dir === 'rtl' ? 1 : -1);
  const storeResults = new Map(),
    pageSize = (n) => clamp(Math.ceil(n / Math.max(1, Math.ceil(n / 20))), 12, 20);
  let current = null,
    tab = '',
    pending = null,
    retryFn = null,
    lastLang = '',
    lastText = '',
    hintIndex = -1,
    hintValues = [],
    jumpRequested = false,
    menu = null,
    routeKey = 0;

  Object.assign(D.ar, {
    pin: 'تثبيت',
    unpin: 'إلغاء التثبيت',
    moreIndex: 'توسيع فهرس Core',
    lessIndex: 'طي فهرس Core',
    tools: 'أدوات الصفحة',
    summary: 'تلخيص الصفحة',
    article: 'كتابة مقال',
    ask: 'اسأل Core AI',
    deep: 'بحث عميق',
    hideRow: 'إخفاء هذه النتيجة',
    blockHost: 'حظر هذا الموقع',
    manage: 'إدارة الحظر',
    restore: 'استعادة',
    unblock: 'إلغاء الحظر',
    hiddenRows: 'النتائج المخفية',
    blockedSites: 'المواقع المحظورة',
    noneHidden: 'لا توجد عناصر محظورة.',
    undo: 'تراجع',
    blockDone: 'تم حظر الموقع.',
    hideDone: 'تم إخفاء النتيجة.',
    filtered: 'لا توجد نتائج ظاهرة بعد التصفية.',
    instant: 'إجابة فورية',
    noInstant: 'لا تتوفر إجابة فورية لهذا البحث.',
    related: 'موضوعات ذات صلة',
  });
  Object.assign(D.en, {
    pin: 'Pin',
    unpin: 'Unpin',
    moreIndex: 'Expand the Core index',
    lessIndex: 'Collapse the Core index',
    tools: 'Page tools',
    summary: 'Summarize page',
    article: 'Write an article',
    ask: 'Ask Core AI',
    deep: 'Deep research',
    hideRow: 'Hide this result',
    blockHost: 'Block this site',
    manage: 'Manage blocked items',
    restore: 'Restore',
    unblock: 'Unblock',
    hiddenRows: 'Hidden results',
    blockedSites: 'Blocked sites',
    noneHidden: 'Nothing is blocked.',
    undo: 'Undo',
    blockDone: 'Site blocked.',
    hideDone: 'Result hidden.',
    filtered: 'No visible results after filtering.',
    instant: 'Instant Answer',
    noInstant: 'No Instant Answer for this search.',
    related: 'Related topics',
  });

  const lines = {
    user: '<circle cx="12" cy="8" r="4.1"/><path d="M4.5 21c0-4.5 3.5-7.1 7.5-7.1s7.5 2.6 7.5 7.1"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    mic: '<rect x="9" y="2.5" width="6" height="12.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5m-3.5 0h7"/>',
    spark:
      '<path d="M12 2c1.5 6.3 3.7 8.5 10 10-6.3 1.5-8.5 3.7-10 10C10.5 15.7 8.3 13.5 2 12c6.3-1.5 8.5-3.7 10-10Z" fill="currentColor" stroke="none"/>',
    core: '<path d="M18.4 5.8a8.6 8.6 0 1 0 0 12.4" stroke="url(#coreMarkGradient)" stroke-width="4.3"/><path d="M17.9 8.2c.6 2.3 1.5 3.1 3.7 3.7-2.2.5-3.1 1.4-3.7 3.7-.5-2.3-1.4-3.2-3.7-3.7 2.3-.6 3.2-1.4 3.7-3.7z" fill="#7287e4" stroke="none"/>',
    index: '<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    out: '<path d="M6 18 18.5 5.5M8 5.5h10.5V16"/>',
    redo: '<path d="M3 10a8.5 8.5 0 1 1 1.8 7.7M3 4v6h6"/>',
    expand: '<path d="M9 3H3v6m0-6 7 7m5 11h6v-6m0 6-7-7"/>',
    shrink: '<path d="M3 3l7 7m-7 0h7V3m11 18-7-7m0 7v-7h7"/>',
    view: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="3.8" ry="9"/><path d="M3 12h18"/>',
  };
  const ico = (k) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lines[k] || ''}</svg>`;
  const engines = [
    {
      id: 'google',
      name: 'Google',
      domain: 'google.com',
      color: '#5385e0',
      direct: true,
      home: 'https://www.google.com/webhp?igu=1',
      search: 'https://www.google.com/search',
      key: 'q',
      img: 'https://ik.imagekit.io/1lbs7ykk4/core_asset_30_Jba1jqJfT3.png',
    },
    {
      id: 'bing',
      name: 'Bing',
      domain: 'bing.com',
      color: '#0096a8',
      direct: true,
      home: 'https://www.bing.com/webhp?igu=1',
      search: 'https://www.bing.com/search',
      key: 'q',
      img: 'https://ik.imagekit.io/1lbs7ykk4/core_asset_31_i0gqGhY-hQ.png',
    },
    {
      id: 'duck',
      name: 'DuckDuckGo',
      domain: 'duckduckgo.com',
      color: '#d56443',
      search: 'https://duckduckgo.com/',
      key: 'q',
      img: 'https://ik.imagekit.io/1lbs7ykk4/core_asset_32_-EB8Wi3657.png',
    },
    {
      id: 'brave',
      name: 'Brave',
      domain: 'search.brave.com',
      color: '#ec633e',
      search: 'https://search.brave.com/search',
      key: 'q',
      img: 'https://ik.imagekit.io/1lbs7ykk4/core_asset_33_wDR5oBb7Dl.png',
    },
    {
      id: 'ecosia',
      name: 'Ecosia',
      domain: 'ecosia.org',
      color: '#46a27d',
      search: 'https://www.ecosia.org/search',
      key: 'q',
      img: 'https://ik.imagekit.io/1lbs7ykk4/core_asset_34_4fmfSqLMFR.png',
    },
    {
      id: 'yahoo',
      name: 'Yahoo',
      domain: 'search.yahoo.com',
      color: '#7134a8',
      img: 'https://ik.imagekit.io/1lbs7ykk4/core_asset_35_ZKxYCRJLNy.png',
    },
    {
      id: 'wiki',
      name: 'Wikipedia',
      domain: 'wikipedia.org',
      color: '#697077',
      img: 'https://ik.imagekit.io/1lbs7ykk4/core_asset_36_em2-BE7I4.png',
    },
  ];

  Object.assign(lines, {
    strip:
      '<rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/>',
    stack:
      '<rect x="7" y="7.5" width="14" height="12" rx="2"/><path d="M4 16V6.5a2 2 0 0 1 2-2h12"/>',
    dots: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></g>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M15 5V4H4v11h1"/>',
  });
  const dirLens = {
    books: 'books',
    science: 'papers',
    files: 'documents',
    islam: 'islamlib',
    maps: 'places',
    finance: 'fx',
    news: 'headlines',
    travel: 'travel',
    sports: 'football',
    tech: 'devqa',
    education: 'books',
  };
  function sub10(p) {
    const t = p.get('tab');
    return t === 'categories' || t === 'visual' || Directory10.by(t) ? t : 'all';
  }
  function href(q, sub = 'all', page = 1) {
    const p = new URLSearchParams({ q });
    if (sub !== 'all') p.set('tab', sub);
    if (!q) p.delete('q');
    const c = storeResults.get(q)?.chat;
    if (c?.searchContinued && CoreAI.isSaved(c)) p.set('c', c.id);
    if (page > 1) p.set('p', String(page));
    return '#/search?' + p;
  }
  function nav(h) {
    if (CoreRoute.hash === h) route();
    else CoreRoute.hash = h;
  }
  function labels() {
    head.dir = view.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (lang === lastLang) return;
    for (const part of [head, view]) {
      part.querySelectorAll('[data-st]').forEach((el) => (el.textContent = tx(el.dataset.st)));
      part.querySelectorAll('[data-slabel]').forEach((el) => {
        el.setAttribute('aria-label', tx(el.dataset.slabel));
        if (el.matches('button,a')) el.title = tx(el.dataset.slabel);
      });
      part.querySelectorAll('[data-sicon]').forEach((el) => (el.innerHTML = ico(el.dataset.sicon)));
    }
    head.querySelector('.sr-tabs').setAttribute('aria-label', tx('tabbar'));
    head.querySelectorAll('.sr-tabs button:disabled').forEach((b) => (b.title = tx('later')));
    qbox.placeholder = tx('ph');
    lastLang = lang;
  }
  function notice(k, retry = null) {
    const box = $('#cs-error');
    box.dir = lang === 'ar' ? 'rtl' : 'ltr';
    box.querySelector('span').textContent = tx(k);
    $('#cs-retry').textContent = tx('retry');
    $('#cs-retry').hidden = !retry;
    $('#cs-dismiss').setAttribute('aria-label', tx('close'));
    retryFn = retry;
    box.hidden = false;
  }
  function hideNotice() {
    $('#cs-error').hidden = true;
    retryFn = null;
  }
  $('#cs-retry').onclick = () => retryFn?.();
  $('#cs-dismiss').onclick = hideNotice;
  const meter = $('#cs-load'),
    ink = meter.firstElementChild;
  function resetMeter() {
    meter.hidden = true;
    ink.style.transition = 'none';
    ink.style.transform = 'scaleX(0)';
    $('#cs-load-status').textContent = '';
    for (const el of [$('#form'), $('#sr-form')]) el.removeAttribute('aria-busy');
  }
  function cancel() {
    if (pending) {
      pending.ctl.abort();
      pending = null;
    }
    resetMeter();
  }
  function startMeter() {
    meter.hidden = false;
    meter.dir = lang === 'ar' ? 'rtl' : 'ltr';
    ink.style.transition = 'none';
    ink.style.transform = 'scaleX(.015)';
    void ink.offsetWidth;
    ink.style.transition = reduce.matches ? 'none' : 'transform 4.5s cubic-bezier(.08,.65,.12,1)';
    ink.style.transform = 'scaleX(.86)';
    $('#cs-load-status').textContent = tx('loading');
    (current ? $('#sr-form') : $('#form')).setAttribute('aria-busy', 'true');
  }
  function keepRecord(e) {
    storeResults.delete(e.q);
    storeResults.set(e.q, e);
    if (storeResults.size > 8) {
      for (const [q, v] of storeResults) {
        if (v !== current && v !== e) {
          CoreAI.stopQuick(v.chat, true);
          Hub.dispose(v.packet);
          storeResults.delete(q);
          break;
        }
      }
    }
  }
  async function submit(value, sub = 'all', fromHash = '', pg = 1) {
    const q = (value || '').trim();
    if (!q || q.length > 4000) {
      cancel();
      notice(!q ? (attached ? 'image' : 'missing') : 'long');
      return;
    }
    hideNotice();
    if (CoreSafeSearch.isBlockedQuery(q)) {
      cancel();
      keepRecord({
        q,
        packet: { rows: [], picks: [] },
        chat: null,
        needsRows: false,
        safeBlocked: true,
        page: 1,
        idx: 0,
        y: 0,
      });
      if (fromHash) route();
      else nav(href(q, sub, 1));
      return;
    }
    const same = storeResults.get(q);
    if (same && !same.safeBlocked && (!same.needsRows || sub === 'ai' || sub !== 'all')) {
      cancel();
      if (fromHash) route();
      else nav(href(q, sub, pg));
      return;
    }
    if (pending?.q === q && pending.sub === sub && pending.fromHash === fromHash) return;
    cancel();
    const gate = { q, sub, fromHash, ctl: new AbortController() };
    pending = gate;
    startMeter();
    try {
      const packet = await CoreAI.resultPacket(q, gate.ctl.signal);
      if (pending !== gate || gate.ctl.signal.aborted) return;
      ink.style.transition = reduce.matches ? 'none' : 'transform 100ms ease-out';
      ink.style.transform = 'scaleX(1)';
      if (!reduce.matches) await new Promise((res) => setTimeout(res, 110));
      if (pending !== gate || gate.ctl.signal.aborted || (fromHash && CoreRoute.hash !== fromHash))
        return;
      keepRecord(
        same
          ? Object.assign(same, { packet, needsRows: false })
          : { q, packet, chat: null, page: 1, expanded: pg > 1, idx: 0, y: 0 },
      );
      pending = null;
      if (fromHash) route();
      else nav(href(q, sub, pg));
    } catch (err) {
      if (gate.ctl.signal.aborted || pending !== gate) return;
      pending = null;
      resetMeter();
      notice(staticPreview ? 'offline' : 'failed', () =>
        submit(q, sub, fromHash && CoreRoute.hash === fromHash ? fromHash : '', pg),
      );
    }
  }
  let resolving = '',
    missedID = '';
  function gateRoute(params) {
    const q = (params.get('q') || '').trim(),
      id = params.get('c'),
      sub = sub10(params),
      h = CoreRoute.hash;
    if (q && CoreSafeSearch.isBlockedQuery(q)) {
      keepRecord({
        q,
        packet: { rows: [], picks: [] },
        chat: null,
        needsRows: false,
        safeBlocked: true,
        page: 1,
        idx: 0,
        y: 0,
      });
      return true;
    }
    let e = storeResults.get(q);
    if (e?.safeBlocked && !CoreSafeSearch.isBlockedQuery(q)) {
      storeResults.delete(q);
      e = undefined;
    }
    if (sub !== 'ai' && sub !== 'all') {
      if (!e)
        keepRecord({
          q,
          packet: { rows: [], picks: [] },
          chat: null,
          needsRows: true,
          page: Math.max(1, +params.get('p') || 1),
          idx: 0,
          y: 0,
        });
      return true;
    }
    if (!q) {
      CoreRoute.hash = sub === 'ai' ? '#/ai' : '#/';
      return false;
    }
    if (id && /^[\w-]{1,95}$/.test(id) && e?.chat?.id !== id && missedID !== h) {
      if (resolving !== h) {
        resolving = h;
        void CoreAI.findContinued(id, q).then((c) => {
          if (resolving !== h || CoreRoute.hash !== h) return;
          resolving = '';
          if (c) {
            if (e) {
              CoreAI.stopQuick(e.chat, true);
              e.chat = c;
            } else
              keepRecord({
                q,
                chat: c,
                packet: { rows: [], picks: c.turns[0].sources || [] },
                needsRows: true,
                page: 1,
                idx: 0,
                y: 0,
              });
          } else missedID = h;
          route();
        });
      }
      return false;
    }
    if (e && (!e.needsRows || sub === 'ai')) return true;
    if (!current) {
      input.value = q;
      setLauncher(false);
      setSM(false);
    }
    void submit(q, sub, h, Number(params.get('p')) || 1);
    return false;
  }
  function announce(s) {
    $('#cs-announce').textContent = s;
  }
  document.addEventListener(
    'input',
    (e) => {
      if ([input, qbox, $('#lq')].includes(e.target)) {
        if (pending) cancel();
        hideNotice();
      }
    },
    true,
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pending) {
      cancel();
      hideNotice();
    }
  });
  function paintQuick(e) {
    if (current !== e || tab !== 'ai') return;
    const x = e.chat?.turns[0],
      state =
        !x || x.status === 'received' || x.status === 'writing'
          ? 'pending'
          : x.status === 'complete'
            ? 'ready'
            : 'error';
    const box = $('#sr-overview'),
      fold = $('#cq-fold'),
      body = $('#sr-over-answer'),
      down = $('#cq-down');
    box.dataset.state = state;
    box.setAttribute('aria-busy', String(state === 'pending'));
    $('#cq-status').textContent = tx(
      state === 'pending'
        ? 'busy'
        : state === 'ready'
          ? 'complete'
          : x.status === 'stopped'
            ? 'stopped'
            : 'aiError',
    );
    fold.hidden = state === 'pending';
    down.hidden = state !== 'ready' || tab === 'ai';
    down.setAttribute('aria-expanded', String(tab === 'ai'));
    $('#cq-retry').hidden = state !== 'error' || tab === 'ai';
    const text =
      state === 'ready'
        ? CoreAI.quickText(x.answer)
        : state === 'error'
          ? tx(x.status === 'stopped' ? 'stopped' : 'aiError')
          : '';
    const key = e.q + '\n' + state + '\n' + text;
    if (lastText === key) return;
    lastText = key;
    body.replaceChildren();
    if (state !== 'ready' || reduce.matches) {
      body.textContent = text;
      return;
    }
    const frag = document.createDocumentFragment();
    let i = 0;
    for (const token of text.split(/(\s+)/)) {
      if (!token.trim()) {
        frag.append(token);
        continue;
      }
      const span = document.createElement('span');
      span.className = 'cq-word';
      span.style.setProperty('--wait', Math.min(880, i++ * 22) + 'ms');
      span.textContent = token;
      frag.append(span);
    }
    body.append(frag);
  }
  function closeMenu(focus = false) {
    if (!menu) return;
    menu.hidden = true;
    const b = menu.previousElementSibling;
    b?.setAttribute('aria-expanded', 'false');
    if (focus) b?.focus({ preventScroll: true });
    menu = null;
  }
  document.addEventListener('pointerdown', (e) => {
    if (menu && !e.target.closest('.cs-meta')) closeMenu();
  });
  document.addEventListener('focusin', (e) => {
    if (menu && !e.target.closest('.cs-meta')) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu) closeMenu(true);
  });
  $('#cs-pages').onclick = (ev) => {
    const b = ev.target.closest('[data-page]');
    if (!current || !b || b.disabled) return;
    const k = Number(b.dataset.page);
    if (k === current.page) {
      goResults();
      return;
    }
    jumpRequested = true;
    nav(href(current.q, 'all', k));
  };

  // Integration point for the future first-party index. No network/fallback
  // results are ever placed here. The arrow changes real document height.
  const nativePackets = new Map();
  let ciAnim = null,
    attachQueue = null;
  function setNativeResults(query, items) {
    if (typeof query !== 'string' || !Array.isArray(items)) return false;
    const key = query.trim();
    if (!key) return false;
    const seen = new Set(),
      clean = [];
    for (const row of items) {
      const u = CoreAI.publicLink(row?.url);
      if (!u || seen.has(u)) continue;
      seen.add(u);
      clean.push({
        url: u,
        title: String(row.title || new URL(u).hostname).slice(0, 370),
        snippet: String(row.snippet || row.description || '').slice(0, 950),
      });
    }
    nativePackets.set(key, clean);
    if (nativePackets.size > 12) nativePackets.delete(nativePackets.keys().next().value);
    if (current?.q === key) drawIndex(current);
    return true;
  }
  function drawIndex(e, animate = false) {
    const area = $('#ci-region'),
      box = $('#ci-items'),
      root = area.closest('.cs-native'),
      rows = nativePackets.get(e.q) || [],
      open = rows.length > 1 && !!e.indexOpen;
    ciAnim?.cancel();
    const was = area.offsetHeight;
    root.dataset.open = String(open);
    $('#ci-empty').hidden = rows.length > 0;
    box.innerHTML = (open ? rows : rows.slice(0, 1))
      .map(
        (v) =>
          `<article><a href="${esc(v.url)}" rel="noopener noreferrer" target="_blank" dir="auto">${esc(v.title)}</a>${v.snippet ? `<p dir="auto">${esc(v.snippet)}</p>` : ''}</article>`,
      )
      .join('');
    const b = $('#cs-more');
    b.disabled = rows.length <= 1;
    b.setAttribute('aria-expanded', String(open));
    b.title = tx(open ? 'lessIndex' : 'moreIndex');
    b.setAttribute('aria-label', b.title);
    const now = area.offsetHeight;
    if (animate && !reduce.matches && was !== now && area.animate)
      ciAnim = area.animate([{ height: was + 'px' }, { height: now + 'px' }], {
        duration: 220,
        easing: 'ease-out',
      });
    measureSoon();
  }
  $('#cs-more').onclick = () => {
    if (!current || tab !== 'all') return;
    current.indexOpen = !current.indexOpen;
    drawIndex(current, true);
  };
  window.CoreIndex = Object.freeze({ setResults: setNativeResults });
  const visibilityKey = 'core:search:visibility:v1';
  let blocked = new Set(),
    hiddenURLs = new Set(),
    undoOp = null,
    undoTimer = 0;
  try {
    const data = JSON.parse(store.get(visibilityKey, '{}'));
    blocked = new Set(
      (Array.isArray(data.hosts) ? data.hosts : []).filter(
        (s) => typeof s === 'string' && s.length < 254,
      ),
    );
    hiddenURLs = new Set(
      (Array.isArray(data.urls) ? data.urls : []).filter((u) => CoreAI.publicLink(u)),
    );
  } catch {}
  const hostOf = (u) => new URL(u).hostname.toLowerCase().replace(/^www\./, '');
  function visibleRows(e) {
    const base = e.packet.rows.filter((r) => {
      const h = hostOf(r.url);
      return !hiddenURLs.has(r.url) && ![...blocked].some((b) => b === h || h.endsWith('.' + b));
    });
    if (typeof CoreSafeSearch !== 'undefined' && CoreSafeSearch.isSafeMode()) {
      const res = CoreSafeSearch.filterResults(base);
      e._safeHidden = res.hiddenCount;
      return res.rows;
    }
    e._safeHidden = 0;
    return base;
  }
  function flushFilters() {
    store.set(visibilityKey, JSON.stringify({ hosts: [...blocked], urls: [...hiddenURLs] }));
    if (current && tab === 'all') results(current);
  }
  function clearFeedback() {
    clearTimeout(undoTimer);
    $('#cx-feedback').hidden = true;
    undoOp = null;
  }
  function feedback(msg, undo) {
    clearFeedback();
    const bar = $('#cx-feedback');
    bar.dir = lang === 'ar' ? 'rtl' : 'ltr';
    bar.querySelector('span').textContent = msg;
    $('#cx-undo').textContent = tx('undo');
    $('#cx-undo').hidden = !undo;
    $('#cx-feedback-close').setAttribute('aria-label', tx('close'));
    bar.hidden = false;
    undoOp = undo;
    undoTimer = setTimeout(clearFeedback, 8500);
  }
  $('#cx-undo').onclick = () => {
    const fn = undoOp;
    clearFeedback();
    fn?.();
  };
  $('#cx-feedback-close').onclick = clearFeedback;
  function blockManager() {
    const d = $('#cx-blocklist'),
      out = $('#cx-block-body');
    d.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#cx-block-title').textContent = tx('manage');
    $('#cx-block-close').setAttribute('aria-label', tx('close'));
    out.replaceChildren();
    for (const [kind, group] of [
      ['hosts', blocked],
      ['urls', hiddenURLs],
    ]) {
      if (!group.size) continue;
      const h = document.createElement('h3');
      h.textContent = tx(kind === 'hosts' ? 'blockedSites' : 'hiddenRows');
      out.append(h);
      for (const entry of group) {
        const row = document.createElement('div');
        row.className = 'cx-blockrow';
        const a = document.createElement('bdi');
        a.dir = 'ltr';
        a.textContent = entry;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = tx(kind === 'hosts' ? 'unblock' : 'restore');
        btn.onclick = () => {
          group.delete(entry);
          clearFeedback();
          flushFilters();
          blockManager();
        };
        row.append(a, btn);
        out.append(row);
      }
    }
    if (!out.childNodes.length) out.textContent = tx('noneHidden');
    if (!d.open) d.showModal();
  }
  $('#cx-manage').onclick = blockManager;
  $('#cx-block-close').onclick = () => $('#cx-blocklist').close();
  function results(e) {
    closeMenu();
    const rows = visibleRows(e),
      n = rows.length,
      perPage = pageSize(n),
      pc = Math.max(1, Math.ceil(n / perPage));
    e.page = clamp(Math.round(e.page) || 1, 1, pc);
    $('#cs-total').textContent = n ? num(n) : '';
    if (e._safeHidden > 0 && !e._safeNoticed) {
      e._safeNoticed = true;
      feedback((T[lang] || T.en).trSafeHidden);
    }
    if (e.q && !isSensitiveQuery(e.q) && !e._histLogged && n > 0) {
      e._histLogged = true;
      CoreSearchHistory.add({ q: e.q, section: tab || 'all', lang, count: n });
    }
    $('#cx-manage').hidden = !blocked.size && !hiddenURLs.size;
    $('#cs-nohits').hidden = !!n;
    $('#cs-nohits').textContent = tx(e.packet.rows.length ? 'filtered' : 'noHits');
    const i = (e.page - 1) * perPage,
      more = $('#at-moreweb');
    more.hidden = n <= collapsed(e);
    more.setAttribute('aria-expanded', String(!!e.expanded));
    more.textContent = e.expanded ? Hub.L('عرض أقل', 'Show less') : tx('more');
    const act = (k, glyph, label) =>
      `<button type="button" role="menuitem" data-ra="${k}">${ico(glyph)}<span>${esc(tx(label))}</span></button>`;
    const favLabel = (u) =>
      CoreFavorites.has(u)
        ? isRtlLang()
          ? 'إزالة من المفضلة'
          : 'Remove from Favorites'
        : isRtlLang()
          ? 'إضافة إلى المفضلة'
          : 'Add to Favorites';
    $('#sr-web-list').innerHTML = rows
      .slice(i, i + (e.expanded ? perPage : collapsed(e)))
      .map((r, j) => {
        const u = esc(r.url),
          host = esc(hostOf(r.url)),
          m = 'cx-opt-' + j,
          t = 'cx-act-' + j,
          isFav = CoreFavorites.has(r.url);
        return `<article class="cs-result${isFav ? ' is-favorited' : ''}" data-ri="${i + j}"><h3 dir="auto"><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a></h3><p dir="auto">${esc(r.snippet || tx('noDesc'))}</p><div class="cs-meta"><button class="cs-dots" type="button" aria-haspopup="menu" aria-label="${esc(tx('options') + ' · ' + r.title)}" aria-controls="${m}" aria-expanded="false">${ico('dots')}</button><div class="cs-menu" role="menu" id="${m}" hidden><a href="${u}" target="_blank" role="menuitem" rel="noopener noreferrer" title="${u}">${ico('globe')}<bdi>${host}</bdi></a><button type="button" role="menuitem" data-ra="fav">${ico('bookmark')}<span>${esc(favLabel(r.url))}</span></button>${act('copy', 'copy', 'copyLink')}${act('read', 'doc8', 'readPage')}${act('hide', 'minus', 'hideRow')}${act('block', 'ban', 'blockHost')}</div><button class="cx-ai-menu" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="${t}" aria-label="${esc(tx('tools') + ' · ' + r.title)}">${ico('spark')}<bdi>Core AI</bdi></button><div class="cs-menu cx-actions" role="menu" id="${t}" hidden>${act('summary', 'doc8', 'summary')}${act('article', 'pen8', 'article')}${act('deep', 'search', 'deep')}${act('ask', 'chat8', 'ask')}</div></div></article>`;
      })
      .join('');
    const relHTML = Peeks11.relatedHTML(e);
    if (relHTML) {
      const list = $('#sr-web-list'),
        nth = list.children[Math.min(4, list.children.length - 1)];
      if (nth) nth.insertAdjacentHTML('afterend', relHTML);
    } else if (n)
      Peeks11.relatedFor(e, () => {
        if (current === e && tab === 'all') results(e);
      });
    const pager = $('#cs-pages');
    pager.hidden = !e.expanded || !n;
    if (e.expanded && n) {
      const make = (k, l, s, disabled = false) =>
        `<button type="button" data-page="${k}" aria-label="${esc(l)}" ${disabled ? 'disabled' : ''} ${k === e.page && !disabled ? 'aria-current="page"' : ''}>${s}</button>`;
      pager.innerHTML =
        make(
          e.page - 1,
          tx('prevPage'),
          '<span class="sr-nextico">' + ico('left') + '</span>',
          e.page === 1,
        ) +
        Array.from({ length: pc }, (_, j) =>
          make(j + 1, tx('page') + ' ' + num(j + 1), num(j + 1)),
        ).join('') +
        make(
          e.page + 1,
          tx('nextPage'),
          '<span class="sr-nextico">' + ico('arrow') + '</span>',
          e.page === pc,
        );
    } else pager.replaceChildren();
  }
  async function copyLink(u) {
    try {
      await navigator.clipboard.writeText(u);
      return true;
    } catch {
      const a = document.createElement('textarea');
      a.value = u;
      a.style.cssText = 'position:fixed;left:-10000px;top:0';
      document.body.append(a);
      a.select();
      try {
        return document.execCommand('copy');
      } catch {
        return false;
      } finally {
        a.remove();
      }
    }
  }
  function attachFromTool(row, kind) {
    if (current && tab === 'all') {
      attachQueue = { q: current.q, row, kind };
      nav(href(current.q, 'ai', current.page));
    } else if (!AI.hidden) {
      CoreAI.attachPage(row, kind);
      if (current && tab === 'ai') scrollTalk();
    }
  }
  function promoted(c) {
    if (current?.chat !== c || tab !== 'ai') return;
    const h = href(current.q, 'ai', current.page);
    if (CoreRoute.hash !== h)
      try {
        CoreRoute.replaceState(h);
      } catch {
        CoreRoute.hash = h;
      }
  }
  $('#sr-web-list').onclick = async (ev) => {
    const b = ev.target.closest('button');
    if (!b || !current) return;
    const row = visibleRows(current)[Number(b.closest('[data-ri]')?.dataset.ri)];
    if (!row) return;
    if (b.hasAttribute('aria-controls')) {
      const m = b.nextElementSibling,
        was = m === menu;
      closeMenu();
      if (!was) {
        menu = m;
        m.hidden = false;
        b.setAttribute('aria-expanded', 'true');
        m.querySelector('a,button')?.focus({ preventScroll: true });
      }
      return;
    }
    const cmd = b.dataset.ra;
    if (!cmd) return;
    closeMenu(true);
    if (cmd === 'fav') {
      const res = CoreFavorites.toggle({
        kind: 'web',
        url: row.url,
        title: row.title,
        subtitle: hostOf(row.url),
        snippet: row.snippet || '',
        route: CoreRoute.hash,
      });
      results(current);
      feedback(
        res.added
          ? isRtlLang()
            ? 'تمت الإضافة إلى العناصر المفضلة'
            : 'Saved to Favorites'
          : isRtlLang()
            ? 'تمت الإزالة من العناصر المفضلة'
            : 'Removed from Favorites',
        () => {
          CoreFavorites.toggle({
            kind: 'web',
            url: row.url,
            title: row.title,
            subtitle: hostOf(row.url),
            snippet: row.snippet || '',
            route: CoreRoute.hash,
          });
          results(current);
        },
      );
      return;
    }
    if (cmd === 'read') {
      Reader11.go(row.url, CoreRoute.hash);
      return;
    }
    if (cmd === 'copy') {
      feedback(tx((await copyLink(row.url)) ? 'copied' : 'copyFailed'));
      return;
    }
    if (cmd === 'hide' || cmd === 'block') {
      const group = cmd === 'hide' ? hiddenURLs : blocked,
        v = cmd === 'hide' ? row.url : hostOf(row.url);
      group.add(v);
      flushFilters();
      feedback(tx(cmd === 'hide' ? 'hideDone' : 'blockDone'), () => {
        group.delete(v);
        flushFilters();
      });
      return;
    }
    if (cmd === 'ask' || cmd === 'deep') attachFromTool(row, cmd);
    else void CoreAI.beginPage(row, cmd);
  };
  $('#sr-web-list').addEventListener('keydown', (ev) => {
    if (
      !menu ||
      !menu.contains(ev.target) ||
      !['ArrowDown', 'ArrowUp', 'End', 'Home'].includes(ev.key)
    )
      return;
    ev.preventDefault();
    const bs = [...menu.querySelectorAll('a,button')],
      i = bs.indexOf(document.activeElement);
    bs[
      ev.key === 'Home'
        ? 0
        : ev.key === 'End'
          ? bs.length - 1
          : (i + (ev.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length
    ].focus();
  });
  Object.assign(lines, {
    ban: '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
    minus: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',
    doc8: '<path d="M5 3h10l4 4v14H5zm9 0v5h5M8 12h8m-8 4h6"/>',
    pen8: '<path d="m3 20 4-1 13-13-3-3L4 16zm11-14 3 3"/>',
    chat8: '<path d="M4 4h16v12H9l-5 4z"/>',
    bookmark:
      '<path d="M6 4.5h12a1.5 1.5 0 0 1 1.5 1.5v14.2L12 15.6l-7.5 4.6V6A1.5 1.5 0 0 1 6 4.5Z"/>',
  });

  function tidyInput() {
    const val = qbox.value.length > 0;
    $('#sr-clear').hidden = !val;
    head.querySelector('.sr-searchline').hidden = !val;
  }
  function closeHints() {
    const b = $('#sr-hints');
    b.hidden = true;
    hintIndex = -1;
    hintValues = [];
    qbox.setAttribute('aria-expanded', 'false');
    qbox.removeAttribute('aria-activedescendant');
  }
  function hints() {
    if (!current || document.activeElement !== qbox) {
      closeHints();
      return;
    }
    const raw = qbox.value.trim(),
      low = raw.toLocaleLowerCase();
    hintValues = [
      ...new Set(
        CoreSafeSearch.filterQueries([
          ...getRecent(),
          ...(CoreUserPrefs.get('trendingAutocomplete') ? TREND[lang] || TREND.en : []),
        ]).filter((v) => v !== raw && (!low || v.toLocaleLowerCase().includes(low))),
      ),
    ].slice(0, 5);
    if (!hintValues.length) {
      closeHints();
      return;
    }
    const h = $('#sr-hints');
    hintIndex = -1;
    h.hidden = false;
    qbox.setAttribute('aria-expanded', 'true');
    qbox.removeAttribute('aria-activedescendant');
    h.innerHTML = hintValues
      .map(
        (s, i) =>
          `<button type="button" role="option" id="sr-hint-${i}" aria-selected="false" data-hint="${i}">${ico(getRecent().includes(s) ? 'clock' : 'search')}<span dir="auto">${esc(s)}</span></button>`,
      )
      .join('');
  }
  function submitHeader(value) {
    const q = value.trim();
    if (!q) {
      qbox.focus();
      return;
    }
    if (!isSensitiveQuery(q)) {
      setRecent([q, ...getRecent().filter((s) => s !== q)]);
      CoreSearchHistory.add({ q, section: tab || 'all', lang });
    }
    input.value = q;
    closeHints();
    qbox.blur();
    if (tab === 'images') Image11.search(q, '');
    else if (tab === 'videos') Video11.search(q, '');
    else if (tab === 'audio') Audio11.search(q, '');
    else if (tab === 'islam') Islam11.search(q, '');
    else if (tab === 'visual') nav(href(q, 'visual', 1));
    else void submit(q, tab === 'ai' ? 'ai' : 'all');
  }
  $('#sr-form').onsubmit = (e) => {
    e.preventDefault();
    submitHeader(hintIndex >= 0 ? hintValues[hintIndex] : qbox.value);
  };
  qbox.oninput = () => {
    tidyInput();
    hints();
  };
  qbox.onfocus = hints;
  qbox.onkeydown = (e) => {
    if (e.key === 'Escape') {
      closeHints();
      qbox.blur();
      return;
    }
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      submitHeader(hintIndex >= 0 ? hintValues[hintIndex] : qbox.value);
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !hintValues.length) return;
    e.preventDefault();
    hintIndex =
      hintIndex < 0
        ? e.key === 'ArrowDown'
          ? 0
          : hintValues.length - 1
        : (hintIndex + (e.key === 'ArrowDown' ? 1 : -1) + hintValues.length) % hintValues.length;
    $('#sr-hints')
      .querySelectorAll('button')
      .forEach((b, i) => b.setAttribute('aria-selected', i === hintIndex ? 'true' : 'false'));
    qbox.setAttribute('aria-activedescendant', 'sr-hint-' + hintIndex);
  };
  $('#sr-hints').onmousedown = (e) => e.preventDefault();
  $('#sr-hints').onclick = (e) => {
    const b = e.target.closest('[data-hint]');
    if (b) submitHeader(hintValues[Number(b.dataset.hint)] || '');
  };
  $('#sr-clear').onclick = () => {
    qbox.value = '';
    tidyInput();
    qbox.focus();
    hints();
  };
  $('#sr-mic').onclick = () => {
    closeHints();
    openVoice(qbox);
  };
  function hideAccount() {
    const n = $('#sr-account-note');
    if (n) n.hidden = true;
    $('#sr-sign').setAttribute('aria-expanded', 'false');
  }
  document.addEventListener('pointerdown', (e) => {
    if (!current) return;
    if (!e.target.closest('.sr-searchbox')) closeHints();
    if (!e.target.closest('.sr-account')) hideAccount();
  });
  document.addEventListener('focusin', (e) => {
    if (current && !e.target.closest('.sr-searchbox')) closeHints();
  });

  /* Intrinsic-height carousel. Scroll already consumed is added at the leading
    edge, never as an empty spacer between the windows and the first result. */
  let cards = [],
    deckOwner = null,
    G = null,
    fraction = 0,
    live = false,
    engaged = false,
    manual = false,
    manualAt = NaN,
    pos = 0,
    layout = store.get('core:windows:v1', 'stack') === 'strip' ? 'strip' : 'stack',
    mix = layout === 'strip' ? 1 : 0;
  let motion = 0,
    slide = 0,
    layoutJob = 0,
    scrollJob = 0,
    measureJob = 0,
    touch = null,
    suppress = 0,
    lastWheel = 0,
    wheelX = 0,
    wheelLock = 0;
  const baseEngines = engines.slice();
  const visualEngines = [
    {
      id: 'bingcam',
      name: 'Bing Visual Search',
      domain: 'bing.com/camera',
      color: '#087c82',
      direct: true,
      url: 'https://www.bing.com/camera',
      mark: 'b',
      img: baseEngines.find((x) => x.id === 'bing').img,
    },
    {
      id: 'glens',
      name: 'Google Lens',
      domain: 'lens.google.com',
      color: '#4285f4',
      url: 'https://lens.google.com/',
      mark: 'G',
      img: baseEngines.find((x) => x.id === 'google').img,
    },
    {
      id: 'gimages',
      name: 'Google Images',
      domain: 'images.google.com',
      color: '#34a853',
      url: 'https://images.google.com/',
      mark: 'Gi',
      img: baseEngines.find((x) => x.id === 'google').img,
    },
    {
      id: 'yandex',
      name: 'Yandex Visual',
      domain: 'yandex.com/images',
      color: '#d73b32',
      url: 'https://yandex.com/images/',
      mark: 'Я',
      img: '',
    },
    {
      id: 'tineye',
      name: 'TinEye Reverse',
      domain: 'tineye.com',
      color: '#374e99',
      url: 'https://tineye.com/',
      mark: 'T',
      img: '',
    },
    {
      id: 'saucenao',
      name: 'SauceNAO',
      domain: 'saucenao.com',
      color: '#e05d44',
      url: 'https://saucenao.com/',
      mark: 'S',
      img: '',
    },
    {
      id: 'tracemoe',
      name: 'trace.moe Anime',
      domain: 'trace.moe',
      color: '#7462a7',
      url: 'https://trace.moe/',
      mark: 't.',
      img: '',
    },
  ];
  const N = engines.length,
    smooth = (x) => x * x * (3 - 2 * x),
    lerp = (a, b, n) => a + (b - a) * n,
    wrap = (x) => ((x % N) + N) % N,
    relative = (i, p) => wrap(i - p + N / 2) - N / 2;
  function orderEnginesForTab() {
    if (tab === 'visual') {
      visualEngines.forEach((g, k) => {
        engines[k] = g;
      });
      return;
    }
    const want = ['images', 'videos', 'audio'].includes(tab)
      ? ['bing', 'google', 'wiki', 'duck', 'brave', 'ecosia', 'yahoo']
      : ['google', 'bing', 'duck', 'brave', 'ecosia', 'yahoo', 'wiki'];
    want.forEach((id, k) => {
      engines[k] = baseEngines.find((x) => x.id === id) || baseEngines[k];
    });
  }
  function orderImageEngines() {
    orderEnginesForTab();
  }
  const deckMode = () => ['all', 'images', 'videos', 'audio', 'visual', 'islam'].includes(tab);
  const sceneHome = document.createComment('Core search windows');
  scene.before(sceneHome);
  function deckURL(g, e) {
    if (tab === 'visual')
      return g.url + (e.q && g.id === 'gimages' ? '?q=' + encodeURIComponent(e.q) : '');
    const q =
        e.q +
        (tab === 'images' && e.sc
          ? ' ' +
            ({
              icons: 'icons',
              anime: 'anime',
              history: 'historic photographs',
              wall: 'wallpaper',
              portrait: 'portrait',
              art: 'art',
              animals: 'animals',
              nature: 'nature',
              places: 'architecture',
            }[e.sc] || '')
          : ''),
      code = Locale11.detect(e.q || 'ar'),
      u = ImageSources11.endpoint;
    if (tab === 'images') {
      switch (g.id) {
        case 'google':
          return u('https://www.google.com/search', {
            igu: 1,
            newwindow: 1,
            safe: 'active',
            hl: lang,
            q: (lang === 'ar' ? 'ابحث عن صور ' : 'search for images ') + q,
          });
        case 'bing':
          return u('https://www.bing.com/images/search', { q, adlt: 'strict', setlang: lang });
        case 'duck':
          return u('https://duckduckgo.com/', { q, ia: 'images', iax: 'images', kp: 1 });
        case 'brave':
          return u('https://search.brave.com/images', { q });
        case 'ecosia':
          return u('https://www.ecosia.org/images', { q });
        case 'yahoo':
          return u('https://images.search.yahoo.com/search/images', { p: q });
        case 'wiki':
          return u('https://' + code + '.wikipedia.org/w/index.php', {
            title: 'Special:Search',
            search: e.q,
            ns6: 1,
            fulltext: 1,
          });
      }
    }
    if (tab === 'videos') {
      switch (g.id) {
        case 'google':
          return u('https://www.google.com/search', {
            igu: 1,
            newwindow: 1,
            safe: 'active',
            hl: lang,
            q: (lang === 'ar' ? 'ابحث عن فيديوهات ' : 'search for videos ') + q,
          });
        case 'bing':
          return u('https://www.bing.com/videos/search', { q, adlt: 'strict', setlang: lang });
        case 'duck':
          return u('https://duckduckgo.com/', { q, ia: 'videos', iax: 'videos', kp: 1 });
        case 'brave':
          return u('https://search.brave.com/videos', { q });
        case 'ecosia':
          return u('https://www.ecosia.org/videos', { q });
        case 'yahoo':
          return u('https://video.search.yahoo.com/search/video', { p: q });
        case 'wiki':
          return u('https://www.youtube.com/results', { search_query: q });
      }
    }
    if (tab === 'audio') {
      switch (g.id) {
        case 'google':
          return u('https://www.google.com/search', {
            igu: 1,
            newwindow: 1,
            safe: 'active',
            hl: lang,
            q: (lang === 'ar' ? 'ابحث عن صوتيات ' : 'search for audio ') + q,
          });
        case 'bing':
          return u('https://www.bing.com/search', {
            igu: 1,
            setlang: lang,
            q: (lang === 'ar' ? 'استمع إلى صوتيات ' : 'audio podcast ') + q,
          });
        case 'duck':
          return u('https://duckduckgo.com/', { q: (lang === 'ar' ? 'صوتيات ' : 'audio ') + q });
        case 'brave':
          return u('https://search.brave.com/search', {
            q: (lang === 'ar' ? 'صوتيات ' : 'audio ') + q,
          });
        case 'ecosia':
          return u('https://www.ecosia.org/search', {
            q: (lang === 'ar' ? 'صوتيات ' : 'audio ') + q,
          });
        case 'yahoo':
          return u('https://archive.org/search', { query: q + ' AND mediatype:audio' });
        case 'wiki':
          return u('https://commons.wikimedia.org/w/index.php', { search: q + ' filetype:audio' });
      }
    }
    if (g.id === 'yahoo') return u('https://search.yahoo.com/search', { p: q });
    if (g.id === 'wiki') return u('https://' + code + '.wikipedia.org/w/index.php', { search: q });
    return u(g.search, {
      [g.key || 'q']: Hub.regionalQuery(q),
      ...(g.id === 'google' ? { hl: lang, newwindow: 1 } : {}),
    });
  }
  function attachLaunchOverlay(c, url, label) {
    if (c.launch) return;
    c.el.classList.add('cw-owned11');
    const a = document.createElement('a');
    a.className = 'cw-launch11';
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.innerHTML =
      '<span>' +
      esc(
        label || (lang === 'ar' ? 'انتقل إلى الموقع في تبويب جديد ↗' : 'Open on provider site ↗'),
      ) +
      '</span>';
    c.launch = a;
    c.body.append(a);
    arm();
  }
  function modeFrame(i) {
    const c = cards[i],
      g = engines[i],
      e = deckOwner;
    if (!c || !e || c.answerStarted || staticPreview) return;
    c.answerStarted = true;
    const url = deckURL(g, e);
    function add(f) {
      if (!c.el.isConnected || deckOwner !== e) return;
      f.className = 'cw-frame';
      f.referrerPolicy = 'no-referrer';
      f.title = g.name + ' · ' + e.q;
      c.frame = f;
      c.slate.hidden = true;
      c.body.prepend(f);
      arm();
    }
    if (tab === 'visual') {
      if (g.id === 'bingcam') {
        const f = document.createElement('iframe');
        f.setAttribute(
          'sandbox',
          'allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
        );
        f.setAttribute(
          'allow',
          "camera https://www.bing.com; microphone 'none'; geolocation 'none'",
        );
        f.src = url;
        add(f);
        return;
      }
      c.note.textContent =
        lang === 'ar'
          ? 'ارفع الصورة أو ابحث بصريًا مباشرة على موقع المزوّد في تبويب خارجي.'
          : 'Upload an image or run reverse visual lookup directly on the provider site.';
      attachLaunchOverlay(
        c,
        url,
        lang === 'ar' ? 'افتح ' + g.name + ' لرفع صورة ↗' : 'Open ' + g.name + ' to upload image ↗',
      );
      return;
    }
    if (g.id === 'bing' || g.id === 'google') {
      const f = document.createElement('iframe');
      f.setAttribute(
        'sandbox',
        'allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
      );
      f.setAttribute(
        'allow',
        "fullscreen; autoplay; encrypted-media; camera 'none'; microphone 'none'; payment 'none'",
      );
      if ('credentialless' in f && g.id === 'bing') f.credentialless = true;
      f.src = url;
      add(f);
      return;
    }
    if (tab === 'images' && g.id === 'wiki') {
      const ctl = (c.loader = new AbortController());
      void (async () => {
        try {
          const t = await ImageSources11.terms(e.q, ctl.signal),
            d = await ImageSources11.read('wiki', t, 'lead', null, ctl.signal);
          if (ctl.signal.aborted) return;
          if (!d.items.length) {
            c.note.textContent = X11('No matching images');
            attachLaunchOverlay(c, url);
            return;
          }
          const f = document.createElement('iframe');
          f.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
          f.srcdoc =
            '<!doctype html><html lang="' +
            lang +
            '" dir="' +
            head.dir +
            '"><meta charset="utf-8"><base target="_blank"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src https:; style-src \'unsafe-inline\'"><style>body{font:16px/1.5 system-ui;padding:15px;color:#23362c;background:#fff}h1{font-family:Georgia}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}a{color:#185a50;text-decoration:none}img{width:100%;height:110px;object-fit:cover;border-radius:8px;background:#edf3ee}b{display:block}</style><h1>Wikipedia · ' +
            esc(X11('Images')) +
            '</h1><main>' +
            d.items
              .map(
                (a) =>
                  '<a href="' +
                  esc(a.page) +
                  '" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="' +
                  esc(a.thumb) +
                  '" alt=""><b dir="auto">' +
                  esc(a.title) +
                  '</b></a>',
              )
              .join('') +
            '</main></html>';
          add(f);
        } catch {
          if (!ctl.signal.aborted) {
            c.note.textContent = X11('Sources unavailable');
            attachLaunchOverlay(c, url);
          }
        }
      })();
      return;
    }
    c.note.textContent = X11('The provider opens in a separate tab.');
    attachLaunchOverlay(c, url);
  }
  function detachImage11() {
    if (Image11.current()) {
      const c = Image11.current();
      if (deckOwner) c.doc.idx = deckOwner.idx;
      destroyDeck();
      sceneHome.after(scene);
      Image11.leave();
    }
    if (Video11.current()) {
      const c = Video11.current();
      if (deckOwner) c.doc.idx = deckOwner.idx;
      destroyDeck();
      sceneHome.after(scene);
      Video11.leave();
    }
    if (Audio11.current()) {
      const c = Audio11.current();
      if (deckOwner) c.doc.idx = deckOwner.idx;
      destroyDeck();
      sceneHome.after(scene);
      Audio11.leave();
    }
    if (Islam11.current()) {
      const c = Islam11.current();
      if (deckOwner) c.doc.idx = deckOwner.idx;
      destroyDeck();
      sceneHome.after(scene);
      Islam11.leave();
    }
  }

  const directFrames = Object.freeze({
    google: (q) => {
      const u = new URL('https://www.google.com/search?igu=1&newwindow=1');
      u.searchParams.set('hl', lang);
      u.searchParams.set('q', q);
      return u.href;
    },
    bing: (q) => {
      const u = new URL('https://www.bing.com/search?igu=1');
      u.searchParams.set('setlang', lang);
      u.searchParams.set('q', q);
      return u.href;
    },
  });
  function mountFrame(i) {
    const c = cards[i],
      g = engines[i];
    if (!deckOwner || !c || c.frame || c.failed || staticPreview) return;
    if (['images', 'videos', 'audio', 'visual'].includes(tab)) {
      modeFrame(i);
      return;
    }
    if (g.id === 'wiki') {
      wikipediaWindow(c, deckOwner);
      return;
    }
    if (g.id === 'duck') {
      answerWindow(c, deckOwner);
      return;
    }
    if (!directFrames[g.id]) {
      attachLaunchOverlay(c, deckURL(g, deckOwner));
      return;
    }
    const f = document.createElement('iframe');
    f.className = 'cw-frame';
    f.referrerPolicy = 'no-referrer';
    f.title = g.name + ' · ' + deckOwner.q;
    f.setAttribute(
      'sandbox',
      'allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
    );
    f.setAttribute(
      'allow',
      "fullscreen; encrypted-media; autoplay; camera 'none'; microphone 'none'; payment 'none'",
    );
    if ('credentialless' in f && g.id === 'bing') f.credentialless = true;
    f.tabIndex = -1;
    f.inert = true;
    f.addEventListener('error', () => {
      if (c.frame !== f) return;
      c.failed = true;
      f.remove();
      c.frame = null;
      c.slate.hidden = false;
      c.note.textContent = tx('frameFail');
    });
    f.src = directFrames[g.id](Hub.regionalQuery(deckOwner.q));
    c.frame = f;
    c.slate.hidden = true;
    c.body.prepend(f);
  }
  function destroyDeck() {
    resetFocus();
    for (const c of cards) c.loader?.abort();
    haltMotion();
    cancelAnimationFrame(slide);
    cancelAnimationFrame(layoutJob);
    slide = layoutJob = 0;
    touch = null;
    cards = [];
    deckOwner = null;
    G = null;
    live = false;
    engaged = false;
    manual = false;
    manualAt = NaN;
    fraction = 0;
    $('#cs-cards').replaceChildren();
    scene.style.setProperty('--spent', '0px');
  }
  function makeDeck(e) {
    destroyDeck();
    orderEnginesForTab();
    deckOwner = e;
    pos = e.idx || 0;
    mix = layout === 'strip' ? 1 : 0;
    const coll = document.createDocumentFragment();
    for (const [i, g] of engines.entries()) {
      const el = document.createElement('section');
      el.className = 'cw-card';
      el.dataset.i = i;
      el.dir = 'ltr';
      el.style.setProperty('--ec', g.color);
      el.setAttribute('aria-label', g.name);
      const vico = g.img
        ? `<img src="${g.img}" alt="">`
        : `<i class="cw-vis-mark" style="width:18px;height:18px;border-radius:5px;font-size:11px">${esc(g.mark || g.name[0])}</i>`;
      const bico = g.img
        ? `<img src="${g.img}" alt="">`
        : `<div class="cw-vis-mark" aria-hidden="true">${esc(g.mark || g.name[0])}</div>`;
      el.innerHTML = `<div class="cw-top"><span class="cw-vendor">${vico}<bdi>${esc(g.name)}</bdi></span><small>${esc(g.domain)}</small><span class="cw-pips" aria-hidden="true"><i></i><i></i><i></i></span></div><div class="cw-body"><div class="cw-state">${bico}<b dir="auto">${esc(e.q || g.name)}</b><span dir="auto">${esc(tx(staticPreview ? 'offline' : directFrames[g.id] || g.id === 'bingcam' || g.id === 'duck' || g.id === 'wiki' ? 'loading' : 'blocked'))}</span></div><i class="cw-edge l" aria-hidden="true"></i><i class="cw-edge r" aria-hidden="true"></i><button type="button" class="cw-hit" aria-label="${esc(tx('expand') + ' · ' + g.name)}"></button></div>`;
      cards.push({
        el,
        body: el.lastElementChild,
        slate: el.querySelector('.cw-state'),
        note: el.querySelector('.cw-state span'),
        hit: el.querySelector('.cw-hit'),
        frame: null,
        failed: false,
      });
      coll.append(el);
    }
    $('#cs-cards').append(coll);
    layoutLabel();
    for (const i of [0, 1, N - 1]) mountFrame(i);
    arm();
    measure();
  }
  function arm() {
    if (!deckOwner || !cards.length) return;
    const n = deckOwner.idx;
    for (const [i, c] of cards.entries()) {
      const active = i === n,
        inside = active && live && pinned;
      if (inside) c.wikiExpand?.();
      c.el.classList.toggle('is-front', active);
      c.el.classList.toggle('is-live', inside);
      if (!active && c.el.contains(document.activeElement)) stage.focus({ preventScroll: true });
      c.el.setAttribute('aria-hidden', String(!active));
      c.hit.hidden = inside;
      c.hit.tabIndex = active && !inside ? 0 : -1;
      c.hit.setAttribute('aria-label', tx(live ? 'interact' : 'expand') + ' · ' + engines[i].name);
      if (c.launch) {
        c.launch.hidden = !inside;
        c.launch.tabIndex = inside ? 0 : -1;
      }
      if (c.frame) {
        c.frame.tabIndex = inside && !c.launch ? 0 : -1;
        c.frame.inert = !inside || !!c.launch;
      }
    }
    const link = $('#cw-external');
    link.href = deckURL(engines[n], deckOwner);
    link.title = link.ariaLabel = X11('Open in browser') + ' · ' + engines[n].name;
    link.innerHTML = ico('out') + '<span>' + esc(X11('Open in browser')) + '</span>';
    $('#cs-position').textContent =
      String(n + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    $('#cs-grip').setAttribute('aria-expanded', String(live));
    $('#cs-grip').title = tx(live ? 'collapse' : 'expand');
    $('#cs-grip').setAttribute('aria-label', $('#cs-grip').title);
  }
  function layoutLabel() {
    const b = $('#cs-layout');
    b.setAttribute('aria-pressed', String(layout === 'strip'));
    b.title = tx(layout === 'stack' ? 'strip' : 'stack');
    b.setAttribute('aria-label', b.title);
    b.innerHTML = ico(layout === 'stack' ? 'strip' : 'stack');
    stage.dataset.layout = layout;
  }
  function spacing(w) {
    const width = lerp(G.width, G.wide, fraction);
    return lerp(
      Math.min(width * (G.mob ? 0.226 : 0.185), Math.max(10, (width - w * 0.85) / 2 - 3)),
      w + clamp(G.width * 0.027, 9, 21),
      mix,
    );
  }
  function arrange() {
    if (!G || !cards.length) return;
    const w = lerp(G.baseW, G.maxW, fraction),
      gap = spacing(w),
      d = rtl();
    for (const [i, c] of cards.entries()) {
      const off = relative(i, pos),
        dist = Math.abs(off),
        near = Math.min(1, dist),
        scale = lerp(1, lerp(0.845, 1, mix), near);
      c.el.style.setProperty('--shift', (off * d * gap).toFixed(2) + 'px');
      c.el.style.setProperty('--s', scale.toFixed(4));
      c.el.style.setProperty('--drop', ((1 - mix) * 3 * near).toFixed(2) + 'px');
      c.el.dataset.edge = off * d > 0 ? 'right' : off * d < 0 ? 'left' : 'center';
      c.el.style.zIndex = String(Math.max(0, Math.round((3 - dist) * 3)));
      const opacity = lerp(clamp(1 - 0.1 * near - Math.max(0, dist - 1) * 1.65, 0, 1), 1, mix);
      c.el.style.opacity = String(opacity);
      const visible =
        opacity > 0.015 && Math.abs(off * gap) < (lerp(G.width, G.wide, fraction) + w) / 2 + 2;
      c.el.style.visibility = visible ? 'visible' : 'hidden';
      c.el.inert = !visible;
    }
  }
  function pick(n, animate = true) {
    if (!deckOwner) return;
    cancelAnimationFrame(slide);
    const target = wrap(Math.round(n)),
      from = pos,
      to = from + relative(target, from);
    deckOwner.idx = target;
    arm();
    mountFrame(target);
    announce(engines[target].name + ' · ' + num(target + 1) + ' / ' + num(N));
    if (reduce.matches || !animate || Math.abs(to - from) < 0.004) {
      pos = target;
      arrange();
      return;
    }
    const at = performance.now();
    function step(now) {
      const k = clamp((now - at) / 220, 0, 1);
      pos = lerp(from, to, 1 - (1 - k) ** 3);
      arrange();
      if (k < 1) slide = requestAnimationFrame(step);
      else {
        pos = target;
        slide = 0;
        arrange();
      }
    }
    slide = requestAnimationFrame(step);
  }
  $('#cs-prev').onclick = () => {
    if (deckOwner) pick(deckOwner.idx - 1);
  };
  $('#cs-next').onclick = () => {
    if (deckOwner) pick(deckOwner.idx + 1);
  };
  $('#cs-layout').onclick = () => {
    layout = layout === 'stack' ? 'strip' : 'stack';
    store.set('core:windows:v1', layout);
    layoutLabel();
    cancelAnimationFrame(layoutJob);
    const from = mix,
      to = layout === 'strip' ? 1 : 0,
      at = performance.now();
    function step(now) {
      const p = reduce.matches ? 1 : clamp((now - at) / 200, 0, 1);
      mix = lerp(from, to, smooth(p));
      arrange();
      if (p < 1) layoutJob = requestAnimationFrame(step);
      else layoutJob = 0;
    }
    step(at);
  };
  function headH() {
    const h = head.hidden ? 0 : Math.ceil(head.getBoundingClientRect().height);
    if (h) document.body.style.setProperty('--sr-head-h', h + 'px');
    return h;
  }
  function measure() {
    const hh = headH();
    if (!current || !deckMode() || !cards.length || !stage.clientWidth) return;
    const refEl =
      tab === 'images'
        ? $('#im-wiki')
        : tab === 'videos'
          ? $('#vd-lead') || $('#vd11')
          : tab === 'audio'
            ? $('#au-lead') || $('#au11')
            : tab === 'islam'
              ? document.getElementById('is-body') || $('#is11')
              : $('.cs-native');
    const width = refEl?.getBoundingClientRect().width || Math.min(1120, innerWidth - 32),
      vh = window.visualViewport?.height || innerHeight,
      mob = width < 590,
      wide = Math.max(width, Math.min(1740, document.documentElement.clientWidth - (mob ? 8 : 24))),
      baseH = Math.round(
        vh < 451
          ? clamp(vh * 0.175, 55, 78)
          : mob
            ? clamp(vh * 0.17, 83, 148)
            : clamp(vh * 0.19, 92, 168),
      ),
      baseW = mob ? Math.min(width * 0.46, baseH * 1.08, 170) : Math.min(width * 0.455, 475),
      reserve = clamp(vh * 0.075, 52, 75),
      tools = panel.querySelector('.cs-panelhead').offsetHeight + $('#cs-grip').offsetHeight + 15,
      maxH = Math.max(baseH, Math.floor(Math.min(1250, vh - tools - reserve - 6))),
      maxW = Math.max(baseW, wide * (mob ? 0.963 : 0.975)),
      top = scene.getBoundingClientRect().top + scrollY,
      dock = Math.max(0, top - hh - 2),
      start = Math.max(5, dock - 210),
      rise = Math.max(clamp((maxH - baseH) * 0.66, 150, 430), dock + hh - start + 9),
      hold = clamp(vh * 0.075, 36, 74),
      fall = clamp((maxH - baseH) * 0.64, 150, 425),
      end = start + rise + hold + fall;
    G = {
      width,
      wide,
      hh,
      vh,
      mob,
      baseH,
      baseW,
      maxH,
      maxW,
      dock,
      start,
      rise,
      hold,
      fall,
      end,
      auto: !reduce.matches && vh > 420 && maxH > baseH + 36,
    };
    if (pinned) {
      manual = !G.auto;
      heldY = G.auto ? start + rise + hold * 0.5 : dock + hh;
      drive(heldY);
      heldY = scrollY;
    } else paint(scrollY);
  }
  function measureSoon() {
    if (!measureJob)
      measureJob = requestAnimationFrame(() => {
        measureJob = 0;
        measure();
      });
  }
  function paint(y) {
    if (!G || !deckMode()) return;
    const g = G;
    if (!g.auto && manual && !pinned && Number.isFinite(manualAt) && Math.abs(y - manualAt) > 95) {
      manual = false;
      manualAt = NaN;
    }
    let pad = 0,
      f = manual ? 1 : 0;
    if (g.auto) {
      const t = y - g.start;
      f =
        t <= 0
          ? 0
          : t < g.rise
            ? smooth(t / g.rise)
            : t < g.rise + g.hold
              ? 1
              : 1 - smooth(clamp((t - g.rise - g.hold) / g.fall, 0, 1));
      pad = clamp(y - g.dock, 0, Math.max(0, g.end - g.dock));
    }
    const lift = smooth(clamp((f - 0.2) / 0.75, 0, 1));
    pad = Math.max(0, pad - g.hh * lift);
    fraction = f;
    head.style.transform = lift > 0 ? 'translateY(' + (-g.hh * lift).toFixed(2) + 'px)' : '';
    head.inert = lift > 0.98;
    scene.style.width = lerp(g.width, g.wide, f).toFixed(2) + 'px';
    scene.style.setProperty('--spent', pad.toFixed(2) + 'px');
    pinButton.hidden = !(pinned || f > 0.68);
    pinLabel();
    const w = lerp(g.baseW, g.maxW, f);
    stage.style.setProperty('--cw', w.toFixed(2) + 'px');
    stage.style.setProperty('--ch', lerp(g.baseH, g.maxH, f).toFixed(2) + 'px');
    stage.style.setProperty('--frame-w', (g.maxW - 2).toFixed(2) + 'px');
    stage.style.setProperty('--frame-s', ((w - 2) / (g.maxW - 2)).toFixed(6));
    arrange();
    const on = f >= 0.82;
    if (live !== on) {
      if (live && !on) engaged = false;
      live = on;
      arm();
    }
  }
  function haltMotion() {
    if (motion) {
      cancelAnimationFrame(motion);
      motion = 0;
    }
  }
  function drive(y) {
    paint(y);
    window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  }
  function moveTo(y, animate = true) {
    haltMotion();
    if (!G) return;
    if (!animate || reduce.matches) {
      drive(y);
      return;
    }
    const from = scrollY,
      at = performance.now(),
      len = clamp(175 + Math.abs(from - y) * 0.18, 210, 410);
    function step(now) {
      const k = clamp((now - at) / len, 0, 1);
      drive(lerp(from, y, smooth(k)));
      if (k < 1) motion = requestAnimationFrame(step);
      else motion = 0;
    }
    motion = requestAnimationFrame(step);
  }
  function zoom(i) {
    if (!G) return;
    if (pinned) {
      pick(i);
      return;
    }
    engaged = false;
    pick(i);
    if (G.auto) moveTo(G.start + G.rise + G.hold * 0.46);
    else {
      manual = true;
      manualAt = G.dock + G.hh;
      drive(manualAt);
      manualAt = scrollY;
    }
  }
  function release() {
    if (pinned) setPinned(false);
    if (!G) return;
    engaged = false;
    arm();
    if (G.auto) moveTo(G.end);
    else {
      manual = false;
      paint(scrollY);
      moveTo(G.dock);
    }
  }
  function goResults() {
    if (!deckMode() || !G) return;
    if (!G.auto) manual = false;
    const origin = scrollY,
      at = G.auto ? G.end : origin;
    paint(at);
    const y = $('#sr-web').getBoundingClientRect().top + origin - headH() - 3;
    paint(origin);
    moveTo(y);
  }
  function scrollWork() {
    if (pinned) {
      if (Math.abs(scrollY - heldY) > 1) window.scrollTo({ top: heldY, behavior: 'instant' });
      return;
    }
    if (scrollJob || !deckMode()) return;
    scrollJob = requestAnimationFrame(() => {
      scrollJob = 0;
      if (!motion) paint(scrollY);
    });
  }
  window.addEventListener('scroll', scrollWork, { passive: true });
  window.addEventListener('resize', measureSoon, { passive: true });
  window.visualViewport?.addEventListener('resize', measureSoon, { passive: true });
  reduce.addEventListener?.('change', measureSoon);
  if (window.ResizeObserver) {
    const ob = new ResizeObserver(measureSoon);
    ob.observe(head);
    ob.observe($('#sr-overview'));
    ob.observe($('.cs-native'));
  }
  function down(ev, grip) {
    if (
      !G ||
      !deckMode() ||
      !ev.isPrimary ||
      ev.button !== 0 ||
      ev.target.closest('.cs-nav,#cs-layout,a')
    )
      return;
    haltMotion();
    cancelAnimationFrame(slide);
    touch = {
      id: ev.pointerId,
      x: ev.clientX,
      y: ev.clientY,
      start: pos,
      sy: scrollY,
      grip,
      mouse: ev.pointerType === 'mouse',
      axis: '',
      moved: false,
      open: live,
      sign: 0,
      el: grip ? $('#cs-grip') : stage,
    };
    if (grip)
      try {
        touch.el.setPointerCapture(ev.pointerId);
      } catch {}
  }
  function move(ev) {
    const t = touch;
    if (!t || ev.pointerId !== t.id || !G || !deckMode()) return;
    const dx = ev.clientX - t.x,
      dy = ev.clientY - t.y;
    if (!t.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6) {
      t.axis = Math.abs(dx) > Math.abs(dy) * 1.12 ? 'x' : 'y';
      t.sign = dy < 0 ? -1 : 1;
      if (t.axis === 'x' || t.grip || t.mouse)
        try {
          t.el.setPointerCapture(ev.pointerId);
        } catch {}
    }
    if (t.axis === 'x') {
      t.moved = true;
      if (ev.cancelable) ev.preventDefault();
      const w = lerp(G.baseW, G.maxW, fraction);
      const shift =
        layout === 'stack'
          ? clamp(dx / clamp(G.width * 0.44, 98, 220), -1, 1)
          : dx / Math.max(65, Math.min(G.width * 0.84, spacing(w)));
      pos = wrap(t.start - rtl() * shift);
      arrange();
    } else if (!pinned && t.axis === 'y' && (t.grip || t.mouse)) {
      if (ev.cancelable) ev.preventDefault();
      t.moved = true;
      if (G.auto) {
        const d = t.grip && t.open ? dy * t.sign : -dy;
        drive(t.sy + d * (t.grip ? 1.45 : 1));
      } else if (Math.abs(dy) > 25) {
        manual = !t.open;
        paint(scrollY);
      }
    }
  }
  function up(ev, aborted = false) {
    const t = touch;
    if (!t || ev.pointerId !== t.id) return;
    touch = null;
    if (t.moved) suppress = performance.now() + 260;
    if (t.axis === 'x') {
      let nearest = Math.round(pos),
        dx = ev.clientX - t.x;
      if (!aborted && Math.abs(dx) > 28 && wrap(nearest) === wrap(Math.round(t.start)))
        nearest = Math.round(t.start) - Math.sign(dx) * rtl();
      pick(aborted ? Math.round(t.start) : nearest);
    }
    try {
      if (t.el.hasPointerCapture(ev.pointerId)) t.el.releasePointerCapture(ev.pointerId);
    } catch {}
  }
  stage.addEventListener('pointerdown', (ev) => down(ev, false));
  $('#cs-grip').addEventListener('pointerdown', (ev) => down(ev, true));
  window.addEventListener('pointermove', move, { passive: false });
  window.addEventListener('pointerup', (ev) => up(ev));
  window.addEventListener('pointercancel', (ev) => up(ev, true));
  stage.addEventListener('click', (ev) => {
    if (performance.now() < suppress || ev.target.closest('.cs-nav,a')) return;
    const c = ev.target.closest('.cw-card');
    if (!c) return;
    const i = Number(c.dataset.i);
    if (live && !pinned && i === deckOwner.idx) setPinned(true);
    else if (!live || i !== deckOwner.idx) zoom(i);
  });
  $('#cs-grip').onclick = () => {
    if (performance.now() >= suppress && deckOwner) {
      if (pinned) {
        setPinned(false);
        return;
      }
      if (live) release();
      else zoom(deckOwner.idx);
    }
  };
  stage.addEventListener('keydown', (ev) => {
    if (!deckOwner || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const k = ev.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      ev.preventDefault();
      pick(deckOwner.idx + (k === 'ArrowRight' ? rtl() : -rtl()));
      stage.focus({ preventScroll: true });
    } else if (k === 'Home' || k === 'End') {
      ev.preventDefault();
      pick(k === 'Home' ? 0 : N - 1);
    } else if (k === 'Enter' && ev.target === stage) {
      ev.preventDefault();
      zoom(deckOwner.idx);
    }
  });
  window.addEventListener(
    'wheel',
    () => {
      if (motion) haltMotion();
    },
    { passive: true, capture: true },
  );
  stage.addEventListener(
    'wheel',
    (ev) => {
      if (
        !deckOwner ||
        ev.ctrlKey ||
        ev.metaKey ||
        Math.abs(ev.deltaX) <= Math.abs(ev.deltaY) * 1.28 ||
        Math.abs(ev.deltaX) < 1
      )
        return;
      const now = performance.now();
      if (now - lastWheel > 150) wheelX = 0;
      lastWheel = now;
      wheelX += ev.deltaX * (ev.deltaMode === 1 ? 16 : 1);
      if (ev.cancelable) ev.preventDefault();
      if (Math.abs(wheelX) > 48 && now > wheelLock) {
        pick(deckOwner.idx + rtl() * Math.sign(wheelX));
        wheelX = 0;
        wheelLock = now + 320;
      }
    },
    { passive: false },
  );
  // Provider-supported frames and clearly scoped public data windows.
  // DuckDuckGo publishes an Instant Answer API; it is not its full web SERP.
  // Only provider-hosted/authorized frames are used. No relay of blocked pages.
  function answerWindow(c, e) {
    if (c.answerStarted || staticPreview) return;
    c.answerStarted = true;
    const ctl = new AbortController();
    c.loader = ctl;
    c.note.textContent = tx('loading');
    const u = new URL('https://api.duckduckgo.com/');
    u.search = new URLSearchParams({
      q: e.q,
      t: 'core-search',
      format: 'json',
      no_html: '1',
      skip_disambig: '1',
      no_redirect: '1',
    });
    const tm = setTimeout(() => ctl.abort(), 14000);
    const alive = () => deckOwner === e && c.el.isConnected;
    void (async () => {
      try {
        // The supplied transport carries just this public Instant Answer JSON API,
        // not protected SERP HTML, challenges or user-selected URLs. Parse as data only.
        const transport = new URL('https://web-gateway-42.val.run/proxy');
        transport.searchParams.set('url', u.href);
        const r = await fetch(transport, {
          redirect: 'error',
          mode: 'cors',
          headers: { Accept: 'application/json' },
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal: ctl.signal,
        });
        if (!r.ok) throw Error();
        const str = await r.text();
        if (!str.trim()) {
          if (alive()) c.note.textContent = tx('noInstant');
          return;
        }
        if (str.length > 2000000) throw Error();
        const d = JSON.parse(str);
        if (
          !d ||
          !['Answer', 'AbstractText', 'RelatedTopics', 'Definition'].some((k) =>
            Object.hasOwn(d, k),
          )
        )
          throw Error();
        if (!alive() || ctl.signal.aborted) return;
        const topics = (Array.isArray(d.RelatedTopics) ? d.RelatedTopics : [])
            .flatMap((v) => (Array.isArray(v.Topics) ? v.Topics : [v]))
            .filter((v) => typeof v.Text === 'string' && v.Text.trim())
            .slice(0, 16),
          abstract = [d.Answer, d.AbstractText, d.Definition]
            .filter((v) => typeof v === 'string' && v.trim())
            .filter((x, i, a) => a.indexOf(x) === i)
            .join('\n\n');
        if (!abstract && !topics.length) {
          c.note.textContent = tx('noInstant');
          return;
        }
        const f = document.createElement('iframe');
        f.title = 'DuckDuckGo · ' + tx('instant') + ' · ' + e.q;
        f.className = 'cw-frame';
        f.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
        f.referrerPolicy = 'no-referrer';
        f.srcdoc = `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank"><style>:root{color-scheme:light dark}*{box-sizing:border-box}body{margin:0;padding:clamp(14px,4vw,35px);font:16px/1.6 system-ui,sans-serif;color:#283139;background:#fff;overflow-wrap:anywhere}small{color:#9e421d;font-weight:650}h1{font-size:25px;line-height:1.25;margin:9px 0}p{white-space:pre-line;margin:11px 0}aside{font-size:12px;color:#626d73}details{border-top:1px solid #ddd;padding:10px 0}summary{cursor:pointer;font-size:15px}@media(prefers-color-scheme:dark){body{background:#1e2429;color:#e6ebea}small{color:#f2ab89}aside{color:#b2c0c4}}</style><body><small>DuckDuckGo · ${esc(tx('instant'))}</small><h1 dir="auto">${esc(d.Heading || e.q)}</h1>${abstract ? `<p dir="auto">${esc(abstract)}</p>` : ''}${d.AbstractSource ? `<aside>${CoreAI.publicLink(d.AbstractURL) ? `<a href="${esc(CoreAI.publicLink(d.AbstractURL))}" target="_blank" rel="noopener noreferrer">${esc(d.AbstractSource)}</a>` : esc(d.AbstractSource)}</aside>` : ''}${topics.map((v) => `<details><summary dir="auto">${esc(v.Text.split(' - ')[0].slice(0, 110))}</summary><p dir="auto">${esc(v.Text)}</p>${CoreAI.publicLink(v.FirstURL) ? `<a href="${esc(CoreAI.publicLink(v.FirstURL))}" target="_blank" rel="noopener noreferrer">${esc(X11('Open in browser'))} ↗</a>` : ''}</details>`).join('')}</body></html>`;
        c.frame = f;
        c.slate.hidden = true;
        c.body.prepend(f);
        arm();
      } catch {
        if (alive()) c.note.textContent = tx('frameFail');
      } finally {
        clearTimeout(tm);
      }
    })();
  }
  // This is a MediaWiki API view, not a reproduction of Wikipedia's web SERP.
  // Use the original packet. Fetch introductions only on entering the pinned pane.
  function wikipediaWindow(c, e) {
    if (c.answerStarted || staticPreview) return;
    c.answerStarted = true;
    const ctl = new AbortController();
    c.loader = ctl;
    c.note.textContent = tx('loading');
    const ok = () => deckOwner === e && c.el.isConnected && !ctl.signal.aborted;
    void (async () => {
      try {
        let records = e.packet.wiki || [];
        if (!records.length && e.packet.reqs?.has('wikipedia'))
          try {
            records = (await e.packet.reqs.get('wikipedia')).rows;
          } catch {}
        if (!ok()) return;
        if (!records.length) {
          c.note.textContent = tx(
            e.packet.general?.wikipedia === 'failed' ? 'frameFail' : 'noHits',
          );
          return;
        }
        const f = document.createElement('iframe');
        f.className = 'cw-frame';
        f.title = 'Wikipedia · ' + e.q;
        f.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox');
        f.referrerPolicy = 'no-referrer';
        const dark = document.body.dataset.mode === 'dark';
        const style = `*{box-sizing:border-box}body{color:${dark ? '#e0e7eb' : '#242b30'};background:${dark ? '#1e282e' : '#fff'};margin:0;padding:clamp(16px,5vw,42px);font:15px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}header{display:flex;align-items:baseline;gap:8px;border-bottom:1px solid #88959e}header b{font:30px Georgia,serif}header small{font-size:12px}h1{font-size:20px;font-weight:550}summary{cursor:pointer;color:${dark ? '#adccf4' : '#305e9c'};font:600 18px/1.6 Georgia,serif}details{border-bottom:1px solid #8996a233;padding:10px 0}p{white-space:pre-line;margin:5px 0}`;
        f.srcdoc = `<!doctype html><html lang="${lang}" dir="${head.dir}"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank"><style>${style}</style><header><b>Wikipedia</b><small>MediaWiki</small></header><h1 dir="auto">${esc(e.q)}</h1>${records.map((v) => `<details><summary dir="auto">${esc(v.title)}</summary><p dir="auto">${esc(v.snippet || tx('noDesc'))}</p><a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${esc(X11('Open in browser'))} ↗</a></details>`).join('')}</html>`;
        let begun = false;
        c.wikiExpand = () => {
          if (begun || !ok()) return;
          begun = true;
          void (async () => {
            const timer = setTimeout(() => ctl.abort(), 6500);
            try {
              const titles = records.slice(0, 8).map((v) => v.title),
                host = new URL(records[0].url).hostname;
              if (!/^(ar|en|fr|es|de|it|pt|ja|zh|tr)\.wikipedia\.org$/.test(host)) return;
              const u = new URL('https://' + host + '/w/api.php');
              u.search = new URLSearchParams({
                action: 'query',
                prop: 'extracts',
                exintro: '1',
                explaintext: '1',
                exchars: '1800',
                exlimit: '8',
                format: 'json',
                origin: '*',
                titles: titles.join('|'),
              });
              const d = await (
                  await fetch(u, {
                    signal: ctl.signal,
                    credentials: 'omit',
                    headers: { 'Api-User-Agent': 'CoreSearch/0.9 (interactive browser)' },
                  })
                ).json(),
                x = Object.fromEntries(
                  Object.values(d.query?.pages || {}).map((v) => [v.title, v.extract]),
                );
              if (ok())
                f.contentDocument?.querySelectorAll('details').forEach((el, i) => {
                  const text = x[records[i]?.title];
                  if (text) el.querySelector('p').textContent = text;
                });
            } catch {
            } finally {
              clearTimeout(timer);
            }
          })();
        };
        c.frame = f;
        c.slate.hidden = true;
        c.body.prepend(f);
        arm();
      } catch {
        if (ok()) c.note.textContent = tx('frameFail');
      }
    })();
  }

  const pinButton = $('#cx-pin');
  let pinned = false,
    heldY = 0;
  function pinLabel() {
    pinButton.dir = head.dir;
    pinButton.firstElementChild.nextElementSibling.textContent = tx(pinned ? 'unpin' : 'pin');
    pinButton.setAttribute('aria-pressed', String(pinned));
    pinButton.title = tx(pinned ? 'unpin' : 'pin');
  }
  function resetFocus() {
    pinned = false;
    engaged = false;
    document.documentElement.classList.remove('cx-pinlock');
    pinButton.hidden = true;
    head.inert = false;
    head.style.removeProperty('transform');
    scene.style.removeProperty('width');
    pinLabel();
  }
  function setPinned(on) {
    if (on) {
      if (!G || !deckOwner || !deckMode()) return;
      haltMotion();
      touch = null;
      pinned = true;
      engaged = true;
      manual = !G.auto;
      heldY = G.auto ? G.start + G.rise + G.hold * 0.5 : G.dock + G.hh;
      drive(heldY);
      heldY = scrollY;
      document.documentElement.classList.add('cx-pinlock');
      engaged = true;
      arm();
      pinButton.hidden = false;
    } else {
      if (!pinned) return;
      pinned = false;
      document.documentElement.classList.remove('cx-pinlock');
      if (manual) manualAt = scrollY;
      engaged = false;
      arm();
      if (G) paint(scrollY);
    }
    pinLabel();
  }
  pinButton.onclick = () => setPinned(!pinned);
  const stopOuter = (e) => {
    if (pinned && e.cancelable && !e.ctrlKey && !e.metaKey) e.preventDefault();
  };
  window.addEventListener('wheel', stopOuter, { passive: false });
  window.addEventListener('touchmove', stopOuter, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (
      pinned &&
      ['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(e.key) &&
      !e.target.closest('button,input,textarea,select') &&
      e.cancelable
    )
      e.preventDefault();
  });

  function collapsed(e) {
    const p = e.packet,
      skip = new Set([...(p.wiki || []).map((x) => x.url)]);
    if (!p.sections) return 8;
    const useful = [...p.sections.values()].some(
      (z) =>
        z.state === 'ok' &&
        z.id !== 'marketlinks' &&
        z.id !== 'wikipedia' &&
        !(z.id === p.primary && z.box?.type === 'gold10') &&
        z.rows.some(
          (r) =>
            !skip.has(r.url) &&
            (p.id === 'general'
              ? Hub.relevance(p.q, r) > 0
              : r.structured || Hub.relevance(p.q, r) > 0 || z.id.startsWith('phone')),
        ),
    );
    return useful ? 2 : 8;
  }
  const U9 = AtlasUI,
    L9 = Hub.L;
  let draw9 = 0,
    lastRowMark = '';
  function allTop(e) {
    const p = e.packet;
    if (!p.sections) return;
    const root = $('#at-top');
    root.dataset.intent = p.id;
    root.setAttribute(
      'aria-busy',
      String(p.busyClass || p.sections.get(p.primary)?.state === 'loading'),
    );
    U9.apply(root, U9.top(p));
    const shown = visibleRows(e)
      .slice(
        e.expanded ? (e.page - 1) * pageSize(visibleRows(e).length) : 0,
        e.expanded ? e.page * pageSize(visibleRows(e).length) : collapsed(e),
      )
      .map((r) => r.url);
    U9.apply($('#at-stream'), U9.stream(p, shown));
    const pref = Hub.getPref(),
      s = $('#at-region');
    s.innerHTML =
      U9.I('loc') +
      `<span>${esc(pref ? Hub.placeName(pref) + (pref.via === 'ip' ? L9(' · تقريبي من الشبكة', ' · network estimate') : pref.via === 'device' ? L9(' · منطقة الجهاز', ' · device region') : '') + (pref.country ? '' : ' · ' + pref.lat.toFixed(2) + '°, ' + pref.lon.toFixed(2) + '°') : L9('الموقع غير محدّد', 'Location not set'))}</span>`;
    $('#at-manual-lens').textContent = L9('مصادر متخصّصة', 'Specialist sources');
    $('#at-set-region').textContent = L9(
      pref ? 'تغيير الموقع' : 'تحديد موقعي',
      pref ? 'Change location' : 'Set my location',
    );
    $('#at-categories').innerHTML =
      U9.I('layers') + `<span>${esc(L9('التصنيفات', 'Categories'))}</span>`;
    $('#at-categories').title = L9('التصنيفات', 'Categories');
    const wait = Object.values(p.general).includes('loading');
    if (!visibleRows(e).length) {
      $('#cs-nohits').hidden = false;
      $('#cs-nohits').textContent = wait
        ? tx('loading')
        : Object.values(p.general).every((x) => x === 'failed')
          ? tx('failed')
          : tx(p.rows.length ? 'filtered' : 'noHits');
    }
    Region10.update();
    measureSoon();
  }
  function flash9() {
    const box = $('#at-top');
    box.classList.remove('at-flash');
    void box.offsetWidth;
    box.classList.add('at-flash');
  }
  Hub.on((p) => {
    if (current?.packet !== p || tab !== 'all' || draw9) return;
    draw9 = requestAnimationFrame(() => {
      draw9 = 0;
      if (!current || tab !== 'all') return;
      p = current.packet;
      if (!p.sections) return;
      const mark = [
        p.q,
        p.rows.length,
        p.general.web,
        p.general.wikipedia,
        p.id,
        collapsed(current),
        p.rows[0]?.url,
        p.rows[1]?.url,
      ].join('|');
      if (mark !== lastRowMark) {
        lastRowMark = mark;
        results(current);
      }
      allTop(current);
      Brief11.refresh(current);
    });
  });
  $('#at-categories').onclick = () => {
    if (current) nav(href(current.q, 'categories', current.page));
  };
  $('#at-moreweb').onclick = () => {
    if (!current) return;
    current.expanded = !current.expanded;
    if (!current.expanded && current.page !== 1) {
      nav(href(current.q, 'all', 1));
      return;
    }
    results(current);
    allTop(current);
  };
  $('#at-manual-lens').onclick = () => {
    if (!current?.packet?.sections) return;
    const e = current;
    AtlasDesk.cats(e.packet, (id) => {
      if (current !== e) return;
      Hub.useCategory(e.packet, id);
      e.y = 0;
      flash9();
      scrollTo({ top: 0, behavior: 'instant' });
    });
  };
  $('#at-set-region').onclick = () => AtlasDesk.place((pl) => Region10.manual(pl), { pref: true });
  addEventListener('core-region', () => {
    for (const e of storeResults.values()) {
      if (e === current && tab === 'all') {
        Hub.refreshRegion(e.packet);
        if (e.packet.sections) allTop(e);
      } else e.areaDirty = true;
    }
  });
  function cmd9(ev) {
    const b = ev.target.closest('[data-at]');
    if (!b || !current || tab !== 'all') return;
    const e = current,
      p = e.packet,
      k = b.dataset.key;
    switch (b.dataset.at) {
      case 'continue':
        nav(href(e.q, 'ai', e.page));
        break;
      case 'openwx':
        CoreWeather.bridge(p.sections.get(p.primary)?.box?.place);
        break;
      case 'retry':
      case 'source':
        Hub.fetchSection(p, k, b.dataset.at === 'retry').catch(() => {});
        break;
      case 'moreRows':
        p.folds[k] = (p.folds[k] || 8) + 12;
        allTop(e);
        break;
      case 'place':
        AtlasDesk.place((pl) => {
          if (!pl || current !== e) return;
          p.place = pl;
          Hub.activate(p, p.id, true);
        });
        break;
      case 'convert':
        AtlasDesk.convert(p, (fx) => {
          if (current !== e) return;
          p.fx = fx;
          Hub.activate(p, 'fx', true);
        });
        break;
    }
  }
  $('#at-top').onclick = $('#at-stream').onclick = cmd9;
  if (window.ResizeObserver) {
    const ob9 = new ResizeObserver(measureSoon);
    ob9.observe($('#at-top'));
  }

  function save() {
    if (current && tab === 'images' && !view.hidden) Image11.snapshot();
    if (current && tab === 'videos' && !view.hidden) Video11.snapshot();
    if (current && tab === 'audio' && !view.hidden) Audio11.snapshot();
    if (current && tab === 'islam' && !view.hidden) Islam11.snapshot();
    if (current && tab === 'categories' && !view.hidden) current.dirY = scrollY;
    if (current && (tab === 'all' || tab === 'visual') && !view.hidden) current.y = scrollY;
    closeMenu();
  }
  function restoreAI() {
    if (AI.parentElement === slotTalk) aiHome.after(AI);
    AI.setAttribute('role', 'main');
    slotTalk.hidden = true;
  }
  function leave() {
    detachImage11();
    Brief11.leave();
    Peeks11.leave();
    document.body.classList.remove('dir-on', 'vis-tab');
    $('#cs-vis-runway').hidden = true;
    $('#directory10').hidden = true;
    AtlasDesk.close();
    lastRowMark = '';
    resetFocus();
    resolving = '';
    attachQueue = null;
    clearFeedback();
    if ($('#cx-blocklist').open) $('#cx-blocklist').close();
    if ($('#p8-dialog').open) PageDesk.dismiss();
    cancel();
    hideNotice();
    routeKey++;
    if (current) CoreAI.stopQuick(current.chat);
    destroyDeck();
    restoreAI();
    current = null;
    tab = '';
    head.hidden = true;
    lastText = '';
    jumpRequested = false;
    closeHints();
    hideAccount();
    closeMenu();
    if (vEl.classList.contains('on')) closeVoice();
    document.body.classList.remove('sr-on', 'sr-context');
  }
  function scrollTalk(smoothly = true) {
    if (tab !== 'ai') return;
    const dest = slotTalk.getBoundingClientRect().top + scrollY - headH();
    window.scrollTo({
      top: Math.max(0, dest),
      behavior: smoothly && !reduce.matches ? 'smooth' : 'instant',
    });
  }
  function show(params) {
    const tick = ++routeKey,
      q = (params.get('q') || '').trim(),
      e = storeResults.get(q);
    if (!e) return;
    resetFocus();
    if ($('#p8-dialog').open) PageDesk.dismiss();
    cancel();
    hideNotice();
    const before = current,
      was = tab,
      next = sub10(params),
      n = visibleRows(e).length,
      pg =
        next !== 'all' && next !== 'ai'
          ? e.page
          : clamp(parseInt(params.get('p'), 10) || 1, 1, Math.max(1, Math.ceil(n / pageSize(n))));
    detachImage11();
    if (next !== 'all') {
      Brief11.leave();
      Peeks11.leave();
    }
    if (before !== e) {
      if (before) CoreAI.stopQuick(before.chat);
      destroyDeck();
      lastText = '';
    } else haltMotion();
    const changedPage = e.page !== pg;
    current = e;
    tab = next;
    e.page = pg;
    if (pg > 1) e.expanded = true;
    head.hidden = false;
    labels();
    qbox.value = q;
    tidyInput();
    closeHints();
    hideAccount();
    if (vEl.classList.contains('on')) closeVoice();
    $('#sr-page-title').textContent = tx('forQ') + ' ' + q;
    $('#sr-tab-ai').setAttribute('aria-current', next === 'ai' ? 'page' : 'false');
    $('#sr-tab-all').setAttribute('aria-current', next === 'all' ? 'page' : 'false');
    document.title = q + ' · ' + (next === 'ai' ? 'Core AI' : 'Core');
    headH();
    let safeBlockEl = $('#cs-safesearch-block');
    if (!safeBlockEl) {
      safeBlockEl = document.createElement('section');
      safeBlockEl.id = 'cs-safesearch-block';
      safeBlockEl.className = 'cs-safeblock';
      safeBlockEl.hidden = true;
      view.prepend(safeBlockEl);
    }
    if (q && CoreSafeSearch.isBlockedQuery(q)) {
      if (was === 'ai') CoreAI.stopQuick(e.chat);
      destroyDeck();
      sceneHome.after(scene);
      scene.hidden = true;
      AI.hidden = true;
      restoreAI();
      all.hidden = true;
      $('#sr-overview').hidden = true;
      $('#directory10').hidden = true;
      $('#cs-vis-runway').hidden = true;
      document.body.classList.remove('dir-on', 'vis-tab');
      const rtl = isRtlLang();
      safeBlockEl.dir = rtl ? 'rtl' : 'ltr';
      safeBlockEl.innerHTML = `<div class="cs-safeblock-card" role="status" aria-live="polite">
      <div class="cs-safeblock-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6.2v5.4c0 5 3.3 8.5 7.5 9.9 4.2-1.4 7.5-4.9 7.5-9.9V6.2L12 3Z"/><path d="M9.5 12.2 11.2 14l3.6-3.8"/></svg></div>
      <div class="cs-safeblock-body">
        <h2>${rtl ? 'تم تقييد هذا البحث بواسطة البحث الآمن' : 'This search has been restricted by SafeSearch'}</h2>
        <p>${rtl ? 'تم إخفاء النتائج ونوافذ البحث لأن ميزة «البحث الآمن» مضبوطة على وضع «فلترة» لمنع المحتوى الفاضح أو المخصّص للبالغين.' : 'Search results and search windows are hidden because SafeSearch is set to Filter explicit and adult content.'}</p>
        <div class="cs-safeblock-actions">
          <a class="cs-safeblock-btn primary" href="#/safesearch">${rtl ? 'إعدادات البحث الآمن' : 'SafeSearch settings'}</a>
          <a class="cs-safeblock-btn" href="#/">${rtl ? 'العودة إلى الرئيسية' : 'Back to Home'}</a>
        </div>
      </div>
    </div>`;
      safeBlockEl.hidden = false;
      head.querySelectorAll('.sr-tabs [data-st]').forEach((b) => {
        if (b.id !== 'sr-tab-all')
          b.setAttribute('aria-current', b.dataset.st === next ? 'page' : 'false');
      });
      return;
    }
    safeBlockEl.hidden = true;
    scene.hidden = false;
    const directory = $('#directory10'),
      isDirectory = !['all', 'ai', 'images', 'videos', 'audio', 'visual', 'islam'].includes(next);
    document.body.classList.toggle('dir-on', isDirectory);
    document.body.classList.toggle('vis-tab', next === 'visual');
    $('#cs-vis-runway').hidden = next !== 'visual';
    directory.hidden = !isDirectory;
    $('#at-categories').setAttribute('aria-current', next === 'categories' ? 'page' : 'false');
    head.querySelectorAll('.sr-tabs [data-st]').forEach((b) => {
      if (b.id !== 'sr-tab-all')
        b.setAttribute('aria-current', b.dataset.st === next ? 'page' : 'false');
    });
    $('#at-categories').innerHTML =
      U9.I('layers') + '<span>' + esc(L9('التصنيفات', 'Categories')) + '</span>';
    const dlink = (id) =>
      id === 'weather'
        ? '#/weather' +
          (Hub.namedCity(q) ? '?city=' + encodeURIComponent(Hub.namedCity(q).name) : '')
        : id === 'science'
          ? '#/research' + (q ? '?q=' + encodeURIComponent(q) : '')
          : id === 'all' && !q
            ? '#/'
            : id === 'ai' && !q
              ? '#/ai'
              : href(q, id, e.page);
    qbox.placeholder =
      next === 'images'
        ? X11('Search images…')
        : next === 'videos'
          ? X11('Search videos…')
          : next === 'audio'
            ? X11('Search audio…')
            : next === 'visual'
              ? lang === 'ar'
                ? 'ابحث بالصور أو اكتب وصفًا…'
                : 'Visual search or describe image…'
              : next === 'islam'
                ? lang === 'ar'
                  ? 'ابحث في القرآن والحديث والتفسير والفتاوى والأذكار…'
                  : 'Search Quran, Hadith, Tafsir, Fatwa & Adhkar…'
                : tx('ph');
    $('#sr-visual').title = $('#sr-visual').ariaLabel = X11('Visual search');
    const srSignLbl = $('#sr-sign span:last-child');
    if (srSignLbl && !$('#sr-sign').dataset.coreAvatarActive) {
      srSignLbl.textContent = X11('Sign in');
      srSignLbl.lang = lang;
      srSignLbl.dir = head.dir;
    }
    window.CoreAuth?.syncButtons?.();
    if (next === 'images') {
      if (was === 'ai') CoreAI.stopQuick(e.chat);
      destroyDeck();
      sceneHome.after(scene);
      AI.hidden = true;
      restoreAI();
      all.hidden = true;
      $('#sr-overview').hidden = true;
      const c = Image11.open(e, params);
      if (q) {
        $('#im-deck-slot').append(scene);
        orderEnginesForTab();
        makeDeck({ q, sc: c.sc, idx: c.doc.idx || 0, packet: e.packet });
        $('#cs-window-title').textContent = X11('Search windows') + ' · ' + X11('Images');
      }
      requestAnimationFrame(() => {
        if (routeKey === tick) {
          drive(c.doc.y || 0);
          measureSoon();
        }
      });
      return;
    }
    if (next === 'videos') {
      if (was === 'ai') CoreAI.stopQuick(e.chat);
      destroyDeck();
      sceneHome.after(scene);
      AI.hidden = true;
      restoreAI();
      all.hidden = true;
      $('#sr-overview').hidden = true;
      const c = Video11.open(e, params, (slot, st) => {
        if (!slot) return;
        slot.append(scene);
        orderEnginesForTab();
        makeDeck({ q: st.q || q, idx: st.doc.idx || 0, packet: e.packet });
        $('#cs-window-title').textContent = tx('windows') + ' · ' + tx('videos');
      });
      requestAnimationFrame(() => {
        if (routeKey === tick) {
          drive(c.doc.y || 0);
          measureSoon();
        }
      });
      return;
    }
    if (next === 'audio') {
      if (was === 'ai') CoreAI.stopQuick(e.chat);
      destroyDeck();
      sceneHome.after(scene);
      AI.hidden = true;
      restoreAI();
      all.hidden = true;
      $('#sr-overview').hidden = true;
      const c = Audio11.open(e, params, (slot, st) => {
        if (!slot) return;
        slot.append(scene);
        orderEnginesForTab();
        makeDeck({ q: st.q || q, idx: st.doc.idx || 0, packet: e.packet });
        $('#cs-window-title').textContent = tx('windows') + ' · ' + tx('audio');
      });
      requestAnimationFrame(() => {
        if (routeKey === tick) {
          drive(c.doc.y || 0);
          measureSoon();
        }
      });
      return;
    }
    if (next === 'islam') {
      if (was === 'ai') CoreAI.stopQuick(e.chat);
      destroyDeck();
      sceneHome.after(scene);
      AI.hidden = true;
      restoreAI();
      all.hidden = true;
      $('#sr-overview').hidden = true;
      const c = Islam11.open(e, params, (slot, st, dq, title) => {
        if (!slot) return;
        slot.append(scene);
        orderEnginesForTab();
        makeDeck({ q: dq || q, idx: st.doc.idx || 0, packet: e.packet });
        $('#cs-window-title').textContent =
          title || tx('windows') + ' · ' + L9('البحث الإسلامي', 'Islamic search');
      });
      requestAnimationFrame(() => {
        if (routeKey === tick) {
          window.scrollTo({ top: c.doc.y || 0, behavior: 'instant' });
          measureSoon();
        }
      });
      return;
    }
    sceneHome.after(scene);
    if (next === 'visual') {
      if (was === 'ai') CoreAI.stopQuick(e.chat);
      AI.hidden = true;
      restoreAI();
      all.hidden = false;
      $('#sr-overview').hidden = true;
      drawIndex(e);
      $('#im-brief').hidden = false;
      $('#im-brief').innerHTML =
        `<div class="ib-head"><span class="ib-mark">${Image11.I('camera')}</span><b dir="ltr">Core</b><i></i><small>${esc(tx('visual'))}</small></div><p dir="auto">${esc(lang === 'ar' ? 'اسحب للأسفل لتوسيع نافذة البحث البصري وتثبيتها. تدعم نافذة Bing Camera رفع الصور والتصوير مباشرة داخل الصفحة، بينما تفتح Google Lens وYandex وTinEye وSauceNAO وtrace.moe في تبويب خارجي مستقل.' : 'Scroll down to expand and pin the visual search window. Bing Camera supports direct in-page upload and camera capture; Google Lens, Yandex, TinEye, SauceNAO, and trace.moe open directly in a new tab.')}</p>`;
      $('#cs-window-title').textContent = tx('windows') + ' · ' + tx('visual');
      orderEnginesForTab();
      makeDeck({ q, idx: 0, packet: e.packet });
      document.title = (q ? q + ' · ' : '') + tx('visual') + ' · Core';
      requestAnimationFrame(() => {
        if (routeKey === tick) {
          drive(0);
          measureSoon();
        }
      });
      return;
    }
    $('#cs-window-title').textContent = tx('windows');
    if (isDirectory) {
      if (was === 'ai') CoreAI.stopQuick(e.chat);
      if (deckOwner) destroyDeck();
      AI.hidden = true;
      restoreAI();
      all.hidden = true;
      $('#sr-overview').hidden = true;
      directory.innerHTML =
        next === 'categories'
          ? Directory10.contents(dlink)
          : Directory10.dormant(
              next,
              dlink('categories'),
              dlink('all'),
              q && Hub.defs[dirLens[next]] ? href(q, 'all', 1) + '&lens=' + dirLens[next] : '',
            );
      document.title =
        (next === 'categories'
          ? L9('التصنيفات', 'Categories')
          : L9(...Directory10.by(next).slice(1, 3))) + ' · Core';
      requestAnimationFrame(() => {
        if (routeKey === tick)
          window.scrollTo({ top: next === 'categories' ? e.dirY || 0 : 0, behavior: 'instant' });
      });
      return;
    }
    const lens = params.get('lens');
    if (
      next === 'all' &&
      e.packet.sections &&
      lens &&
      Object.hasOwn(Hub.defs, lens) &&
      e.packet.id !== lens
    ) {
      Hub.useCategory(e.packet, lens);
      e.y = 0;
    }
    if (e.areaDirty && e.packet.sections) {
      e.areaDirty = false;
      Hub.refreshRegion(e.packet);
    }
    if (e.chat && !e.chat.quick && !CoreAI.isSaved(e.chat)) e.chat = null;
    $('#sr-overview').hidden = next !== 'ai';
    $('#at-categories').innerHTML =
      U9.I('layers') + '<span>' + esc(L9('التصنيفات', 'Categories')) + '</span>';
    if (next === 'ai') {
      if (!e.chat) {
        e.chat = CoreAI.quickSession(q, e.packet.picks, () => paintQuick(e));
        e.chat.seedWait = async (s) => {
          if (e.needsRows && q) {
            try {
              e.packet = await Hub.packet(q, s);
              e.needsRows = false;
            } catch {}
          }
          return Hub.seed(e.packet, s);
        };
      }
      paintQuick(e);
    }
    if (next === 'ai') {
      all.hidden = true;
      slotTalk.hidden = false;
      slotTalk.append(AI);
      AI.setAttribute('role', 'region');
      AI.hidden = false;
      void CoreAI.openQuick(e.chat, () => tick === routeKey).then((ok) => {
        if (ok && tick === routeKey && attachQueue?.q === q) {
          const a = attachQueue;
          attachQueue = null;
          CoreAI.attachPage(a.row, a.kind);
        }
      });
      const smooth = before === e && was === 'all';
      requestAnimationFrame(() => {
        if (routeKey === tick) scrollTalk(smooth);
      });
    } else {
      AI.hidden = true;
      restoreAI();
      all.hidden = false;
      attachQueue = null;
      drawIndex(e);
      results(e);
      void Brief11.start(e);
      Peeks11.start(e);
      allTop(e);
      if (before !== e || was !== 'all') flash9();
      if (deckOwner !== e) makeDeck(e);
      else measure();
      const jump = jumpRequested || (was === 'all' && before === e && changedPage);
      jumpRequested = false;
      if (jump) {
        goResults();
        announce(tx('page') + ' ' + num(e.page));
      } else {
        drive(e.y || 0);
        scrollWork();
      }
    }
    if (next === 'ai' && e.chat?.turns[0].status === 'received')
      void CoreAI.runQuick(e.chat, e.chat.turns[0]);
  }
  $('#sr-tab-ai').onclick = $('#cq-down').onclick = () => {
    if (!current) return;
    if (tab === 'ai') scrollTalk();
    else nav(current.q ? href(current.q, 'ai', current.page) : '#/ai');
  };
  $('#sr-tab-all').onclick = () => {
    if (!current) return;
    if (tab !== 'all') nav(current.q ? href(current.q, 'all', current.page) : '#/');
    else if (G) moveTo(0);
  };
  $('#cq-retry').onclick = () => {
    if (current) void CoreAI.runQuick(current.chat, current.chat.turns[0]);
  };
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !current || document.querySelector('dialog[open]')) return;
    hideAccount();
    closeHints();
    if (vEl.classList.contains('on')) {
      closeVoice();
      qbox.focus({ preventScroll: true });
      return;
    }
    if (pinned) setPinned(false);
    else if (tab === 'all' && live) release();
  });
  return {
    submit,
    gateRoute,
    save,
    show,
    leave,
    cancel,
    promoted,
    attachFromTool,
    hrefFor: (q) => href(q, 'all', 1),
    refreshOverview: (c) => {
      if (current?.chat === c) paintQuick(current);
    },
  };
})();

const PageDesk = (() => {
  const dlg = $('#p8-dialog'),
    field = $('#p8-url'),
    status = $('#p8-status'),
    output = $('#p8-output'),
    raw = $('#p8-reading'),
    run = $('#p8-run'),
    kinds = $('#p8-kinds');
  let state = null,
    ctl = null,
    seq = 0;
  const words8 = {
    ar: {
      title: 'أدوات الصفحة',
      summary: 'تلخيص',
      article: 'كتابة مقال',
      url: 'رابط الصفحة',
      go: 'اقرأ ولخّص',
      write: 'اقرأ واكتب مقالًا',
      source: 'الصفحة المحددة',
      reading: 'جارٍ قراءة نص الصفحة…',
      working: 'جارٍ كتابة الملخّص…',
      authoring: 'جارٍ كتابة المقال…',
      full: 'من نص الصفحة المقروء.',
      part: 'من مقاطع موزّعة على النص الكامل لطول الصفحة.',
      text: 'النص المقروء',
      words: 'كلمة',
      ask: 'اسأل عن الصفحة',
      deep: 'بحث عميق',
      close: 'إغلاق',
      bad: 'أدخل رابط صفحة عامة يبدأ بـ https:// أو http://.',
      fail: 'تعذّرت قراءة نص الصفحة. لم يُستخدم وصف النتيجة بدلًا منه.',
      model: 'تعذّرت كتابة الإجابة. النص المقروء ما زال متاحًا.',
      retry: 'إعادة المحاولة',
      selected: 'اختر أداة وأدخل رابط الصفحة.',
    },
    en: {
      title: 'Page tools',
      summary: 'Summarize',
      article: 'Write an article',
      url: 'Page URL',
      go: 'Read & summarize',
      write: 'Read & write',
      source: 'Selected page',
      reading: 'Reading the page text…',
      working: 'Writing the summary…',
      authoring: 'Writing the article…',
      full: 'Based on the extracted page text.',
      part: 'Based on passages sampled across the full text of this long page.',
      text: 'Extracted text',
      words: 'words',
      ask: 'Ask about this page',
      deep: 'Deep research',
      close: 'Close',
      bad: 'Enter a public http:// or https:// page URL.',
      fail: 'The page text could not be read. The result snippet was not substituted.',
      model: 'The answer could not be written. The extracted text is still available.',
      retry: 'Try again',
      selected: 'Choose a tool and enter the page URL.',
    },
  };
  const T8 = (k) => words8[lang]?.[k] || words8.en[k];
  function stop() {
    seq++;
    ctl?.abort();
    ctl = null;
  }
  function dismiss() {
    if (dlg.open) dlg.close();
    stop();
    state = null;
    $('#p8-text').textContent = '';
    output.replaceChildren();
  }
  function labels() {
    dlg.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#p8-title').textContent = T8('title');
    $('#p8-close').setAttribute('aria-label', T8('close'));
    $('#p8-url-label').textContent = T8('url');
    $('#p8-sourcelabel').textContent = T8('source');
    $('#p8-reading summary span').textContent = T8('text');
    $('#p8-ask').textContent = T8('ask');
    $('#p8-deep').textContent = T8('deep');
    for (const b of kinds.querySelectorAll('button')) {
      b.textContent = T8(b.dataset.kind8);
      b.setAttribute('aria-pressed', String(state.kind === b.dataset.kind8));
    }
    run.textContent = T8(state.kind === 'summary' ? 'go' : 'write');
  }
  function source(url, title) {
    const box = $('#p8-source');
    box.hidden = !url;
    if (url) {
      const a = $('#p8-sourceurl');
      a.href = url;
      a.textContent = title || url;
      $('#p8-domain').textContent = new URL(url).hostname;
    }
  }
  function readView(doc) {
    raw.hidden = !doc;
    if (doc) {
      $('#p8-text').textContent = doc.text;
      $('#p8-reading summary small').textContent =
        doc.words.toLocaleString(lang) + ' ' + T8('words');
    } else {
      $('#p8-text').textContent = '';
      raw.open = false;
    }
  }
  async function process() {
    if (!state) return;
    const url = CoreAI.publicLink(field.value.trim());
    if (!url) {
      status.textContent = T8('bad');
      field.focus();
      return;
    }
    const kind = state.kind,
      r = { url, title: state.row?.url === url ? state.row.title : new URL(url).hostname };
    dismiss();
    await CoreAI.beginPage(r, kind);
  }
  function open(kind = '', row = null, selected = null, languageSamples = []) {
    stop();
    const r = row || selected;
    state = {
      kind: kind === 'article' ? 'article' : 'summary',
      row: r,
      languageSamples,
      doc: null,
      cache: new Map(),
    };
    field.value = r?.url || '';
    labels();
    run.disabled = false;
    source(r?.url, r?.title);
    readView(null);
    output.replaceChildren();
    $('#p8-bottom').hidden = true;
    status.classList.remove('is-busy');
    status.textContent = r ? '' : T8('selected');
    if (!dlg.open) dlg.showModal();
    $('#p8-scroll').scrollTop = 0;
    if (row && kind) void process();
    else if (!field.value) field.focus();
    else run.focus();
  }
  kinds.onclick = (ev) => {
    const b = ev.target.closest('[data-kind8]');
    if (!b || !state) return;
    state.kind = b.dataset.kind8;
    labels();
  };
  $('#p8-urlform').onsubmit = (ev) => {
    ev.preventDefault();
    void process();
  };
  field.oninput = () => {
    if (!state) return;
    stop();
    state.doc = null;
    state.row = null;
    labels();
    run.disabled = false;
    source('');
    readView(null);
    output.replaceChildren();
    $('#p8-bottom').hidden = true;
    status.classList.remove('is-busy');
    status.textContent = '';
  };
  function ask(kind) {
    const d = state?.doc;
    if (!d) return;
    const r = { url: d.url, title: d.title };
    dismiss();
    CoreSearch.attachFromTool(r, kind);
  }
  $('#p8-ask').onclick = () => ask('ask');
  $('#p8-deep').onclick = () => ask('deep');
  $('#p8-close').onclick = dismiss;
  dlg.addEventListener('cancel', () => {
    stop();
  });
  dlg.addEventListener('close', () => {
    if (!dlg.open) {
      stop();
      state = null;
      $('#p8-text').textContent = '';
      output.replaceChildren();
    }
  });
  return { open, dismiss };
})();

$('#sr-visual').innerHTML = Image11.I('photo');
$('#sr-visual').onclick = () => Visual11.go($('#sr-q').value);
document.addEventListener(
  'click',
  (e) => {
    const a = e.target.closest('#dock a,#lgrid a');
    if (!a || $('#v-home').hidden || !$('#q').value.trim()) return;
    const h = a.getAttribute('href'),
      q = $('#q').value;
    if (h === Image11.href()) {
      e.preventDefault();
      Image11.search(q, '');
    } else if (h === Video11.href()) {
      e.preventDefault();
      Video11.search(q, '');
    } else if (h === Audio11.href()) {
      e.preventDefault();
      Audio11.search(q, '');
    }
  },
  true,
);

/* ===== CORE PROXY SOURCE REGISTRY (PHASE 1 — CORE 0.1.7) ===== */
/*
Public proxy lists are untrusted.
Do not send private user content, authentication data, payment data,
private URLs, or Core AI conversations through public proxies.
A browser-fetched proxy list is not proof that the proxy is safe,
anonymous, available, or usable by fetch.
*/
