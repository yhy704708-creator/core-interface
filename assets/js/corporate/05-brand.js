/* Core — العلامات التجارية والهوية البصرية: the brand book deck.
   Every .bk-page is a sticky sheet, but only the chosen one is ever raised: the sheets
   before it are hidden, the sheet after it waits below the fold, and nothing else moves.
   One wheel gesture, one swipe or one arrow key moves exactly one page.
   Sheets that share a data-bk-book turn like the leaves of a book instead of sliding,
   and a [data-bk-slider] holds a row of cards that is dragged sideways. */
(function () {
  'use strict';
  var root = document.getElementById('cpBrand');
  if (!root) return;
  var main = root.querySelector('.bk-main');
  var pages = Array.prototype.slice.call(main.querySelectorAll('[data-bk-page]'));
  var N = pages.length;
  if (!N) return;

  var html = document.documentElement;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rail = root.querySelector('.bk-rail');
  var railLinks = rail ? Array.prototype.slice.call(rail.querySelectorAll('[data-bk-go]')) : [];
  var pager = root.querySelector('.bk-pager');
  var prevBtn = pager ? pager.querySelector('[data-bk-prev]') : null;
  var nextBtn = pager ? pager.querySelector('[data-bk-next]') : null;
  var curEl = pager ? pager.querySelector('[data-bk-cur]') : null;
  var flipBtns = Array.prototype.slice.call(root.querySelectorAll('[data-bk-flip]'));
  var hasInert = 'inert' in html;

  var AR = '٠١٢٣٤٥٦٧٨٩';
  var MIN_FIT = 0.8; /* never shrink the type below this; the page scrolls instead */
  var TURN_MS = 600; /* how long a book leaf takes to turn */
  var WHEEL_LOCK = 520; /* one wheel gesture, one page */

  function ar(n) {
    return String(n).replace(/\d/g, function (d) {
      return AR.charAt(+d);
    });
  }
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function yNow() {
    return window.pageYOffset || html.scrollTop || 0;
  }
  function active() {
    var m = root.closest('main');
    return !!m && !m.hidden && m.offsetParent !== null;
  }
  function drawerOpen() {
    return root.querySelector('[data-ch-drawer].is-open');
  }
  function docTop(el) {
    var y = 0;
    while (el) {
      y += el.offsetTop;
      el = el.offsetParent;
    }
    return y;
  }

  /* chapter (rail index) of every page, derived from the rail's first pages */
  var starts = railLinks.map(function (a) {
    return parseInt(a.getAttribute('data-bk-go'), 10) || 0;
  });
  var chapterOf = [];
  (function () {
    var k = 0;
    for (var i = 0; i < N; i++) {
      while (k + 1 < starts.length && starts[k + 1] <= i) k++;
      chapterOf[i] = k;
    }
  })();

  /* books: consecutive sheets that share a data-bk-book are the leaves of one book */
  var bookOf = [],
    books = {};
  pages.forEach(function (pg, i) {
    var id = pg.getAttribute('data-bk-book') || '';
    bookOf[i] = id;
    if (id) {
      (books[id] = books[id] || []).push(i);
    }
  });
  function sameBook(a, b) {
    return a >= 0 && b >= 0 && !!bookOf[a] && bookOf[a] === bookOf[b];
  }

  /* stagger the entrance of each page and cache its scroller */
  pages.forEach(function (pg) {
    var items = pg.querySelectorAll('[data-a]');
    for (var k = 0; k < items.length; k++) items[k].style.setProperty('--a', Math.min(k, 14));
    pg._inner = pg.querySelector('.bk-inner');
    pg._fit = pg.querySelector('.bk-fit');
    pg._cov = false;
    if (pg._inner) {
      pg._inner.addEventListener(
        'scroll',
        function () {
          var end = pg._inner.scrollTop + pg._inner.clientHeight >= pg._inner.scrollHeight - 2;
          if (end !== pg._end) {
            pg._end = end;
            if (end) pg.setAttribute('data-end', '');
            else pg.removeAttribute('data-end');
          }
        },
        { passive: true },
      );
    }
  });

  var offs = [],
    targets = [],
    prog = [];
  var vh = 0,
    sticky = 0,
    lift = 0,
    span = 1,
    baseY = 0,
    pageH = 1,
    minFit = MIN_FIT;
  var cur = -1,
    anim = null,
    lockUntil = 0,
    acc = 0,
    lastWheel = 0,
    lastAbs = 0,
    inGesture = false,
    sliderLock = 0;
  var snapTimer = 0,
    rafPending = false,
    touch = null,
    inDeck = false,
    enterSeq = 0;
  var turning = null,
    pendingGo = null;

  /* ---- geometry ---------------------------------------------------------- */
  function measure() {
    vh = window.innerHeight || html.clientHeight || 800;
    root.style.setProperty('--bk-vh', vh + 'px');
    var cs = getComputedStyle(root);
    var hh = parseFloat(cs.getPropertyValue('--bk-hh')) || 78;
    var st = parseFloat(cs.getPropertyValue('--bk-stack')) || 14;
    var mb = parseFloat(cs.getPropertyValue('--bk-mb')) || 0;
    sticky = hh + st;
    lift = vh - mb; /* a sheet resting below the fold has not arrived yet */
    span = Math.max(1, lift - sticky);
    baseY = docTop(main);
    pageH = pages[0].offsetHeight || 1;
    /* a short laptop screen may go a little smaller; a phone keeps its type readable */
    minFit = window.innerWidth > 860 && vh < 760 ? 0.74 : MIN_FIT;
    /* The sheets are sticky, so offsetTop is the stuck position once the window has
       scrolled. Their natural offsets are the main's top padding plus i * page height. */
    var pad = parseFloat(getComputedStyle(main).paddingTop) || sticky;
    for (var i = 0; i < N; i++) {
      offs[i] = pad + i * pageH;
      targets[i] = Math.max(0, baseY + offs[i] - sticky);
      prog[i] = 0;
    }
  }

  /* Scale the type of a page down until its content fits the sheet. */
  function fitPage(pg) {
    var inner = pg._inner,
      fit = pg._fit;
    if (!inner || !fit) return;
    fit.style.removeProperty('--fit');
    var cs = getComputedStyle(inner);
    var pt = parseFloat(cs.paddingTop) || 0,
      pb = parseFloat(cs.paddingBottom) || 0;
    var avail = inner.clientHeight - pt - pb;
    if (avail > 0) {
      /* Measure the real content height at the current size, shrink, measure again:
         the type reflows, so one pass is not enough. */
      for (var pass = 0; pass < 5; pass++) {
        var need = fit.offsetHeight; /* layout height: transformed decorations do not count */
        var room = avail - 2;
        if (need <= room) break;
        var f0 = parseFloat(fit.style.getPropertyValue('--fit')) || 1;
        var f = Math.max(minFit, (f0 * room) / need);
        if (f >= 0.995) break;
        fit.style.setProperty('--fit', f.toFixed(3));
        if (f <= minFit) break;
      }
    }
    /* still taller than the sheet: the page scrolls, show the fade that says so */
    var over = inner.scrollHeight - inner.clientHeight > 2;
    if (over !== pg._over) {
      pg._over = over;
      if (over) pg.setAttribute('data-over', '');
      else pg.removeAttribute('data-over');
    }
    if (over && pg._end) {
      pg._end = false;
      pg.removeAttribute('data-end');
    }
  }
  function fitAll() {
    for (var i = 0; i < N; i++) fitPage(pages[i]);
  }

  /* ---- state ------------------------------------------------------------- */
  function setCur(i) {
    if (i === cur) return;
    cur = i;
    main.setAttribute('data-bk-at', i);
    for (var k = 0; k <= i; k++) {
      if (!pages[k].classList.contains('is-in')) pages[k].classList.add('is-in');
    }
    var ch = chapterOf[i];
    railLinks.forEach(function (a, k) {
      var on = k === ch;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (curEl) curEl.textContent = ar(pad(i + 1));
    if (prevBtn) prevBtn.disabled = i === 0;
    if (nextBtn) nextBtn.disabled = i === N - 1;
    if (hasInert) {
      for (var p = 0; p < N; p++) {
        var off = Math.abs(p - i) > 1;
        if (pages[p].inert !== off) pages[p].inert = off;
      }
    }
    /* the book's own arrows work only while the book is open */
    var id = bookOf[i],
      pos = id ? books[id].indexOf(i) : -1;
    flipBtns.forEach(function (b) {
      var dir = +b.getAttribute('data-bk-flip');
      b.disabled = !id || (dir < 0 ? pos <= 0 : pos >= books[id].length - 1);
    });
  }

  /* A sheet is covered as soon as a later sheet has fully arrived: it is hidden, never raised. */
  function update() {
    var y = yNow(),
      i,
      j,
      d,
      nat,
      top,
      cov,
      pg;
    for (i = 0; i < N; i++) {
      nat = baseY + offs[i] - y;
      top = nat < sticky ? sticky : nat;
      prog[i] = clamp((lift - top) / span, 0, 1);
    }
    for (i = 0; i < N; i++) {
      pg = pages[i];
      d = 0;
      for (j = i + 1; j < N; j++) {
        if (prog[j] <= 0) break;
        d += prog[j];
      }
      cov = d >= 1;
      if (cov !== pg._cov) {
        pg._cov = cov;
        if (cov) pg.setAttribute('data-cov', '');
        else pg.removeAttribute('data-cov');
      }
    }
    setCur(clamp(Math.round((y - (baseY + offs[0] - sticky)) / pageH), 0, N - 1));
  }

  /* ---- movement ---------------------------------------------------------- */
  function cancel() {
    if (anim) {
      cancelAnimationFrame(anim.raf);
      anim = null;
    }
  }

  function focusPage(i) {
    var ae = document.activeElement;
    if (ae && ae.closest && ae.closest('.bk-page')) pages[i].focus({ preventScroll: true });
  }

  /* ---- a book leaf: the sheet on top swings away around the spine and uncovers the next one ---- */
  function clearTurn() {
    if (!turning) return;
    clearTimeout(turning.timer);
    turning.a.classList.remove('is-turning', 'is-under', 'is-drag');
    turning.b.classList.remove('is-turning', 'is-under', 'is-drag');
    turning.a.style.removeProperty('--turn');
    turning.b.style.transform = '';
    turning = null;
    if (pendingGo != null && !touch) {
      var p = pendingGo;
      pendingGo = null;
      go(p);
    }
  }

  /* from -> to are neighbours in one book */
  function turn(from, to, p0) {
    clearTurn();
    pendingGo = null;
    var a = pages[from],
      b = pages[to],
      next = to > from;
    if (p0 == null) p0 = 0;
    if (next) {
      window.scrollTo(0, targets[to]);
      update();
    } /* the leaf underneath is the later sheet */
    a.style.setProperty('--turn', p0);
    a.classList.add('is-turning');
    b.classList.add('is-under');
    turning = { a: a, b: b, timer: 0, drag: false };
    void a.offsetWidth; /* commit the pose the leaf starts from */
    a.style.setProperty('--turn', 1);
    turning.timer = setTimeout(function () {
      if (turning && turning.a === a) {
        if (!next) {
          window.scrollTo(0, targets[to]);
          update();
        } /* now the earlier sheet owns the scroll */
        clearTurn();
      }
    }, TURN_MS + 40);
  }

  function go(i, instant) {
    if (!active()) return;
    i = clamp(i, 0, N - 1);
    if (turning && !instant) {
      pendingGo = i;
      return;
    }
    cancel();
    clearTimeout(snapTimer);
    if (!instant && !mqReduce.matches && cur >= 0 && Math.abs(i - cur) === 1 && sameBook(cur, i)) {
      turn(cur, i, 0);
      return;
    }
    clearTurn();
    var y = targets[i];
    if (instant || mqReduce.matches) {
      window.scrollTo(0, y);
      update();
      return;
    }
    var y0 = yNow(),
      dist = Math.abs(y - y0);
    if (dist < 2) {
      update();
      return;
    }
    var t0 = performance.now(),
      dur = clamp(dist * 0.85, 480, 1050);
    anim = { raf: 0 };
    (function step(now) {
      var t = Math.min(1, (now - t0) / dur);
      var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, Math.round(y0 + (y - y0) * e));
      if (t < 1) {
        anim.raf = requestAnimationFrame(step);
      } else {
        anim = null;
        update();
      }
    })(t0);
  }

  function nearest() {
    var y = yNow(),
      best = 0,
      bd = Infinity;
    for (var i = 0; i < N; i++) {
      var d = Math.abs(targets[i] - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  }
  function settle() {
    if (anim || touch || turning || !active()) return;
    var i = nearest();
    if (Math.abs(yNow() - targets[i]) > 2) go(i);
  }

  function canScroll(el, dy) {
    if (!el) return false;
    var room = el.scrollHeight - el.clientHeight;
    if (room <= 2) return false;
    return dy > 0 ? el.scrollTop < room - 1 : el.scrollTop > 1;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!active()) return;
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(function () {
          rafPending = false;
          update();
        });
      }
      if (!anim) {
        clearTimeout(snapTimer);
        snapTimer = setTimeout(settle, 170);
      }
    },
    { passive: true },
  );

  /* wheel / trackpad: one gesture, one page; a page that still overflows scrolls first */
  root.addEventListener(
    'wheel',
    function (e) {
      if (!active() || e.ctrlKey || e.metaKey || drawerOpen()) return;
      var unit = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? vh : 1;
      var dx = e.deltaX * unit,
        dy = e.deltaY * unit;
      var sl = e.target && e.target.closest ? e.target.closest('[data-bk-slider]') : null;
      if (sl && Math.abs(dx) > Math.abs(dy)) {
        /* sideways over a slider: move the cards */
        e.preventDefault();
        var tx = performance.now();
        if (tx < sliderLock || Math.abs(dx) < 14) return;
        sliderLock = tx + 360;
        sl._go(dx > 0 ? 1 : -1);
        return;
      }
      if (!dy) return;
      var inner = e.target && e.target.closest ? e.target.closest('.bk-inner') : null;
      if (inner && canScroll(inner, dy)) return;
      e.preventDefault();
      var now = performance.now(),
        gap = now - lastWheel,
        abs = Math.abs(dy);
      if (gap > 240) {
        acc = 0;
        inGesture = false;
        lastAbs = 0;
      }
      /* a trackpad keeps sending decaying events after the fingers leave: that tail is the same gesture */
      if (inGesture && gap < 45 && abs <= lastAbs * 1.12 + 1)
        lockUntil = Math.max(lockUntil, now + 260);
      lastAbs = abs;
      lastWheel = now;
      if (anim || now < lockUntil) return;
      acc += dy;
      if (Math.abs(acc) < 36) return;
      var dir = acc > 0 ? 1 : -1;
      acc = 0;
      inGesture = true;
      lockUntil = now + WHEEL_LOCK;
      var ni = clamp(cur + dir, 0, N - 1);
      go(ni);
      focusPage(ni);
    },
    { passive: false },
  );

  /* touch: the sheet follows the finger, the release decides which page it lands on */
  root.addEventListener(
    'touchstart',
    function (e) {
      if (!active() || e.touches.length !== 1) {
        touch = null;
        return;
      }
      var t = e.touches[0];
      var inner = e.target && e.target.closest ? e.target.closest('.bk-inner') : null;
      cancel();
      clearTimeout(snapTimer);
      if (turning && !turning.drag) {
        pendingGo = null;
        clearTurn();
        update();
      }
      touch = {
        x: t.clientX,
        y: t.clientY,
        t: performance.now(),
        inner: inner,
        st: inner ? inner.scrollTop : 0,
        sh: inner ? inner.scrollHeight : 0,
        ch: inner ? inner.clientHeight : 0,
        axis: '',
        flip: null,
        slider: !!(e.target && e.target.closest && e.target.closest('[data-bk-slider]')),
      };
    },
    { passive: true },
  );

  /* dragging sideways across a book leaf turns it under the finger */
  function dragStart(dir) {
    if (!sameBook(cur, cur + dir)) return null;
    clearTurn();
    var a = pages[cur],
      b = pages[cur + dir];
    a.classList.add('is-turning', 'is-drag');
    b.classList.add('is-under');
    if (dir > 0)
      b.style.transform = 'translateY(' + -pageH + 'px)'; /* the next leaf waits below the fold */
    turning = { a: a, b: b, timer: 0, drag: true, dir: dir, p: 0 };
    return turning;
  }

  root.addEventListener(
    'touchmove',
    function (e) {
      if (!touch || !active() || e.touches.length !== 1) return;
      var t = e.touches[0],
        dx = t.clientX - touch.x,
        dy = t.clientY - touch.y;
      if (touch.axis === '') {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
        touch.axis = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'x' : 'y';
        if (touch.axis === 'x') {
          if (touch.slider || drawerOpen() || !bookOf[cur]) {
            touch.axis = 'dead';
            return;
          }
          touch.flip = dragStart(dx > 0 ? 1 : -1); /* right = the next leaf in an Arabic book */
          if (!touch.flip) touch.axis = 'dead';
        }
      }
      if (touch.axis === 'x' && touch.flip) {
        var f = touch.flip,
          w = pages[cur].offsetWidth || 1;
        var p = clamp(
          Math.abs(dx) / (w * 0.9),
          0,
          1,
        ); /* the free edge travels about as far as the finger */
        if ((dx > 0 ? 1 : -1) !== f.dir) p = 0; /* pulled the other way: the leaf stays shut */
        f.p = p;
        f.a.style.setProperty('--turn', p);
      }
    },
    { passive: true },
  );

  root.addEventListener(
    'touchend',
    function (e) {
      var s = touch;
      touch = null;
      if (!s || !active() || !e.changedTouches.length) return;
      var t = e.changedTouches[0];
      var dy = s.y - t.clientY,
        dx = s.x - t.clientX,
        dt = performance.now() - s.t;
      if (drawerOpen()) return;
      if (s.flip) {
        /* a leaf was being turned */
        var f = s.flip,
          to = cur + f.dir,
          next = f.dir > 0;
        var commit = f.p > 0.25 || (dt < 300 && Math.abs(dx) > 26);
        f.drag = false;
        f.a.classList.remove('is-drag');
        if (commit) {
          if (next) {
            window.scrollTo(0, targets[to]);
            update();
            f.b.style.transform = '';
          }
          f.a.style.setProperty('--turn', 1);
          f.timer = setTimeout(function () {
            if (turning === f) {
              if (!next) {
                window.scrollTo(0, targets[to]);
                update();
              }
              clearTurn();
            }
          }, TURN_MS + 40);
        } else {
          f.a.style.setProperty('--turn', 0); /* springs back */
          f.timer = setTimeout(function () {
            if (turning === f) clearTurn();
          }, 380);
        }
        return;
      }
      if (Math.abs(dx) > Math.abs(dy)) return;
      var inner = s.inner;
      if (inner && Math.abs(inner.scrollTop - s.st) > 1)
        return; /* the sheet's own content was scrolling */
      if (s.sh - s.ch > 2 && (dy > 0 ? s.st < s.sh - s.ch - 1 : s.st > 1))
        return; /* it could have scrolled that way */
      var dir = 0;
      if (Math.abs(dy) > 48 || (Math.abs(dy) > 18 && dt < 280)) dir = dy > 0 ? 1 : -1;
      if (dir) {
        var ni = clamp(cur + dir, 0, N - 1);
        go(ni);
        focusPage(ni);
      } else {
        go(cur < 0 ? 0 : cur);
      }
    },
    { passive: true },
  );
  root.addEventListener(
    'touchcancel',
    function () {
      touch = null;
    },
    { passive: true },
  );

  /* keyboard */
  document.addEventListener('keydown', function (e) {
    if (!active() || drawerOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target,
      tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable))
      return;
    var k = e.key,
      dir = 0;
    if (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Spacebar') dir = 1;
    else if (k === 'ArrowUp' || k === 'PageUp') dir = -1;
    else if (k === 'Home') {
      e.preventDefault();
      go(0);
      focusPage(0);
      return;
    } else if (k === 'End') {
      e.preventDefault();
      go(N - 1);
      focusPage(N - 1);
      return;
    } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
      var bd = k === 'ArrowLeft' ? 1 : -1; /* an Arabic book turns toward the left */
      if (sameBook(cur, cur + bd)) {
        e.preventDefault();
        go(cur + bd);
        focusPage(cur + bd);
      }
      return;
    } else return;
    if (k === ' ' || k === 'Spacebar') {
      if (tag === 'BUTTON' || tag === 'SUMMARY' || tag === 'A') return; /* let the control act */
    } else if ((k === 'ArrowDown' || k === 'ArrowUp') && t && t.closest) {
      var inner = t.closest('.bk-inner');
      if (inner && canScroll(inner, dir)) return;
    }
    e.preventDefault();
    var ni = clamp(cur + dir, 0, N - 1);
    go(ni);
    focusPage(ni);
  });

  /* rail, header links, drawer links, pager, the book's arrows */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target : null;
    if (!el) return;
    var f = el.closest('[data-bk-flip]');
    if (f && root.contains(f)) {
      e.preventDefault();
      var fd = +f.getAttribute('data-bk-flip');
      if (sameBook(cur, cur + fd)) {
        go(cur + fd);
        focusPage(cur + fd);
      }
      return;
    }
    var a = el.closest('[data-bk-go]');
    if (!a || !root.contains(a)) return;
    e.preventDefault();
    var i = parseInt(a.getAttribute('data-bk-go'), 10);
    if (isNaN(i)) return;
    var dr = drawerOpen();
    if (dr) {
      var back = dr.querySelector('[data-ch-close]');
      if (back) back.click();
    }
    go(i);
    pages[clamp(i, 0, N - 1)].focus({ preventScroll: true });
  });
  if (prevBtn)
    prevBtn.addEventListener('click', function () {
      go(cur - 1);
    });
  if (nextBtn)
    nextBtn.addEventListener('click', function () {
      go(cur + 1);
    });

  /* ---- sliders: a row of cards that is dragged sideways --------------------- */
  var sliders = Array.prototype.slice.call(root.querySelectorAll('[data-bk-slider]'));
  sliders.forEach(function (sl) {
    var track = sl.querySelector('.bk-sl-track');
    var slides = Array.prototype.slice.call(track.children);
    var dots = Array.prototype.slice.call(sl.querySelectorAll('[data-bk-sl-dot]'));
    var btnPrev = sl.querySelector('[data-bk-sl="-1"]'),
      btnNext = sl.querySelector('[data-bk-sl="1"]');
    var n = slides.length,
      idx = 0,
      drag = null;
    function stepPx() {
      /* the layout width: a card that is not the chosen one is drawn smaller, and that must not shorten the step */
      var w = parseFloat(getComputedStyle(slides[0]).width) || slides[0].offsetWidth;
      var g = parseFloat(getComputedStyle(track).columnGap) || 0;
      return w + g;
    }
    function paint(animate) {
      track.style.transition = animate ? '' : 'none';
      track.style.transform =
        'translateX(' + idx * stepPx() + 'px)'; /* the first card sits on the right */
      slides.forEach(function (s, k) {
        s.classList.toggle('is-on', k === idx);
        if (k === idx) s.removeAttribute('aria-hidden');
        else s.setAttribute('aria-hidden', 'true');
      });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === idx);
        d.setAttribute('aria-selected', k === idx ? 'true' : 'false');
      });
      if (btnPrev) btnPrev.disabled = idx === 0;
      if (btnNext) btnNext.disabled = idx === n - 1;
    }
    function set(i, animate) {
      idx = clamp(i, 0, n - 1);
      paint(animate !== false);
    }
    sl._go = function (dir) {
      set(idx + dir, true);
    };
    sl._repaint = function () {
      paint(false);
    };
    sl.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-bk-sl]') : null;
      if (b) {
        set(idx + +b.getAttribute('data-bk-sl'), true);
        return;
      }
      var d = e.target && e.target.closest ? e.target.closest('[data-bk-sl-dot]') : null;
      if (d) set(+d.getAttribute('data-bk-sl-dot'), true);
    });
    track.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      e.stopPropagation();
      set(idx + d, true);
    });
    track.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
        dx: 0,
        on: false,
      };
    });
    track.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          drag = null;
          return;
        } /* a vertical gesture belongs to the deck */
        drag.on = true;
        track.classList.add('is-drag');
        try {
          track.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
      drag.dx = dx;
      track.style.transition = 'none';
      track.style.transform = 'translateX(' + (idx * stepPx() + dx) + 'px)';
    });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag;
      drag = null;
      if (!d.on) return;
      track.classList.remove('is-drag');
      var quick = performance.now() - d.t < 280 && Math.abs(d.dx) > 24;
      if (quick || Math.abs(d.dx) > stepPx() * 0.28)
        set(idx + (d.dx > 0 ? 1 : -1), true); /* right = next */
      else paint(true);
    }
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    set(0, false);
  });

  /* ---- one card at a time: the card under the pointer is the only one that rises ---- */
  function setUp(card) {
    var ups = root.querySelectorAll('.bk-card.is-up'),
      k;
    for (k = 0; k < ups.length; k++) if (ups[k] !== card) ups[k].classList.remove('is-up');
    var groups = root.querySelectorAll('.bk-cards.has-up');
    for (k = 0; k < groups.length; k++)
      if (!card || !groups[k].contains(card)) groups[k].classList.remove('has-up');
    if (!card) return;
    card.classList.add('is-up');
    var g = card.closest('.bk-cards');
    if (g) g.classList.add('has-up');
  }
  function cardAt(e) {
    var el = e.target && e.target.closest ? e.target.closest('.bk-card') : null;
    return el && !el.closest('[data-bk-slider]') ? el : null;
  }
  root.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'mouse') {
      var c = cardAt(e);
      if (c) setUp(c);
    }
  });
  root.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse') return;
    var to = e.relatedTarget;
    if (!to || !root.contains(to) || !to.closest || !to.closest('.bk-cards')) setUp(null);
  });
  root.addEventListener('pointerdown', function (e) {
    var c = cardAt(e);
    if (c) setUp(c);
    else if (!(e.target && e.target.closest && e.target.closest('.bk-cards'))) setUp(null);
  });

  /* ---- app icons: window.CORE_APP_ICONS replaces the built-in drawings ---- */
  (function () {
    var cfg = window.CORE_APP_ICONS;
    if (!cfg) return;
    var tiles = root.querySelectorAll('.bk-ico-g[data-app]');
    for (var i = 0; i < tiles.length; i++) {
      var g = tiles[i],
        v = cfg[g.getAttribute('data-app')];
      if (!v) continue;
      var src = typeof v === 'string' ? v : v.src;
      if (!src) continue;
      var img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.decoding = 'async';
      img.setAttribute('aria-hidden', 'true');
      g.textContent = '';
      g.appendChild(img);
      g.classList.add('has-img');
      g.setAttribute('data-fit', (v && v.fit) === 'contain' ? 'contain' : 'cover');
    }
  })();

  /* ---- lifecycle --------------------------------------------------------- */
  function pageFromSection(section) {
    var m = /^bk-(\d+)$/.exec(section || '');
    return m ? clamp(parseInt(m[1], 10) || 0, 0, N - 1) : 0;
  }
  function repaint() {
    sliders.forEach(function (sl) {
      sl._repaint();
    });
  }
  function enter(i) {
    if (!active()) return;
    inDeck = true;
    measure();
    fitAll();
    go(i, true);
    setCur(i);
    update();
    repaint();
  }

  window.addEventListener('core-route-change', function (e) {
    var d = e.detail || {};
    if (d.id !== 'brand') {
      cancel();
      clearTimeout(snapTimer);
      pendingGo = null;
      clearTurn();
      inDeck = false;
      return;
    }
    var i = pageFromSection(d.params && d.params.get ? d.params.get('section') : '');
    if (!inDeck) {
      /* first entry: play the entrance again from the top */
      for (var k = 0; k < N; k++) pages[k].classList.remove('is-in');
      cur = -1;
      setUp(null);
    }
    var seq = ++enterSeq;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (seq === enterSeq) enter(i);
      });
    });
  });

  var rz = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      if (!active()) return;
      measure();
      fitAll();
      repaint();
      if (!anim && !touch) go(cur < 0 ? 0 : cur, true);
      else update();
    }, 140);
  });

  if (active()) {
    var q = /^#\/brand\?(.*)$/.exec(location.hash || '');
    enter(q ? pageFromSection(new URLSearchParams(q[1]).get('section')) : 0);
  }
  window.addEventListener('load', function () {
    if (active()) {
      measure();
      fitAll();
      repaint();
      update();
    }
  });
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(function () {
      if (active()) {
        fitAll();
        update();
      }
    });
})();
