/* --- modules/app/22-visual.js --- */
const Visual11 = (() => {
  'use strict';
  const V = $('#v-visual'),
    cam = $('#vis-camera'),
    I = Image11.I,
    T = X11,
    E = esc,
    services = [
      { n: 'Yandex Images', url: 'https://yandex.com/images/', mark: 'Я', color: '#d73b32' },
      { n: 'Bing Camera', url: 'https://www.bing.com/camera', mark: 'b', color: '#087c82' },
      { n: 'TinEye', url: 'https://tineye.com/', mark: 'T', color: '#374e99' },
      { n: 'trace.moe', url: 'https://trace.moe/', mark: 't.', color: '#7462a7' },
    ];
  let before = null,
    pending = null,
    stream = null,
    epoch = 0,
    blob = '',
    active = 1,
    camE = 0,
    restore = null,
    resize = null;
  function go(value = '') {
    const q = String(value || '')
      .trim()
      .slice(0, 4000);
    CoreSearch.cancel();
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    p.set('tab', 'visual');
    CoreRoute.hash = '#/search?' + p;
  }
  function back() {
    if (before && history.length >= before.index && CoreRoute.hash.startsWith('#/visual')) {
      history.back();
      return;
    }
    CoreRoute.hash = '#/search?tab=images';
  }
  function stop() {
    camE++;
    stream?.getTracks().forEach((v) => v.stop());
    stream = null;
    if (blob) {
      URL.revokeObjectURL(blob);
      blob = '';
    }
    if (cam.open) cam.close();
    cam.replaceChildren();
  }
  function leave(id) {
    if (!V.dataset.open) return;
    delete V.dataset.open;
    epoch++;
    stop();
    resize?.disconnect();
    resize = null;
    if (vEl.classList.contains('on')) closeVoice();
    V.replaceChildren();
    document.body.classList.remove('vis-on');
    const k = CoreRoute.hash || '#/';
    if (
      before &&
      (before.from === k || (['', '#/', '#/home'].includes(before.from) && id === 'home'))
    )
      restore = before;
    before = null;
  }
  function restored() {
    if (!restore) return;
    const fx = restore;
    restore = null;
    requestAnimationFrame(() => {
      if (CoreRoute.hash.startsWith('#/visual')) return;
      const a = $('#im-q');
      if (a) a.value = fx.imInput;
      $('#q').value = fx.homeInput;
      if (!$('#v-search').hidden) {
        $('#sr-q').value = fx.srInput;
        $('#sr-q').dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (fx.sm && !$('#v-home').hidden) {
        setSM(true);
        refresh();
      }
      const b = fx.focus && document.getElementById(fx.focus);
      if (b && b.getClientRects().length) b.focus({ preventScroll: true });
      window.scrollTo({ top: fx.y, behavior: 'instant' });
    });
  }
  function select(i, scroll = true, smooth = false) {
    if (!V.dataset.open) return;
    active = Math.max(0, Math.min(services.length - 1, i));
    const row = $('#vis-panels'),
      p = row.children[active];
    row
      .querySelectorAll('.vis-panel')
      .forEach((v, j) => v.classList.toggle('selected', j === active));
    $('#vis-tabs')
      .querySelectorAll('button')
      .forEach((b, j) => b.setAttribute('aria-pressed', String(j === active)));
    if (scroll) {
      const dx =
        p.getBoundingClientRect().left +
        p.offsetWidth / 2 -
        row.getBoundingClientRect().left -
        row.clientWidth / 2;
      row.scrollBy({
        left: dx,
        behavior:
          smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant',
      });
    }
  }
  function open(params) {
    const me = ++epoch;
    V.dataset.open = '1';
    document.body.classList.add('vis-on');
    V.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = T('Visual search') + ' · Core Image';
    const q = params.get('q') || '';
    V.innerHTML = `<div class="vis-top"><button type="button" id="vis-back" class="im-btn">${I('left')}${E(T('Back'))}</button><b class="vis-brand" dir="ltr">Core <em>Image</em></b><span class="vis-sec">${E(T('Visual search'))}</span></div><form id="vis-form" class="im-search" role="search" autocomplete="off"><button type="submit" ${Image11attr(T('Search'))}>${I('search')}</button><input type="search" dir="auto" id="vis-q" maxlength="4000" aria-label="${E(T('Search images…'))}" placeholder="${E(T('Search images…'))}" value="${E(q)}"><button type="button" id="vis-mic" ${Image11attr(T('Voice search'))}>${I('mic')}</button></form><div class="vis-guidance"><p>${I('photo')}<span>${E(T('Upload using the image button inside Bing.'))}</span></p><button class="im-btn" id="vis-cambtn" type="button">${I('camera')} ${E(T('Camera'))}</button></div><div id="vis-tabs" aria-label="${E(T('Choose a source'))}">${services.map((v, i) => `<button data-vpick="${i}" type="button" dir="ltr"><i style="--c:${v.color}"></i>${E(v.n)}</button>`).join('')}</div><div id="vis-panels" dir="ltr">${services.map((v, i) => `<section class="vis-panel" style="--c:${v.color}" aria-label="${E(v.n)}"><div class="vis-vbar"><b style="color:var(--c)">${E(v.n)}</b>${Image11.ext(v.url, I('out') + '<span>' + E(T('Open in browser')) + '</span>', 'vis-external')}</div><div class="vis-content" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">${i === 1 && !Image11.offline() ? `<iframe src="${E(v.url)}" title="Bing Camera" allow="camera https://www.bing.com; microphone 'none'; geolocation 'none'" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"></iframe>` : `<div class="vis-service"><div class="vis-mark" aria-hidden="true">${E(v.mark)}</div><span class="im-kicker" dir="ltr">${i === 3 ? 'ANIME FRAME LOOKUP' : 'VISUAL SEARCH'}</span><h2 dir="ltr">${E(v.n)}</h2><p>${E(T(Image11.offline() ? 'Offline preview' : 'The provider opens in a separate tab.'))}</p>${Image11.ext(v.url, I('out') + E(T('Upload on the provider’s site')), 'im-primary')}</div>`}</div></section>`).join('')}</div>`;
    $('#vis-form').onsubmit = (e) => {
      e.preventDefault();
      const q = $('#vis-q').value.trim();
      if (q) Image11.search(q, '');
    };
    $('#vis-back').onclick = back;
    $('#vis-mic').onclick = () => openVoice($('#vis-q'));
    $('#vis-cambtn').onclick = camera;
    $('#vis-tabs').onclick = (e) => {
      const b = e.target.closest('[data-vpick]');
      if (b) select(+b.dataset.vpick, true, true);
    };
    let st;
    const row = $('#vis-panels');
    row.onscroll = () => {
      clearTimeout(st);
      st = setTimeout(() => {
        if (me !== epoch) return;
        const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
        let j = 0,
          d = Infinity;
        [...row.children].forEach((v, i) => {
          const dist = Math.abs(v.getBoundingClientRect().left + v.clientWidth / 2 - mid);
          if (dist < d) {
            d = dist;
            j = i;
          }
        });
        select(j, false);
      }, 110);
    };
    select(1);
    requestAnimationFrame(() => {
      if (me === epoch) select(1);
    });
    if ('ResizeObserver' in window) {
      resize = new ResizeObserver(() => {
        if (me === epoch) select(active);
      });
      resize.observe(row);
    }
  }
  function Image11attr(t) {
    return `title="${E(t)}" aria-label="${E(t)}"`;
  }
  async function camera() {
    stop();
    const id = ++camE;
    cam.dir = V.dir;
    cam.innerHTML = `<div class="im-viewhead"><b>${E(T('Camera'))}</b><button class="im-ic" id="vis-cam-close" type="button" ${Image11attr(T('Close'))}>${I('x')}</button></div><div class="vis-cambody"><p role="status" id="vis-cam-status">${E(T('Local photo only. Save it, then choose one provider.'))}</p><video autoplay muted playsinline hidden></video><img class="vis-snap" hidden alt=""><button class="im-primary" type="button" id="vis-take" hidden>${I('camera')} ${E(T('Take photo'))}</button><a class="im-primary" id="vis-save" download="core-camera.jpg" hidden>${I('down')} ${E(T('Download'))}</a></div>`;
    cam.showModal();
    $('#vis-cam-close').onclick = stop;
    const fail = () => {
      if (camE !== id) return;
      $('#vis-cam-status').textContent = T(
        'Camera unavailable. You can upload on the provider’s site.',
      );
    };
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext || Image11.offline())
        throw Error();
      const v = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      if (id !== camE || !cam.open) {
        v.getTracks().forEach((x) => x.stop());
        return;
      }
      stream = v;
      const vid = cam.querySelector('video');
      vid.srcObject = v;
      vid.hidden = false;
      await vid.play();
      if (id !== camE) return;
      $('#vis-take').hidden = false;
      $('#vis-take').onclick = () => {
        if (!vid.videoWidth || camE !== id) return;
        const can = document.createElement('canvas'),
          scale = Math.min(1, 1920 / Math.max(vid.videoWidth, vid.videoHeight));
        can.width = Math.round(vid.videoWidth * scale);
        can.height = Math.round(vid.videoHeight * scale);
        can.getContext('2d').drawImage(vid, 0, 0, can.width, can.height);
        stream.getTracks().forEach((x) => x.stop());
        stream = null;
        vid.srcObject = null;
        vid.hidden = true;
        $('#vis-take').hidden = true;
        can.toBlob(
          (b) => {
            if (!b || camE !== id) return;
            blob = URL.createObjectURL(b);
            $('#vis-save').href = blob;
            $('#vis-save').hidden = false;
            const img = cam.querySelector('.vis-snap');
            img.src = blob;
            img.hidden = false;
          },
          'image/jpeg',
          0.9,
        );
      };
    } catch {
      if (camE === id) {
        stream?.getTracks().forEach((x) => x.stop());
        stream = null;
        fail();
      }
    }
  }
  cam.addEventListener('close', () => {
    if (!cam.open && cam.childNodes.length) stop();
  });
  return { go, open, leave, restored };
})();

/* Evidence brief for All: quotes ONE supplied record or excerpt verbatim. It never
   asks a model, invents prose, or turns a result into a navigation target. */
const Brief11 = (() => {
  'use strict';
  const T = X11,
    E = esc,
    S = ImageSources11,
    box = $('#im-brief'),
    peek = $('#im-peek'),
    I = Image11.I;
  let active = null;
  const squeeze = (x) =>
      String(x || '')
        .replace(/\s+/g, ' ')
        .trim(),
    seenVisual = (q) =>
      !Intent11.ayahImage(q) &&
      (Intent11.wantsImages(q) ||
        S.wants(q) ||
        /أهرام|اهرام|شلال|غروب|بورتريه|قلاع|مناظر|طائر|المعابد|فراشات|pyramids?|aurora borealis|waterfalls?|landscape|rainforest|wildlife|milky way|eiffel tower|tutankhamun|金字塔|ピラミッド/iu.test(
          q,
        ));
  function leave() {
    if (active) {
      active.ctl.abort();
      Image11.dispose(active.strip);
      clearTimeout(active.timer);
      active = null;
    }
    box.hidden = true;
    peek.hidden = true;
    peek.replaceChildren();
    box.replaceChildren();
  }
  function strip(z) {
    if (z.strip || active !== z || !z.visual) return;
    peek.hidden = false;
    z.strip = Image11.controller(z.e.q, 'general', { rails: new Map() });
    Image11.rail(z.strip, peek, 'general', { strip: true });
  }
  function render(z, res) {
    if (active !== z) return;
    const src = res.src,
      verb = res.mode === 'record';
    box.innerHTML = `<div class="ib-head"><span class="ib-mark">${I(verb ? 'star' : 'link')}</span><b dir="ltr">Core</b><i></i><small>${E(T(verb ? 'Verified record' : 'Evidence brief'))}</small></div><p dir="auto" role="status">${E(res.text)}</p>${src ? `<div class="ib-cite">${Image11.ext(src.url, `<bdi>${E(src.via || new URL(src.url).hostname)}</bdi><span dir="auto">${E(src.title)}</span>`)}<small>${E(T(verb ? 'Structured source record' : 'Excerpt from the source'))}</small></div>` : ''}`;
    box.dataset.state = res.mode;
    if (z.visual) strip(z);
  }
  function ranked(p, q, bound) {
    if (bound) {
      const z = p.sections?.get(bound.tool) || p.sections?.get(p.primary);
      return (z?.rows || []).filter((r) => r.structured && S.safe(r.url) && r.snippet);
    }
    const lead = new Set(p.wiki || []),
      all = [
        ...(p.wiki || []),
        ...(p.rows || []),
        ...(p.sections
          ? [...p.sections.values()].filter((x) => x.state === 'ok').flatMap((x) => x.rows)
          : []),
      ],
      seen = new Set();
    return all
      .filter(
        (v) =>
          v.snippet?.trim().length >= 40 && S.safe(v.url) && !seen.has(v.url) && seen.add(v.url),
      )
      .map((v) => [v, Hub.relevance(S.stem(q), v) + (lead.has(v) ? 9 : 0)])
      .filter((x) => x[1] > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map((x) => x[0]);
  }
  function start(e) {
    const p = e.packet,
      bound = Hub.boundFact(e.q),
      ver = [lang, p.rv || 0, p.id, p.primary || '', p.gen || 0].join('|');
    if (active?.e === e && active.ver === ver) return;
    leave();
    const z = (active = {
      e,
      ver,
      ctl: new AbortController(),
      strip: null,
      visual: seenVisual(e.q),
      timer: 0,
    });
    box.hidden = false;
    const paint = () => {
      const srcs = ranked(p, e.q, bound);
      if (active !== z) return;
      if (!srcs.length) return false;
      const src = srcs[0],
        body = squeeze(src.snippet).slice(0, 420);
      render(z, {
        mode: bound && src.structured ? 'record' : 'source',
        src,
        text:
          bound && src.structured
            ? Hub.recordAnswer([src], Hub.language(e.q))
                .replaceAll('**', '')
                .replace(/\s*\[1\]/g, '')
                .trim()
            : body,
      });
      return true;
    };
    if (paint()) return;
    if (Image11.offline()) {
      box.hidden = false;
      box.innerHTML = `<p dir="auto" role="status">${E(T('Offline preview'))}</p>`;
      return;
    }
    const wait = () => {
      if (active !== z) return;
      if (paint()) return;
      if (!z.busy) {
        z.busy = true;
        const ok =
          Object.values(p.general || {}).some((s) => s === 'loading') ||
          (p.sections && [...p.sections.values()].some((x) => x.state === 'loading'));
        z.busy = false;
        if (!ok) {
          box.hidden = false;
          box.innerHTML = `<p dir="auto" role="status">${E(T('No verified excerpt is available yet'))}</p>`;
          box.dataset.state = 'empty';
          return;
        }
      }
      z.timer = setTimeout(wait, 320);
    };
    wait();
  }
  function refresh(e) {
    if (active?.e === e) void start(e);
  }
  return { start, leave, refresh };
})();
