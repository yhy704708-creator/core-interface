/* Core corporate pages: navigation, reveal, progress and release browser. */
(function () {
  'use strict';
  const roots = [...document.querySelectorAll('.cp')];
  if (!roots.length || window.__coreCorporateReady) return;
  window.__coreCorporateReady = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  roots.forEach((root) => {
    root.classList.add('cp-ready');
    root.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  });
  let corpLang = 'ar';
  try {
    corpLang = localStorage.getItem('core:corporate:lang') === 'en' ? 'en' : 'ar';
  } catch (e) {}
  roots.forEach((root) => {
    const nav = root.querySelector('.cp-nav');
    const menu = root.querySelector('[data-cp-menu]');
    const links = root.querySelector('[data-cp-links]');
    if (menu)
      menu.onclick = () => {
        const open = menu.getAttribute('aria-expanded') !== 'true';
        menu.setAttribute('aria-expanded', String(open));
        links?.classList.toggle('open', open);
      };
    root.querySelectorAll('a[href^="#cp-"]').forEach(
      (a) =>
        (a.onclick = (e) => {
          const target = document.getElementById(a.getAttribute('href').slice(1));
          if (!target) return;
          e.preventDefault();
          menu?.setAttribute('aria-expanded', 'false');
          links?.classList.remove('open');
          scrollTo({
            top: target.getBoundingClientRect().top + scrollY - 130,
            behavior: reduced ? 'auto' : 'smooth',
          });
        }),
    );
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('cp-in');
            reveal.unobserve(entry.target);
          }
        }),
      { rootMargin: '0px 0px -7% 0px', threshold: 0.05 },
    );
    root.querySelectorAll('.cp-reveal').forEach((el, i) => {
      el.style.transitionDelay = Math.min(i % 4, 3) * 45 + 'ms';
      reveal.observe(el);
    });
    const sectionLinks = [...root.querySelectorAll('[data-cp-section]')].filter((a) =>
      a.getAttribute('href')?.startsWith('#cp-'),
    );
    const sections = sectionLinks
      .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);
    const active = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          sectionLinks.forEach((a) =>
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id),
          );
        }),
      { rootMargin: '-25% 0px -60% 0px' },
    );
    sections.forEach((section) => active.observe(section));
  });
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      document.querySelectorAll('.cp').forEach((root) => {
        if (root.closest('[hidden]')) return;
        root.querySelector('.cp-nav')?.classList.toggle('scrolled', scrollY > 20);
        const bar = root.querySelector('[data-cp-progress]');
        if (bar)
          bar.style.width =
            Math.min(
              100,
              (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100,
            ) + '%';
      });
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* Professional bilingual presentation. Arabic source copy is preserved and
     restored verbatim; English is an equivalent editorial translation. */
  const EN = {
    apps: {
      '.ch-links a': ['Applications', 'Current products', 'Coming next', 'Search fields'],
      '.ch-drawer-links a b': ['Applications', 'Current products', 'Coming next', 'Search fields'],
      '.ch-page-name': 'Applications',
      '.ch-burger-text': 'Menu',
      '.ch-drawer-title': 'Menu',
      '.ch-cta': 'Contact us',
      '.ch-drawer-label': ['Browse Core', 'Privacy & contact', 'On this page'],
      '.ch-drawer-item b': [
        'Home',
        'About Core',
        'Apps',
        'Updates',
        'Developers',
        'Privacy',
        'Privacy choices',
        'Contact Core',
        'Terms of use',
        'Trademarks',
        'About our ads',
      ],
      '.ch-drawer-item small': [
        'Search, ask and read in one place',
        'What Core is and how it is built',
        'Every Core app in one place',
        'Release history and changes',
        'DevCore and developer tools',
        'How Core handles data',
        'Manage your data and privacy',
        'Support, general and business enquiries',
        'The rules that govern the use of Core',
        'Core visual identity and usage rules',
        'Our vision for advertising in Core',
      ],
      '.ch-drawer-home-text': 'Home',
      '.ch-drawer-account-text': 'Account',
      '.cp-eyebrow bdi': 'Core applications',
      '.cp-hero h1': 'Connected products,<br><em>each with a purpose.</em>',
      '.cp-lead':
        'Core applications are not an icon list or a copy of the app launcher. This editorial catalogue presents current products and future projects, explains what each one does, and links to real destinations when available.',
      '.cp-actions .cp-primary': 'Explore products ↓',
      '.cp-actions .cp-ghost': 'About Core ↗',
      '.cp-stats span': [
        '<b>05</b> products in the current catalogue',
        '<b>03</b> clear availability states',
        '<b>01</b> connected ecosystem',
      ],
      '.cp-statement h2':
        'We show what is available,<br>and what is still <span>being built.</span>',
      '.cp-statement-grid p': [
        'This page presents products in their real context, with direct links where available and honest statuses for anything not yet open.',
        'Search and discovery fields are capabilities inside Core Search, not twenty-eight separate applications.',
      ],
      '.cp-subnav a': [
        '<span>01</span> Current products',
        '<span>02</span> Coming next',
        '<span>03</span> Inside Core Search',
      ],
      '.cp-section-head h2': ['Products with<br>a real presence.', 'Products built<br>in stages.'],
      '.cp-section-head>p': [
        'Current Core products, each with a clear status and a genuine link when available. Their functions and maturity differ, but they share one identity and direction.',
        'These are planned projects or products in development. We do not provide open links or launch promises before they are genuinely available.',
        'Core Search covers many fields within one search experience. Some fields have a dedicated interface and others open as search sections, but they are not a collection of independent apps.',
      ],
      '.cp-status': ['Available now', 'In development'],
      '.cp-product-link': 'Open product ↗',
      '.cp-editor-note p':
        'Core Editor is an independent planned editing service within the ecosystem, not merely a page or a sub-tool inside DevCore.',
      '.cp-fields h2': 'Search fields,<br>not separate apps.',
      '.cp-fields .cp-btn': 'Explore fields in Core Search ↗',
      '.cp-closing h2': 'Every product adds<br>a new capability.',
      '.cp-closing>p:not(.cp-kicker)':
        'Start with the services available today and follow the ecosystem through the official updates page.',
      '.cp-closing .cp-light': 'Open Core Search ↗',
      '.cp-closing .cp-outline-light': 'Latest updates ←',
    },
    learn: {
      '.ch-links a': ['Overview', 'Search', 'Your tools', 'Where to go'],
      '.ch-drawer-links a b': ['Overview', 'Search', 'Your tools', 'Where to go'],
      '.ch-page-name': 'Learn more',
      '.ch-burger-text': 'Menu',
      '.ch-drawer-title': 'Menu',
      '.ch-cta': 'Contact us',
      '.ch-drawer-label': ['Browse Core', 'Privacy & contact', 'On this page'],
      '.ch-drawer-item b': [
        'Home',
        'About Core',
        'Apps',
        'Updates',
        'Developers',
        'Privacy',
        'Privacy choices',
        'Contact Core',
        'Terms of use',
        'Trademarks',
        'About our ads',
      ],
      '.ch-drawer-item small': [
        'Search, ask and read in one place',
        'What Core is and how it is built',
        'Every Core app in one place',
        'Release history and changes',
        'DevCore and developer tools',
        'How Core handles data',
        'Manage your data and privacy',
        'Support, general and business enquiries',
        'The rules that govern the use of Core',
        'Core visual identity and usage rules',
        'Our vision for advertising in Core',
      ],
      '.ch-drawer-home-text': 'Home',
      '.ch-drawer-account-text': 'Account',
      '.cp-eyebrow bdi': 'Learn more',
      '.cp-learn-title h1': 'How does<br><em>Core work?</em>',
      '.cp-learn-title>p':
        'A short guide to unified search, Core AI, SafeSearch and Favorites, with direct links to the rest of Core.',
      '.cp-learn-meta span': [
        'One search box',
        '28 search and discovery fields',
        '03 SafeSearch modes',
      ],
      '.cp-kicker': ['01 · Search', '02 · Your tools', '03 · Pages', 'Start here'],
      '.cp-section-head h2': [
        'Three steps,<br>from question to result.',
        'Your tools<br>in Core.',
        'Where to go<br>next.',
      ],
      '.cp-section-head>p': [
        'The Core experience starts with a single search box on the home page, then moves between views without leaving the page.',
        'These tools work directly with search. Open any of them to try it or adjust it to your needs.',
        'The other Core pages explain the ecosystem in more detail: what Core is, what it offers, what changed, and how it handles your data.',
      ],
      '.cp-learn-steps h3': ['Write your question', 'Choose a view', 'Keep what matters'],
      '.cp-learn-steps p': [
        'One search box on the home page. Type a keyword or a full question and start from wherever you are.',
        'Move between web, images, video, audio and Islamic search, or open the categories directory to reach the field you need.',
        'Add results to Favorites, and review or delete your search history whenever you like.',
      ],
      '.cp-learn-tools h3': [
        'Core AI',
        'SafeSearch',
        'Favorites',
        'Search history',
        'Reader',
        'Islamic Search',
      ],
      '.cp-learn-tools p': [
        'A search assistant that reads web pages and provides summaries and analysis, with deep research, comparison and fact checking.',
        'Three modes: filter or blur explicit content, or turn it off. The default mode is filter.',
        'Save the results and items that matter to you and come back to them at any time.',
        'Review your previous searches, and pause or delete the history whenever you like.',
        'Read any page in a calm, distraction-free view, with a local summary and a word-by-word breakdown.',
        'A dedicated search for the Qur’an, Hadith, Tafsir, fatwas, adhkar and the Islamic library, with the source shown for every text.',
      ],
      '.cp-learn-open': 'Open',
      '.cp-learn-note': 'Opens from search results',
      '.cp-learn-links b': [
        'About Core',
        'Apps',
        'Updates',
        'Developers',
        'Privacy',
        'Contact Core',
      ],
      '.cp-learn-links span': [
        'What Core is and how it is built',
        'Current products and upcoming projects',
        'Release history and changes',
        'DevCore and developer tools',
        'How Core handles data, and your privacy choices',
        'Support, general and business enquiries',
      ],
      '.cp-closing h2': 'Everything starts<br>with the search box.',
      '.cp-closing>p:not(.cp-kicker)':
        'Open the home page and start searching, then explore the apps and follow what changes in the updates.',
      '.cp-closing .cp-light': 'Open the home page ↗',
      '.cp-closing .cp-outline-light': 'Latest updates →',
    },
    updates: {
      '.ch-links a': ['Updates', 'Latest release', 'Release history', 'Version policy'],
      '.ch-drawer-links a b': ['Updates', 'Latest release', 'Release history', 'Version policy'],
      '.ch-page-name': 'Updates',
      '.ch-burger-text': 'Menu',
      '.ch-drawer-title': 'Menu',
      '.ch-cta': 'Contact us',
      '.ch-drawer-label': ['Browse Core', 'Privacy & contact', 'On this page'],
      '.ch-drawer-item b': [
        'Home',
        'About Core',
        'Apps',
        'Updates',
        'Developers',
        'Privacy',
        'Privacy choices',
        'Contact Core',
        'Terms of use',
        'Trademarks',
        'About our ads',
      ],
      '.ch-drawer-item small': [
        'Search, ask and read in one place',
        'What Core is and how it is built',
        'Every Core app in one place',
        'Release history and changes',
        'DevCore and developer tools',
        'How Core handles data',
        'Manage your data and privacy',
        'Support, general and business enquiries',
        'The rules that govern the use of Core',
        'Core visual identity and usage rules',
        'Our vision for advertising in Core',
      ],
      '.ch-drawer-home-text': 'Home',
      '.ch-drawer-account-text': 'Account',
      '.cp-eyebrow bdi': 'Updates',
      '.cp-updates-title h1': 'What changed<br>in <em>Core?</em>',
      '.cp-updates-title>p':
        'Official release notes, not general news or a log of every minor edit. Only documented releases appear here, with what they added, improved, changed, or fixed.',
      '.cp-release-meta span': [
        'Documented release history',
        'Reverse chronological',
        'Structured portable data',
      ],
      '.cp-subnav a': [
        '<span>01</span> Latest release',
        '<span>02</span> All releases',
        '<span>03</span> Release policy',
      ],
      '.cp-section-head h2': ['The latest<br>documented release.', 'Releases in<br>reverse order.'],
      '.cp-section-head>p': [
        'The newest genuine release data in the local update source appears here. We never add undocumented version numbers or dates.',
        'Filter the history by product. When no genuine matching releases exist, a clear empty state appears instead of invented records.',
      ],
      '.cp-policy-grid h2': 'How do we<br>read the numbers?',
      '.cp-policy-grid>div>p:last-child':
        'Major, Minor, and Patch labels explain the scale of a change. They do not mean a new public version is published for every small internal edit.',
      '.cp-policy-cards p': [
        'Major: substantial changes or new products and capabilities that affect the ecosystem.',
        'Minor: meaningful additions and improvements without a fundamental product change.',
        'Patch: fixes and limited adjustments recorded only with a genuine documented release.',
      ],
      '.cp-closing h2': 'Real updates,<br>not invented promises.',
      '.cp-closing>p:not(.cp-kicker)':
        'This log renders the data that genuinely exists in the local source and can move to a database later without changing the presentation.',
      '.cp-closing .cp-light': 'Application catalogue ↗',
      '.cp-closing .cp-outline-light': 'Developers ←',
      '#cpReleaseFilters button': ['All', 'Core', 'Core Search', 'DevCore', 'Core Editor'],
    },
    developers: {
      '.ch-links a': ['Developers', 'DevCore', 'Vision', 'Tools', 'Roadmap'],
      '.ch-drawer-links a b': ['Developers', 'DevCore', 'Vision', 'Tools', 'Roadmap'],
      '.ch-page-name': 'Developers',
      '.ch-burger-text': 'Menu',
      '.ch-drawer-title': 'Menu',
      '.ch-cta': 'Contact us',
      '.ch-drawer-label': ['Browse Core', 'Privacy & contact', 'On this page'],
      '.ch-drawer-item b': [
        'Home',
        'About Core',
        'Apps',
        'Updates',
        'Developers',
        'Privacy',
        'Privacy choices',
        'Contact Core',
        'Terms of use',
        'Trademarks',
        'About our ads',
      ],
      '.ch-drawer-item small': [
        'Search, ask and read in one place',
        'What Core is and how it is built',
        'Every Core app in one place',
        'Release history and changes',
        'DevCore and developer tools',
        'How Core handles data',
        'Manage your data and privacy',
        'Support, general and business enquiries',
        'The rules that govern the use of Core',
        'Core visual identity and usage rules',
        'Our vision for advertising in Core',
      ],
      '.ch-drawer-home-text': 'Home',
      '.ch-drawer-account-text': 'Account',
      '.cp-eyebrow bdi': 'Build with Core',
      '.cp-dev-hero h1': 'Build with Core,<br><em>and grow steadily.</em>',
      '.cp-dev-hero .cp-lead':
        'An informational space for developers and project owners explaining Core’s direction for integrations and tools. This page is not DevCore and does not claim APIs or capabilities that are not available.',
      '.cp-dev-hero .cp-primary': 'Visit DevCore ↗',
      '.cp-dev-hero .cp-ghost': 'Read the vision ↓',
      '.cp-devcore-copy h2': 'A dedicated home<br>for the developer portal.',
      '.cp-devcore-copy>p': [
        'DevCore is a platform for developers and project owners. Core is developing it to provide an environment for building products and connecting them to ecosystem services.',
        'Visit the portal directly on its official domain. This page remains an informational reference within the Core website and distinguishes what is available from what is still planned.',
      ],
      '.cp-devcore-copy .cp-btn': 'Open dev.core.kz.ci ↗',
      '.cp-section-head h2': [
        'Clear integration,<br>without false claims.',
        'What you can<br>rely on today.',
        'A gradual path,<br>not promotional leaps.',
      ],
      '.cp-section-head>p': [
        'Core aims to make its products and developer services work together, but the scope of interfaces and tools will be announced only when genuinely available.',
        'We distinguish tools that exist and can be opened from development tools that remain on the roadmap.',
        'The stages show the direction of work without unconfirmed launch dates.',
      ],
      '.cp-honesty-grid h3': [
        'Real products and links',
        'A developer environment',
        'Broader integration',
      ],
      '.cp-honesty-grid p': [
        'The website, Core Search, Islamic Search, and DevCore have links you can visit and verify.',
        'Work continues on DevCore. This informational page does not mean that all platform capabilities are complete.',
        'The service-integration vision is evolving gradually, without publishing non-existent APIs or documentation.',
      ],
      '.cp-editor h2': 'An independent<br>editing service.',
      '.cp-editor-grid>div:last-child>p': [
        'Core Editor is a planned editing service within the Core ecosystem. It has its own identity and future path; it is not presented here as an existing tool or a page inside DevCore.',
        'Details and links will be added when the product becomes available, while keeping its status clear in the application catalogue.',
      ],
      '.cp-editor-grid a': 'View Core Editor in the application catalogue ↗',
      '.cp-ai-grid h2': 'Future assistance<br>for developers.',
      '.cp-ai-grid p':
        'Core is exploring AI tools that help developers learn, build, and understand services. These are future possibilities, not a commitment to a specific coding assistant.',
      '.cp-checklist li': [
        'Support for understanding Core integrations when available.',
        'Educational assistance aligned with genuinely documented tools.',
        'Clear sources and limits instead of claiming capabilities that do not exist.',
      ],
      '.cp-roadmap h3': [
        'DevCore as a starting point',
        'Documentation when tools exist',
        'Core Editor and supporting services',
        'Considered intelligent assistance',
      ],
      '.cp-roadmap p': [
        'Provide a clear place for developers and an informational interface for the official portal.',
        'Publish technical descriptions and links when real usable capabilities exist.',
        'Develop independent tools for creative and programming work within the ecosystem.',
        'Add assistive capabilities after evaluating usefulness, limits, and reliability.',
      ],
      '.cp-roadmap small': ['In development', 'Planned', 'Planned', 'Planned'],
      '.cp-closing h2': 'Start your journey<br>with Core.',
      '.cp-closing>p:not(.cp-kicker)':
        'Visit DevCore to see the portal, or explore the products and services available now within the ecosystem.',
      '.cp-closing .cp-light': 'Visit DevCore ↗',
      '.cp-closing .cp-outline-light': 'Explore applications ←',
    },
  };
  const originalNodes = new WeakMap();
  roots.forEach((root) => {
    const page =
      root.id === 'cpApps'
        ? 'apps'
        : root.id === 'cpLearn'
          ? 'learn'
          : root.id === 'cpUpdates'
            ? 'updates'
            : root.id === 'cpPrivacy'
              ? 'privacy'
              : root.id === 'cpChoices'
                ? 'choices'
                : root.id === 'cpContact'
                  ? 'contact'
                  : 'developers';
    const dict = EN[page] || {};
    const saved = [];
    Object.keys(dict).forEach((selector) =>
      root.querySelectorAll(selector).forEach((el) => saved.push([el, el.innerHTML])),
    );
    root
      .querySelectorAll('.cp-status,.cp-product-link,[data-cp-lang]')
      .forEach((el) => saved.push([el, el.innerHTML]));
    originalNodes.set(root, saved);
  });
  function applyCorpLang(code) {
    corpLang = code;
    try {
      localStorage.setItem('core:corporate:lang', code);
    } catch (e) {}
    roots.forEach((root) => {
      const page =
        root.id === 'cpApps'
          ? 'apps'
          : root.id === 'cpLearn'
            ? 'learn'
            : root.id === 'cpUpdates'
              ? 'updates'
              : root.id === 'cpPrivacy'
                ? 'privacy'
                : root.id === 'cpChoices'
                  ? 'choices'
                  : root.id === 'cpContact'
                    ? 'contact'
                    : 'developers';
      if (page === 'privacy' || page === 'choices' || page === 'contact') return;
      root.dir = code === 'ar' ? 'rtl' : 'ltr';
      root.lang = code;
      root.style.textAlign = code === 'ar' ? 'right' : 'left';
      if (code === 'ar') {
        const saved = originalNodes.get(root) || [];
        saved.forEach(([el, htmlValue]) => {
          if (el.isConnected) el.innerHTML = htmlValue;
        });
      } else {
        const dict = EN[page] || {};
        Object.entries(dict).forEach(([selector, values]) => {
          const els = [...root.querySelectorAll(selector)];
          els.forEach((el, i) => {
            const value = Array.isArray(values) ? values[Math.min(i, values.length - 1)] : values;
            if (value != null) el.innerHTML = value;
          });
        });
        root.querySelectorAll('.cp-nav-cta').forEach((a) => {
          if (!a.href.startsWith('#')) a.setAttribute('target', '_blank');
        });
      }
      root.querySelectorAll('.cp-status').forEach((el) => {
        if (code === 'en')
          el.textContent = el.classList.contains('available') ? 'Available now' : 'In development';
        else el.textContent = el.classList.contains('available') ? 'متاح الآن' : 'قيد التطوير';
      });
      root.querySelectorAll('.cp-product-link').forEach((el) => {
        if (code === 'en')
          el.innerHTML =
            el.href.includes('dev.core') ||
            el.href.includes('account.core') ||
            (el.href.includes('core.kz.ci') && !el.getAttribute('data-route'))
              ? 'Visit product ↗'
              : 'Open product ↗';
      });
      root.querySelectorAll('[data-cp-lang]').forEach((b) => {
        b.textContent = code === 'ar' ? 'EN' : 'ع';
        b.setAttribute('aria-label', code === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
      });
    });
    document.dispatchEvent(new CustomEvent('core-corp-lang', { detail: { lang: code } }));
    bindCorpInteractions();
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-cp-lang]');
    if (!button) return;
    applyCorpLang(corpLang === 'ar' ? 'en' : 'ar');
  });
  function bindCorpInteractions() {
    roots.forEach((root) => {
      const menu = root.querySelector('[data-cp-menu]');
      const links = root.querySelector('[data-cp-links]');
      if (menu)
        menu.onclick = () => {
          const open = menu.getAttribute('aria-expanded') !== 'true';
          menu.setAttribute('aria-expanded', String(open));
          links?.classList.toggle('open', open);
        };
      root.querySelectorAll('a[href^="#cp-"]').forEach(
        (a) =>
          (a.onclick = (e) => {
            const target = document.getElementById(a.getAttribute('href').slice(1));
            if (!target) return;
            e.preventDefault();
            menu?.setAttribute('aria-expanded', 'false');
            links?.classList.remove('open');
            scrollTo({
              top: target.getBoundingClientRect().top + scrollY - 130,
              behavior: reduced ? 'auto' : 'smooth',
            });
          }),
      );
    });
  }
  bindCorpInteractions();
  if (corpLang === 'en') applyCorpLang('en');
  else
    roots.forEach((root) =>
      root.querySelectorAll('[data-cp-lang]').forEach((b) => (b.textContent = 'EN')),
    );

  /* Releases are read from an embedded JSON script, keeping a clean migration
     path to a database.  The current source contains only genuine records. */
  const dataEl = document.getElementById('core-updates-data');
  const featured = document.getElementById('cpFeaturedRelease');
  const listEl = document.getElementById('cpReleaseList');
  if (dataEl && featured && listEl) {
    let data;
    try {
      data = JSON.parse(dataEl.textContent);
    } catch (e) {
      data = { releases: [] };
    }
    const releases = Array.isArray(data.releases) ? data.releases : [];
    const text = (obj) =>
      obj ? (corpLang === 'en' ? obj.en || obj.ar || '' : obj.ar || obj.en || '') : '';
    const kindNamesFor = () =>
      corpLang === 'en'
        ? { added: 'Added', improved: 'Improved', changed: 'Changed', fixed: 'Fixed' }
        : { added: 'إضافات', improved: 'تحسينات', changed: 'تعديلات', fixed: 'إصلاحات' };
    let kindNames = kindNamesFor();
    const productNamesFor = () =>
      corpLang === 'en'
        ? { core: 'Core', search: 'Core Search', devcore: 'DevCore', editor: 'Core Editor' }
        : { core: 'Core', search: 'Core Search', devcore: 'DevCore', editor: 'Core Editor' };
    let productNames = productNamesFor();
    const groups = (release) =>
      Object.keys(kindNames)
        .map((kind) => {
          const items = release.changes?.[kind] || [];
          if (!items.length) return '';
          return `<section class="cp-change-group" data-kind="${kind}"><h4><i></i>${kindNames[kind]}</h4><ul>${items.map((item) => `<li>${text(item)}</li>`).join('')}</ul></section>`;
        })
        .join('');
    if (!releases.length) {
      featured.innerHTML =
        '<div class="cp-empty"><span>∅</span><h3>لا توجد تحديثات منشورة بعد</h3><p>سيظهر هنا سجل الإصدارات والتحديثات الرسمية عند توفرها.</p></div>';
      listEl.innerHTML = '';
    } else {
      const latest = releases[0];
      const latestLabel = corpLang === 'en' ? 'LATEST RELEASE' : 'أحدث إصدار';
      const latestBadge = corpLang === 'en' ? 'Latest documented release' : 'أحدث إصدار موثّق';
      featured.innerHTML = `<article class="cp-featured cp-reveal cp-in">
        <div class="cp-featured-side"><span>${latestLabel}</span><h3>${text(latest.title)}</h3><span dir="ltr">v${latest.latestPatch || latest.version}</span><time datetime="${latest.date}" dir="ltr">${latest.date}</time><span class="cp-latest-badge">${latestBadge}</span></div>
        <div class="cp-featured-main"><p>${text(latest.summary)}</p><div class="cp-change-grid">${groups(latest)}</div></div>
      </article>`;
    }
    const render = (filter) => {
      kindNames = kindNamesFor();
      productNames = productNamesFor();
      const matching = releases.filter((r) => filter === 'all' || r.product === filter);
      const empty = document.getElementById('cpReleaseEmpty');
      if (document.getElementById('v-updates')?.hidden) return;
      if (empty)
        empty.innerHTML =
          corpLang === 'en'
            ? '<span>∅</span><h3>No published updates yet</h3><p>Official release notes will appear here when available.</p>'
            : '<span>∅</span><h3>لا توجد تحديثات منشورة بعد</h3><p>سيظهر هنا سجل الإصدارات والتحديثات الرسمية عند توفرها.</p>';
      if (empty) empty.hidden = matching.length > 0;
      listEl.innerHTML = matching
        .map(
          (
            release,
            index,
          ) => `<details class="cp-release-item" ${index === 0 && filter === 'all' ? 'open' : ''}>
        <summary><time datetime="${release.date}" dir="ltr">${release.date}</time><h3>${text(release.title)} <small>${productNames[release.product] || 'Core'} · v${release.latestPatch || release.version}</small></h3><span>+</span></summary>
        <div class="cp-release-detail"><p>${text(release.summary)}</p><div class="cp-change-grid">${groups(release)}</div></div>
      </details>`,
        )
        .join('');
    };
    render('all');
    const rerenderReleases = () => {
      if (document.getElementById('v-updates')?.hidden) return;
      const activeFilter =
        document.querySelector('#cpReleaseFilters button.active')?.dataset.filter || 'all';
      render(activeFilter);
      if (releases.length) {
        const latest = releases[0];
        const latestLabel = corpLang === 'en' ? 'LATEST RELEASE' : 'أحدث إصدار';
        const latestBadge = corpLang === 'en' ? 'Latest documented release' : 'أحدث إصدار موثّق';
        featured.innerHTML = `<article class="cp-featured cp-reveal cp-in"><div class="cp-featured-side"><span>${latestLabel}</span><h3>${text(latest.title)}</h3><span dir="ltr">v${latest.latestPatch || latest.version}</span><time datetime="${latest.date}" dir="ltr">${latest.date}</time><span class="cp-latest-badge">${latestBadge}</span></div><div class="cp-featured-main"><p>${text(latest.summary)}</p><div class="cp-change-grid">${groups(latest)}</div></div></article>`;
      }
    };
    document.addEventListener('core-corp-lang', rerenderReleases);
    window.addEventListener('core-route-change', () => {
      if (!document.getElementById('v-updates')?.hidden) rerenderReleases();
    });
    const filterBar = document.getElementById('cpReleaseFilters');
    if (filterBar)
      filterBar.onclick = (e) => {
        const button = e.target.closest('button[data-filter]');
        if (!button) return;
        document.querySelectorAll('#cpReleaseFilters button').forEach((b) => {
          const on = b === button;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        render(button.dataset.filter);
      };
  }
})();
