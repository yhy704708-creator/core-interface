/* Core corporate About page interactions. */
(function () {
  'use strict';
  const root = document.getElementById('caRoot');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';
  root.classList.add('ca-ready');
  const nav = document.getElementById('caNav');
  const menu = document.getElementById('caMenu');
  const links = document.getElementById('caLinks');
  const bar = document.getElementById('caProgressBar');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    links.classList.toggle('open', open);
  });
  root.querySelectorAll('a[href^="http"]').forEach((a) => {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
  links?.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      menu?.setAttribute('aria-expanded', 'false');
      links.classList.remove('open');
    }),
  );
  /* Smooth chapter scrolling without invoking the site's hash router. */
  root.querySelectorAll('a[href^="#ca-"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + scrollY - 128;
      scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }),
  );
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('ca-in');
          reveal.unobserve(entry.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
  );
  root.querySelectorAll('.ca-reveal').forEach((el, i) => {
    el.style.transitionDelay = Math.min(i % 4, 3) * 55 + 'ms';
    reveal.observe(el);
  });
  const chapterLinks = [...root.querySelectorAll('[data-chapter]')];
  const chapters = chapterLinks
    .map((a) => document.getElementById(a.dataset.chapter))
    .filter(Boolean);
  const active = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        chapterLinks.forEach((a) =>
          a.classList.toggle('active', a.dataset.chapter === entry.target.id),
        );
      }),
    { rootMargin: '-25% 0px -60% 0px' },
  );
  chapters.forEach((c) => active.observe(c));
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      nav?.classList.toggle('scrolled', y > 20);
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      if (bar) bar.style.width = Math.min(100, (y / max) * 100) + '%';
      if (!reduced && innerWidth > 760) {
        root.querySelectorAll('.ca-parallax img').forEach((img) => {
          const r = img.parentElement.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          img.style.transform = 'translateY(' + (p * -16).toFixed(1) + 'px) scale(1.09)';
        });
      }
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  requestAnimationFrame(onScroll);
  /* Future project rail: buttons, native swipe and mouse dragging. */
  const track = document.getElementById('caFutureTrack');
  const step = () => Math.min(track?.clientWidth || 300, 430) * 0.9;
  const railDir = () => (getComputedStyle(track).direction === 'rtl' ? -1 : 1);
  document
    .getElementById('caPrev')
    ?.addEventListener('click', () =>
      track?.scrollBy({ left: -railDir() * step(), behavior: 'smooth' }),
    );
  document
    .getElementById('caNext')
    ?.addEventListener('click', () =>
      track?.scrollBy({ left: railDir() * step(), behavior: 'smooth' }),
    );
  if (track) {
    let down = false,
      startX = 0,
      startScroll = 0;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.target.closest('a,button')) return;
      down = true;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      track.classList.add('dragging');
      try {
        track.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    track.addEventListener('pointermove', (e) => {
      if (!down) return;
      track.scrollLeft = startScroll - (e.clientX - startX);
    });
    const end = () => {
      down = false;
      track.classList.remove('dragging');
    };
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') track.scrollBy({ left: -120, behavior: 'smooth' });
      if (e.key === 'ArrowRight') track.scrollBy({ left: 120, behavior: 'smooth' });
    });
  }
})();
