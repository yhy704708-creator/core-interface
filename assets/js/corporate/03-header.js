/* Core corporate header v3: side menu (drawer), in-page navigation, scroll spy, reading progress. */
(function () {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 981px)');
  const navs = [...document.querySelectorAll('[data-ch-nav]')];
  if (!navs.length) return;
  const html = document.documentElement;
  const shown = (el) => !!(el && !el.closest('[hidden]'));
  const all = () => navs.find((n) => n.drawer && n.drawer.classList.contains('is-open'));
  const focusables = (root) =>
    [
      ...root.querySelectorAll(
        'a[href],button:not([disabled]),summary,input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => el.offsetParent !== null);
  const offsetOf = (nav) => (nav.offsetHeight || 78) + 16;

  /* Touch: drag the side menu toward the screen edge to close it. */
  function bindSwipe(nav) {
    const panel = nav.drawer && nav.drawer.querySelector('.ch-drawer-panel');
    if (!panel) return;
    let touch = null;
    panel.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || !nav.drawer.classList.contains('is-open')) return;
      touch = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, axis: '', t: Date.now() };
    });
    panel.addEventListener('pointermove', (e) => {
      if (!touch || e.pointerId !== touch.id) return;
      const dx = e.clientX - touch.x,
        dy = e.clientY - touch.y;
      if (!touch.axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        touch.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      }
      if (touch.axis !== 'x') return;
      const side = parseFloat(getComputedStyle(nav.root).getPropertyValue('--ch-side')) || 1;
      const d = dx * side; /* positive = toward the closing edge */
      touch.dx = d;
      if (d > 0) {
        panel.style.transition = 'none';
        panel.style.transform = 'translateX(' + d + 'px)';
      }
    });
    const end = (e) => {
      if (!touch || e.pointerId !== touch.id) return;
      const d = touch.dx,
        quick = Date.now() - touch.t < 260;
      touch = null;
      panel.style.transition = '';
      panel.style.transform = '';
      if (d > 90 || (quick && d > 40)) closeDrawer(nav, true);
    };
    panel.addEventListener('pointerup', end);
    panel.addEventListener('pointercancel', end);
  }

  navs.forEach((nav) => {
    const root = nav.closest('.ca,.cp');
    if (!root) return;
    const drawer = root.querySelector('[data-ch-drawer]');
    const openBtn = nav.querySelector('[data-ch-open]');
    const targets = [...root.querySelectorAll('[data-ch-spy]')];
    const links = [...root.querySelectorAll('.ch-links a, .ch-drawer-links a, .pv-toc a')];
    links.forEach((a) => {
      const id = (a.getAttribute('href') || '').slice(1);
      a._target = id && id !== 'top' ? document.getElementById(id) : targets[0] || null;
      a._covers = (a.dataset.chCovers || '')
        .split(/\s+/)
        .map((i) => document.getElementById(i))
        .filter(Boolean);
    });
    const groups = [...root.querySelectorAll('.pv-toc-ch')];
    groups.forEach((g) => {
      g._chapter = document.getElementById(g.dataset.chapter || '');
    });
    Object.assign(nav, {
      root,
      drawer,
      openBtn,
      targets,
      links,
      groups: groups.filter((g) => g._chapter),
      now: nav.querySelector('[data-ch-now]'),
      pageName: () => ((nav.querySelector('.ch-page-name') || {}).textContent || '').trim(),
      progress: nav.querySelector('[data-ch-progress]'),
      active: undefined,
    });
    if (openBtn && drawer) openBtn.setAttribute('aria-controls', drawer.id);
    bindSwipe(nav);
  });

  /* Inline section links are hidden by CSS below 1160px; above it, hide them too when they do not fit. */
  function fitLinks() {
    navs.forEach((nav) => {
      const links = nav.querySelector('.ch-links');
      if (!links) return;
      nav.classList.remove('ch-links-off');
      if (links.offsetParent === null) return;
      const inner = nav.querySelector('.ch-nav-inner');
      const head = nav.querySelector('.ch-head');
      const actions = nav.querySelector('.ch-actions');
      const gap = parseFloat(getComputedStyle(inner).columnGap) || 18;
      /* the two side columns are equal (1fr / 1fr), so the links get what is left after the wider side */
      const headKids = [...head.children];
      const headGap = parseFloat(getComputedStyle(head).columnGap) || 0;
      const headW =
        headKids.reduce((w, k) => w + k.getBoundingClientRect().width, 0) +
        headGap * Math.max(0, headKids.length - 1);
      const side = Math.max(headW, actions.offsetWidth);
      const room = inner.clientWidth - side * 2 - gap * 2;
      if (links.scrollWidth > room + 1) nav.classList.add('ch-links-off');
    });
  }
  addEventListener('resize', fitLinks);
  addEventListener('load', fitLinks);
  addEventListener('core-corp-lang', () => requestAnimationFrame(fitLinks));
  addEventListener('core-route-change', () => requestAnimationFrame(fitLinks));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLinks);
  fitLinks();

  /* Grouped in-page sections: all open on wide screens, only the current group on compact ones. */
  function syncGroups(nav) {
    const groups = nav.drawer ? [...nav.drawer.querySelectorAll('details.ch-drawer-group')] : [];
    if (!groups.length) return;
    const active = nav.drawer.querySelector('.ch-drawer-links a.active');
    const current = active ? active.closest('details') : null;
    /* on compact screens: the chapter being read is open, or the first one when nothing is active yet */
    groups.forEach((g, i) => {
      g.open = wide.matches || g === current || (!current && i === 0);
    });
  }

  function openDrawer(nav) {
    if (!nav.drawer || nav.drawer.classList.contains('is-open')) return;
    nav.drawer.classList.add('is-open');
    nav.drawer.setAttribute('aria-hidden', 'false');
    nav.openBtn && nav.openBtn.setAttribute('aria-expanded', 'true');
    html.classList.add('ch-lock');
    nav.lastFocus = document.activeElement;
    syncGroups(nav);
    const body = nav.drawer.querySelector('.ch-drawer-body');
    const active = nav.drawer.querySelector('.ch-drawer-links a.active');
    if (body && active && wide.matches) {
      const b = body.getBoundingClientRect(),
        a = active.getBoundingClientRect();
      body.scrollTop = Math.max(0, body.scrollTop + (a.top - b.top) - b.height / 2);
    }
    const close = nav.drawer.querySelector('.ch-drawer-close');
    requestAnimationFrame(() => close && close.focus({ preventScroll: true }));
  }
  function closeDrawer(nav, restore) {
    if (!nav.drawer || !nav.drawer.classList.contains('is-open')) return;
    nav.drawer.classList.remove('is-open');
    nav.drawer.setAttribute('aria-hidden', 'true');
    nav.openBtn && nav.openBtn.setAttribute('aria-expanded', 'false');
    html.classList.remove('ch-lock');
    const panel = nav.drawer.querySelector('.ch-drawer-panel');
    if (panel) {
      panel.style.transition = '';
      panel.style.transform = '';
    }
    if (restore && nav.lastFocus && nav.lastFocus.focus)
      nav.lastFocus.focus({ preventScroll: true });
  }

  /* Drawer controls. */
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    const open = t.closest('[data-ch-open]');
    if (open) {
      const nav = navs.find((n) => n.openBtn === open);
      if (nav) openDrawer(nav);
      return;
    }
    const close = t.closest('[data-ch-close]');
    if (close) {
      const nav = navs.find((n) => n.drawer && n.drawer.contains(close));
      if (nav) closeDrawer(nav, true);
    }
  });
  document.addEventListener('keydown', (e) => {
    const nav = all();
    if (!nav) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer(nav, true);
      return;
    }
    if (e.key !== 'Tab' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = focusables(nav.drawer);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Tab') {
      const first = items[0],
        last = items[items.length - 1];
      if (i < 0) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (i < 0) return;
    e.preventDefault();
    const next =
      e.key === 'ArrowDown'
        ? items[(i + 1) % items.length]
        : items[(i - 1 + items.length) % items.length];
    next.focus();
  });
  const closeAll = () => navs.forEach((n) => closeDrawer(n, false));
  addEventListener('core-route-change', closeAll);

  /* In-page anchors: smooth scroll with the real header offset, without touching the hash router. */
  document.addEventListener(
    'click',
    (e) => {
      const t = e.target;
      const a = t && t.closest ? t.closest('a[href^="#"]') : null;
      if (
        !a ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const href = a.getAttribute('href');
      if (href.startsWith('#/')) return;
      const root = a.closest('.ca,.cp');
      if (!root) return;
      const id = href.slice(1);
      const toTop = id === 'top' && a.hasAttribute('data-ch-top');
      const target = toTop ? null : id ? document.getElementById(id) : null;
      if (!toTop && (!target || !root.contains(target))) return;
      if (root.classList.contains('bk') && !a.classList.contains('ch-skip'))
        return; /* the brand deck moves itself */
      e.preventDefault();
      e.stopPropagation();
      const nav = navs.find((n) => n.root === root);
      if (a.classList.contains('ch-skip')) {
        if (target) {
          target.focus({ preventScroll: true });
          scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        }
        return;
      }
      if (nav) closeDrawer(nav, false);
      const top = target
        ? Math.max(0, target.getBoundingClientRect().top + scrollY - (nav ? offsetOf(nav) : 110))
        : 0;
      scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    },
    true,
  );

  /* Scroll spy + reading progress. */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = scrollY;
      navs.forEach((nav) => {
        if (!shown(nav.root)) return;
        nav.classList.toggle('is-scrolled', y > 14);
        if (nav.progress) {
          const max = Math.max(1, html.scrollHeight - innerHeight);
          nav.progress.style.width = Math.min(100, (y / max) * 100) + '%';
        }
        const line = y + offsetOf(nav) + 28;
        let active = null;
        for (const t of nav.targets) {
          if (t.getBoundingClientRect().top + y <= line) active = t;
          else break;
        }
        if (active === nav.active) return;
        nav.active = active;
        nav.links.forEach((a) => {
          const t = a._target;
          a.classList.toggle(
            'active',
            !!active &&
              !!t &&
              (t === active ||
                t.contains(active) ||
                a._covers.some((c) => c === active || c.contains(active))),
          );
        });
        nav.groups.forEach((g, i) =>
          g.classList.toggle('is-active', active ? g._chapter.contains(active) : i === 0),
        );
        if (nav.now) {
          const label = active ? active.dataset.chLabel || '' : '';
          /* the page name is always visible; do not repeat it as the current-section label */
          nav.now.textContent = label && label !== nav.pageName() ? label : '';
        }
      });
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  addEventListener('core-route-change', () => {
    navs.forEach((n) => {
      n.active = undefined;
    });
    onScroll();
  });

  /* Deep links (#/privacy?section=…): the router scrolls inside a requestAnimationFrame, and a second
     route() pass can cancel that smooth scroll before it moves. Re-issue the jump once the router
     has settled, and land below the fixed header. */
  addEventListener('core-route-change', (e) => {
    const params = e.detail && e.detail.params;
    const id = params && params.get ? params.get('section') : '';
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const jump = (behavior) => {
      if (!shown(target)) return;
      const nav = navs.find((n) => n.root.contains(target));
      if (nav && nav.root.classList.contains('bk'))
        return false; /* the brand deck snaps to its own pages */
      const top = Math.max(
        0,
        target.getBoundingClientRect().top + scrollY - (nav ? offsetOf(nav) + 2 : 0),
      );
      if (Math.abs(scrollY - top) < 4) return false;
      scrollTo({ top, behavior });
      return true;
    };
    setTimeout(() => {
      const y0 = scrollY;
      if (jump(reduced ? 'auto' : 'smooth'))
        setTimeout(() => {
          if (Math.abs(scrollY - y0) < 2) jump('auto');
        }, 240);
    }, 70);
  });
  addEventListener('load', onScroll);
  onScroll();

  /* Back-to-top controls. */
  const topBtns = [...document.querySelectorAll('[data-ch-top-btn]')];
  if (topBtns.length) {
    topBtns.forEach((b) =>
      b.addEventListener('click', () =>
        scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }),
      ),
    );
    const sync = () =>
      topBtns.forEach((b) => b.classList.toggle('is-on', shown(b) && scrollY > 700));
    addEventListener('scroll', sync, { passive: true });
    addEventListener('core-route-change', sync);
    sync();
  }
})();
