/* --- modules/app/19-media.js --- */
const Video11 = (() => {
  'use strict';
  const root = $('#vd11');
  const S = ImageSources11;
  const E = esc;
  const L = L11;

  const CATS = [
    {
      id: 'general',
      ar: 'فيديوهات عامة',
      en: 'General Videos',
      seedAr: 'الذكاء الاصطناعي',
      seedEn: 'Artificial intelligence',
      ytModAr: '',
      ytModEn: '',
      pal: ['#0f2942', '#1d6fa5', '#38bdf8'],
    },
    {
      id: 'history',
      ar: 'أرشيف وتاريخ',
      en: 'Archive & History',
      seedAr: 'تاريخ الحضارات',
      seedEn: 'World history archive',
      ytModAr: 'وثائقي تاريخ أرشيف',
      ytModEn: 'history archive documentary',
      pal: ['#3b2618', '#854d27', '#eab308'],
    },
    {
      id: 'science',
      ar: 'علوم وفضاء وطبيعة',
      en: 'Science, Space & Nature',
      seedAr: 'الفضاء والكواكب',
      seedEn: 'Space & nature',
      ytModAr: 'علوم فضاء طبيعة',
      ytModEn: 'science space nature',
      pal: ['#091e3a', '#1e3a8a', '#2dd4bf'],
    },
    {
      id: 'education',
      ar: 'تعليم ومحاضرات',
      en: 'Education & Lectures',
      seedAr: 'تعلّم البرمجة والعلوم',
      seedEn: 'Science & coding lectures',
      ytModAr: 'شرح محاضرة تعليم',
      ytModEn: 'lecture tutorial course',
      pal: ['#122b24', '#0f766e', '#6ee7b7'],
    },
    {
      id: 'animation',
      ar: 'رسوم متحركة وأنيميشن',
      en: 'Animation & Cartoons',
      seedAr: 'رسوم متحركة كلاسيكية',
      seedEn: 'Open movie animation',
      ytModAr: 'رسوم متحركة انيميشن كرتون',
      ytModEn: 'animation short film cartoon',
      pal: ['#2e1546', '#7e22ce', '#f472b6'],
    },
    {
      id: 'culture',
      ar: 'فن وثقافة وأماكن',
      en: 'Art, Culture & Places',
      seedAr: 'معالم القاهرة والعالم',
      seedEn: 'World architecture & culture',
      ytModAr: 'ثقافة فن سياحة معالم',
      ytModEn: 'culture architecture travel',
      pal: ['#3b1728', '#9d174d', '#fb923c'],
    },
    {
      id: 'shorts',
      ar: 'لقطات قصيرة وخلفيات متحركة',
      en: 'Short Clips & Motion',
      seedAr: 'لقطات طبيعة متحركة',
      seedEn: 'Nature timelapse loop',
      ytModAr: 'مقاطع قصيرة لقطات طبيعة',
      ytModEn: 'short clip timelapse footage',
      pal: ['#112233', '#0369a1', '#a78bfa'],
    },
  ];
  const byCat = (id) => CATS.find((c) => c.id === id);

  const I = (k) => Glyph11.svg(k, 'video');

  function catSvg(cat, idx) {
    const [c1, c2, c3] = cat.pal;
    const shapes = [
      `<circle cx="310" cy="80" r="68" fill="${c3}" opacity=".18"/><polygon points="292,54 338,80 292,106" fill="#fff" opacity=".88"/>`,
      `<rect x="255" y="34" width="110" height="88" rx="10" stroke="${c3}" stroke-width="2.5" opacity=".45"/><path d="M265 104h90M265 52h90" stroke="#fff" opacity=".35" stroke-width="2"/>`,
      `<circle cx="315" cy="78" r="36" fill="${c3}" opacity=".28"/><ellipse cx="315" cy="78" rx="74" ry="22" transform="rotate(-22 315 78)" stroke="#fff" stroke-width="2" opacity=".6"/>`,
      `<path d="m260 72 55-26 55 26-55 26z" fill="${c3}" opacity=".32"/><path d="M282 86v26c18 12 48 12 66 0V86" stroke="#fff" stroke-width="2.2" opacity=".7"/>`,
      `<circle cx="295" cy="78" r="32" fill="${c3}" opacity=".35"/><circle cx="332" cy="72" r="24" fill="#fff" opacity=".24"/>`,
      `<path d="M260 124V68l26-22 26 22v56M318 124V54l24-16 24 16v70" stroke="#fff" stroke-width="2.2" opacity=".55"/>`,
      `<rect x="275" y="34" width="72" height="102" rx="14" stroke="#fff" stroke-width="2.2" opacity=".65"/><polygon points="304,72 324,85 304,98" fill="${c3}"/>`,
    ][idx % 7];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".6" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><rect width="400" height="180" fill="url(#g)"/>${shapes}</svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function href(q = '', cat = '') {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    p.set('tab', 'videos');
    if (cat && byCat(cat)) p.set('vcat', cat);
    return '#/search?' + p;
  }

  function search(q, cat = state?.cat || '') {
    q = String(q || '')
      .trim()
      .slice(0, 4000);
    if (!q) return;
    setRecent([q, ...getRecent().filter((v) => v !== q)]);
    const h = href(q, cat);
    if (CoreRoute.hash === h) window.scrollTo({ top: 0 });
    else CoreRoute.hash = h;
  }

  // External CORS-verified Video Adapters (S1..S6)
  async function fetchJson(u, signal, ms = 9000) {
    return ProxyPool11.getJson(u, signal, { ms, ttl: 300000 });
  }

  async function s1Sepia(termObj, opts, signal) {
    const q = opts.ar ? termObj.orig : opts.mod ? termObj.en + ' ' + opts.mod : termObj.en;
    const u = new URL('https://sepiasearch.org/api/v1/search/videos');
    u.searchParams.set('search', q);
    u.searchParams.set('count', String(opts.count || 12));
    u.searchParams.set('start', String(opts.start || 0));
    u.searchParams.set('nsfw', 'false');
    if (opts.ar && termObj.lc === 'ar') u.searchParams.append('languageOneOf[]', 'ar');
    if (opts.durationMax) u.searchParams.set('durationMax', String(opts.durationMax));
    const d = await fetchJson(u.href, signal);
    return (d.data || [])
      .filter((v) => !v.nsfw && v.embedUrl && v.url)
      .map((v) => ({
        title: S.plain(v.name),
        thumb: S.safe(v.thumbnailUrl || v.previewUrl),
        page: S.safe(v.url),
        embed: S.safe(v.embedUrl),
        author: S.plain(v.account?.displayName || v.channel?.displayName || v.instance?.host || ''),
        duration: ProxyPool11.fmtDurSec(v.duration),
        views: v.views > 0 ? Number(v.views).toLocaleString() : '',
        stamp: String(v.publishedAt || '').slice(0, 10),
        description: S.plain(v.truncatedDescription || v.description || ''),
        via: 'SepiaSearch · ' + (v.instance?.host || 'PeerTube'),
        kind: 'iframe',
      }));
  }

  async function s2PeerTube(host, termObj, opts, signal) {
    const q = opts.mod ? termObj.en + ' ' + opts.mod : termObj.en;
    const u = S.endpoint(`https://${host}/api/v1/search/videos`, {
      search: q,
      count: opts.count || 10,
      start: opts.start || 0,
      nsfw: 'false',
    });
    const d = await fetchJson(u, signal);
    return (d.data || [])
      .filter((v) => !v.nsfw)
      .map((v) => ({
        title: S.plain(v.name),
        thumb: S.safe(v.thumbnailPath ? `https://${host}${v.thumbnailPath}` : v.thumbnailUrl),
        page: S.safe(v.url || `https://${host}/w/${v.shortUUID || v.uuid}`),
        embed: S.safe(v.embedPath ? `https://${host}${v.embedPath}` : v.embedUrl),
        author: S.plain(v.account?.displayName || v.channel?.displayName || host),
        duration: ProxyPool11.fmtDurSec(v.duration),
        views: v.views > 0 ? Number(v.views).toLocaleString() : '',
        stamp: String(v.publishedAt || '').slice(0, 10),
        description: S.plain(v.truncatedDescription || v.description || ''),
        via: host,
        kind: 'iframe',
      }))
      .filter((v) => v.thumb && v.embed);
  }

  async function s3Dailymotion(termObj, opts, signal) {
    const q =
      opts.ar && termObj.lc === 'ar'
        ? termObj.orig
        : opts.mod
          ? termObj.en + ' ' + opts.mod
          : termObj.en;
    const u = S.endpoint('https://api.dailymotion.com/videos', {
      search: q,
      fields:
        'id,title,thumbnail_480_url,url,embed_url,duration,owner.screenname,views_total,allow_embed',
      limit: opts.count || 10,
      page: opts.page || 1,
      family_filter: 'true',
      ...(opts.channel ? { channel: opts.channel } : {}),
      ...(opts.shorter_than ? { shorter_than: opts.shorter_than } : {}),
      ...(opts.ar && termObj.lc === 'ar' ? { languages: 'ar' } : {}),
    });
    const d = await fetchJson(u, signal);
    return (d.list || [])
      .filter((v) => v.allow_embed !== false && v.embed_url)
      .map((v) => ({
        title: S.plain(v.title),
        thumb: S.safe(v.thumbnail_480_url),
        page: S.safe(v.url),
        embed: S.safe(v.embed_url),
        author: S.plain(v['owner.screenname'] || 'Dailymotion'),
        duration: ProxyPool11.fmtDurSec(v.duration),
        views: v.views_total > 0 ? Number(v.views_total).toLocaleString() : '',
        stamp: '',
        description: '',
        via: 'Dailymotion',
        kind: 'iframe',
      }));
  }

  async function s4Archive(termObj, opts, signal) {
    const clean = termObj.en.replace(/[^\p{L}\d\s-]/gu, ' ').trim() || 'documentary';
    const coll = opts.collections?.length
      ? ' AND (' + opts.collections.map((c) => 'collection:' + c).join(' OR ') + ')'
      : '';
    const extra = opts.mod ? ' ' + opts.mod : '';
    const u = new URL('https://archive.org/advancedsearch.php');
    u.searchParams.set('q', `(${clean}${extra}) AND mediatype:movies${coll}`);
    for (const f of ['identifier', 'title', 'creator', 'description', 'date'])
      u.searchParams.append('fl[]', f);
    u.searchParams.set('rows', String(opts.count || 10));
    u.searchParams.set('page', String(opts.page || 1));
    u.searchParams.set('output', 'json');
    const d = (await fetchJson(u.href, signal, 11000)).response;
    return (d?.docs || []).map((v) => ({
      title: S.plain(v.title || v.identifier),
      thumb: 'https://archive.org/services/img/' + encodeURIComponent(v.identifier),
      page: 'https://archive.org/details/' + encodeURIComponent(v.identifier),
      embed: 'https://archive.org/embed/' + encodeURIComponent(v.identifier),
      archiveId: v.identifier,
      author: S.plain(Array.isArray(v.creator) ? v.creator[0] : v.creator || 'Internet Archive'),
      duration: '',
      views: '',
      stamp: String(v.date || '').slice(0, 10),
      description: S.plain(Array.isArray(v.description) ? v.description[0] : v.description || ''),
      via: 'Internet Archive',
      kind: 'archive',
    }));
  }

  async function s5Commons(termObj, opts, signal) {
    const baseQ = opts.useOrig && termObj.lc === 'ar' ? termObj.orig : termObj.en;
    const q = (baseQ + (opts.mod ? ' ' + opts.mod : '') + ' filetype:video').trim();
    const u = S.endpoint('https://commons.wikimedia.org/w/api.php', {
      action: 'query',
      format: 'json',
      formatversion: 2,
      origin: '*',
      generator: 'search',
      gsrnamespace: 6,
      gsrsearch: q,
      gsrlimit: opts.count || 10,
      prop: 'imageinfo',
      iiprop: 'url|size|mime|extmetadata',
      iiurlwidth: 480,
    });
    const d = await fetchJson(u, signal);
    return (d.query?.pages || [])
      .flatMap((p) => {
        const f = p.imageinfo?.[0];
        if (!f || !/^video\/|^application\/ogg/i.test(f.mime || '')) return [];
        const m = f.extmetadata || {};
        return [
          {
            title: S.plain(p.title.replace(/^File:/i, '').replace(/\.[a-z0-9]{2,5}$/i, '')),
            thumb: S.safe(f.thumburl),
            stream: S.safe(f.url),
            page: S.safe(f.descriptionurl),
            author: S.plain(m.Artist?.value || 'Wikimedia Commons'),
            duration: '',
            views: '',
            stamp: '',
            description: S.plain(m.ImageDescription?.value || m.ObjectName?.value || ''),
            via: 'Wikimedia Commons',
            kind: 'direct',
          },
        ];
      })
      .filter((v) => v.thumb && v.stream);
  }

  async function s6Nasa(termObj, opts, signal) {
    const q = (termObj.en + (opts.mod ? ' ' + opts.mod : '')).trim();
    const u = S.endpoint('https://images-api.nasa.gov/search', {
      q,
      media_type: 'video',
      page: opts.page || 1,
      page_size: opts.count || 10,
    });
    const d = (await fetchJson(u, signal)).collection;
    return (d?.items || []).flatMap((it) => {
      const v = it.data?.[0];
      const img = (it.links || []).find((l) => l.render === 'image')?.href;
      if (!v || !img || !it.href) return [];
      return [
        {
          title: S.plain(v.title),
          thumb: S.safe(img),
          nasaAsset: encodeURI(String(it.href).replace(/^http:\/\//i, 'https://')),
          page: 'https://images.nasa.gov/details/' + encodeURIComponent(v.nasa_id),
          author: S.plain(v.center || v.secondary_creator || 'NASA'),
          duration: '',
          views: '',
          stamp: String(v.date_created || '').slice(0, 10),
          description: S.plain(v.description || ''),
          via: 'NASA Video',
          kind: 'nasa',
        },
      ];
    });
  }

  function externalPlan(catId, page = 1) {
    const start = (page - 1) * 8;
    switch (catId) {
      case 'history':
        return [
          (t) =>
            s4Archive(
              t,
              { collections: ['prelinger', 'classic_tv', 'feature_films'], page, count: 6 },
              state.ctl.signal,
            ),
          (t) => s6Nasa(t, { mod: 'history apollo', page, count: 4 }, state.ctl.signal),
          (t) => s5Commons(t, { mod: 'history', count: 4 }, state.ctl.signal),
          (t) => s1Sepia(t, { mod: 'history archive', start, count: 4 }, state.ctl.signal),
          (t) => s3Dailymotion(t, { channel: 'news', page, count: 4 }, state.ctl.signal),
        ];
      case 'science':
        return [
          (t) => s6Nasa(t, { page, count: 6 }, state.ctl.signal),
          (t) => s4Archive(t, { collections: ['nasa'], page, count: 4 }, state.ctl.signal),
          (t) => s5Commons(t, { mod: 'nature science', count: 4 }, state.ctl.signal),
          (t) => s1Sepia(t, { mod: 'nature science', start, count: 4 }, state.ctl.signal),
          (t) => s2PeerTube('tilvids.com', t, { start, count: 4 }, state.ctl.signal),
        ];
      case 'education':
        return [
          (t) => s2PeerTube('tilvids.com', t, { start, count: 5 }, state.ctl.signal),
          (t) => s1Sepia(t, { ar: true, mod: 'lecture', start, count: 5 }, state.ctl.signal),
          (t) =>
            s3Dailymotion(t, { ar: true, channel: 'school', page, count: 5 }, state.ctl.signal),
          (t) => s4Archive(t, { mod: 'lecture', page, count: 4 }, state.ctl.signal),
          (t) => s2PeerTube('framatube.org', t, { start, count: 4 }, state.ctl.signal),
        ];
      case 'animation':
        return [
          (t) =>
            s4Archive(
              t,
              {
                collections: ['classic_cartoons', 'opensource_movies'],
                mod: 'animation',
                page,
                count: 6,
              },
              state.ctl.signal,
            ),
          (t) => s5Commons(t, { mod: 'Blender open movie animation', count: 4 }, state.ctl.signal),
          (t) => s1Sepia(t, { mod: 'animation', start, count: 4 }, state.ctl.signal),
          (t) => s3Dailymotion(t, { channel: 'shortfilms', page, count: 4 }, state.ctl.signal),
          (t) =>
            s2PeerTube('peertube.tv', t, { mod: 'animation', start, count: 4 }, state.ctl.signal),
        ];
      case 'culture':
        return [
          (t) => s5Commons(t, { useOrig: true, count: 5 }, state.ctl.signal),
          (t) => s4Archive(t, { mod: 'art culture', page, count: 5 }, state.ctl.signal),
          (t) => s1Sepia(t, { mod: 'travel culture', start, count: 4 }, state.ctl.signal),
          (t) => s3Dailymotion(t, { channel: 'travel', page, count: 4 }, state.ctl.signal),
          (t) => s6Nasa(t, { mod: 'earth', page, count: 4 }, state.ctl.signal),
        ];
      case 'shorts':
        return [
          (t) => s5Commons(t, { mod: 'loop timelapse', count: 5 }, state.ctl.signal),
          (t) => s1Sepia(t, { durationMax: 45, start, count: 5 }, state.ctl.signal),
          (t) => s3Dailymotion(t, { shorter_than: 1, page, count: 5 }, state.ctl.signal),
          (t) => s6Nasa(t, { mod: 'earth timelapse', page, count: 4 }, state.ctl.signal),
          (t) => s4Archive(t, { mod: 'stock footage', page, count: 4 }, state.ctl.signal),
        ];
      default:
        return [
          (t) => s1Sepia(t, { ar: true, start, count: 5 }, state.ctl.signal),
          (t) => s3Dailymotion(t, { ar: true, page, count: 5 }, state.ctl.signal),
          (t) => s5Commons(t, { useOrig: true, count: 4 }, state.ctl.signal),
          (t) =>
            s4Archive(t, { collections: ['opensource_movies'], page, count: 4 }, state.ctl.signal),
          (t) => s2PeerTube('peertube.tv', t, { start, count: 4 }, state.ctl.signal),
        ];
    }
  }

  let state = null;
  const savedDocs = new Map();

  function getDoc(q, cat) {
    const k = [lang, q, cat].join('\x02');
    if (!savedDocs.has(k)) {
      if (savedDocs.size >= 6) savedDocs.delete(savedDocs.keys().next().value);
      savedDocs.set(k, { y: 0, idx: 0, rails: new Map(), watch: null });
    }
    return savedDocs.get(k);
  }

  function snapshot() {
    if (!state) return;
    if (!state.doc.watch) state.doc.y = scrollY;
    for (const r of state.rails) {
      if (r.list) r.data.x = r.list.scrollLeft;
    }
  }

  function leave() {
    if (!state) return;
    state.ctl.abort();
    for (const o of state.observers) o.disconnect();
    state = null;
    root.hidden = true;
    root.replaceChildren();
    document.body.classList.remove('vd-on', 'im-first');
    root.classList.remove('im-home');
  }

  async function resolvePlayable(item, signal) {
    if (item.stream || (item.embed && item.kind !== 'archive')) return item;
    if (item.kind === 'nasa' && item.nasaAsset) {
      try {
        const arr = await fetchJson(item.nasaAsset, signal, 7500);
        const mp4 = (Array.isArray(arr) ? arr : []).find((u) =>
          /~medium\.mp4$|~large\.mp4$|\.mp4$/i.test(u),
        );
        if (mp4) item.stream = encodeURI(String(mp4).replace(/^http:\/\//i, 'https://'));
      } catch {}
    } else if (item.kind === 'archive' && item.archiveId) {
      try {
        const md = await fetchJson(
          'https://archive.org/metadata/' + encodeURIComponent(item.archiveId),
          signal,
          7500,
        );
        const file = (md.files || []).find(
          (f) => /\.(mp4|webm|ogv)$/i.test(f.name || '') && !/ia_thumb/i.test(f.name || ''),
        );
        if (file?.name) {
          item.stream = `https://archive.org/download/${encodeURIComponent(item.archiveId)}/${encodeURI(file.name)}`;
        }
      } catch {}
    }
    return item;
  }

  function renderWatchPage(item, railItems) {
    if (!state) return;
    const c = state;
    c.doc.watch = { item, railItems };
    const scene = $('#cs-scene');
    if ($('#vd-deck-slot')?.contains(scene)) {
      root.dataset.hadScene = '1';
    }
    window.scrollTo({ top: 0, behavior: 'instant' });

    const related = (railItems || []).filter((v) => v.page !== item.page).slice(0, 8);
    root.innerHTML = `
      <div class="vd-watch im-wrap">
        <div class="vd-watchbar">
          <button type="button" class="im-btn vd-backbtn" id="vd-watch-back">${I('back')}<span>${E(L('رجوع إلى نتائج الفيديو', 'Back to video results'))}</span></button>
          <span class="vd-via-pill" dir="ltr">${E(item.via)}</span>
        </div>
        <div class="vd-player-shell" id="vd-player-box">
          <div class="vd-player-loading">${E(L('جارٍ تجهيز المشغّل…', 'Preparing video player…'))}</div>
        </div>
        <div class="vd-meta-panel">
          <h1 dir="auto">${E(item.title)}</h1>
          <div class="vd-submeta">
            ${item.author ? `<span dir="auto"><b>${E(item.author)}</b></span>` : ''}
            ${item.duration ? `<span dir="ltr">${E(item.duration)}</span>` : ''}
            ${item.views ? `<span dir="auto">${E(item.views)} ${E(L('مشاهدة', 'views'))}</span>` : ''}
            ${item.stamp ? `<span dir="ltr">${E(item.stamp)}</span>` : ''}
          </div>
          ${item.description ? `<p class="vd-desc" dir="auto">${E(item.description)}</p>` : ''}
          <div class="vd-actions">
            <a class="im-primary" href="${E(item.page)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('انتقل إلى المصدر الأصلي', 'Open on source site'))}</span></a>
            <button type="button" class="im-btn" id="vd-copy-link">${I('copy')}<span>${E(L('نسخ الرابط', 'Copy link'))}</span></button>
            <button type="button" class="im-btn" id="vd-back-2">${I('back')}<span>${E(L('رجوع', 'Back'))}</span></button>
          </div>
          <p role="status" id="vd-watch-note" class="im-rstatus"></p>
        </div>
        ${
          related.length
            ? `
          <section class="vd-related">
            <h2>${E(L('فيديوهات ذات صلة', 'Related videos'))}</h2>
            <div class="vd-rel-grid">
              ${related
                .map(
                  (rv, idx) => `
                <button type="button" class="vd-card" data-rel-idx="${idx}">
                  <span class="vd-thumb">
                    <img loading="lazy" src="${E(rv.thumb || '')}" alt="" referrerpolicy="no-referrer">
                    <span class="vd-playbadge">${I('play')}</span>
                    ${rv.duration ? `<time dir="ltr">${E(rv.duration)}</time>` : ''}
                  </span>
                  <span class="vd-card-body">
                    <small dir="ltr">${E(rv.via)}</small>
                    <b dir="auto">${E(rv.title)}</b>
                    ${rv.author ? `<em dir="auto">${E(rv.author)}</em>` : ''}
                  </span>
                </button>
              `,
                )
                .join('')}
            </div>
          </section>`
            : ''
        }
      </div>`;

    const closeWatch = () => {
      c.doc.watch = null;
      if (c.onRestoreDeck) c.onRestoreDeck();
    };
    $('#vd-watch-back').onclick = closeWatch;
    $('#vd-back-2').onclick = closeWatch;
    $('#vd-copy-link').onclick = async () => {
      try {
        await navigator.clipboard.writeText(item.page);
        $('#vd-watch-note').textContent = L('تم نسخ الرابط', 'Link copied');
      } catch {
        $('#vd-watch-note').textContent = item.page;
      }
    };
    root.querySelectorAll('[data-rel-idx]').forEach((btn) => {
      btn.onclick = () => renderWatchPage(related[Number(btn.dataset.relIdx)], railItems);
    });

    void (async () => {
      await resolvePlayable(item, c.ctl.signal);
      if (c.ctl.signal.aborted || !$('#vd-player-box')) return;
      const box = $('#vd-player-box');
      const canAuto = CoreUserPrefs.shouldAutoplayVideo();
      if (item.stream) {
        box.innerHTML = `<video controls ${canAuto ? 'autoplay ' : ''}playsinline poster="${E(item.thumb || '')}" src="${E(item.stream)}"></video>`;
      } else if (item.embed) {
        const sep = item.embed.includes('?') ? '&' : '?';
        const src =
          item.kind === 'yt'
            ? `${item.embed}${sep}autoplay=${canAuto ? '1' : '0'}&rel=0`
            : item.embed;
        box.innerHTML = `<iframe src="${E(src)}" title="${E(item.title)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="no-referrer"></iframe>`;
      } else {
        box.innerHTML = `<div class="vd-player-fallback"><img src="${E(item.thumb || '')}" alt=""><a class="im-primary" href="${E(item.page)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('مشاهدة على الموقع الأصلي', 'Watch on source site'))}</span></a></div>`;
      }
    })();
  }

  function buildRail(c, parent, catObj, { lead = false, grid = false } = {}) {
    const key = lead ? 'lead' : catObj.id;
    let d = c.doc.rails.get(key);
    if (!d) {
      d = { items: [], seen: new Set(), ytPool: null, ytIdx: 0, extPage: 1, stage: 0, x: 0 };
      c.doc.rails.set(key, d);
    }
    const idxNum = CATS.findIndex((x) => x.id === catObj.id) + 1;
    const el = document.createElement('section');
    el.className = 'im-rail vd-rail' + (lead ? ' im-lead' : '') + (grid ? ' im-wide' : '');
    const title = L(catObj.ar, catObj.en);
    el.innerHTML = `
      <div class="im-rhead">
        <div>
          <span class="im-kicker" dir="ltr">${lead && !c.cat ? '01 / GENERAL VIDEO' : String(idxNum).padStart(2, '0') + ' / CATEGORY'}</span>
          <h${lead ? '2' : '3'}>${E(title)}</h${lead ? '2' : '3'}>
        </div>
        <div class="im-rtools">
          ${!grid && !lead ? `<a class="im-alllink" href="${E(href(c.uq, catObj.id))}">${E(L('عرض القسم', 'Open'))}</a>` : ''}
          ${!grid ? `<button type="button" class="im-ic" data-vact="prev" aria-label="${E(L('السابق', 'Previous'))}">${I('left')}</button><button type="button" class="im-ic" data-vact="next" aria-label="${E(L('التالي', 'Next'))}">${I('right')}</button>` : ''}
        </div>
      </div>
      <div class="im-rlist vd-rlist" ${!grid ? 'tabindex="0"' : ''} role="list" aria-label="${E(title)}"></div>
      <div class="im-rfoot">
        <small class="im-rstatus" role="status"></small>
        <button type="button" class="im-rmore" data-vact="more">${E(L('عرض المزيد', 'Load more'))}</button>
      </div>`;
    parent.append(el);

    const list = el.querySelector('.vd-rlist');
    const status = el.querySelector('.im-rstatus');
    const more = el.querySelector('.im-rmore');
    const r = { el, list, data: d, busy: false };
    c.rails.add(r);
    let drawn = 0;

    function pushUnique(arr) {
      let added = 0;
      for (const it of arr) {
        const k = it.videoId || it.page;
        if (!k || d.seen.has(k) || !it.title) continue;
        d.seen.add(k);
        d.items.push(it);
        added++;
      }
      return added;
    }

    function paintCards() {
      const frag = document.createDocumentFragment();
      while (drawn < d.items.length) {
        const i = drawn++;
        const v = d.items[i];
        const wrap = document.createElement('div');
        wrap.className = 'im-entry vd-entry';
        wrap.setAttribute('role', 'listitem');
        wrap.innerHTML = `
          <button type="button" class="vd-card" data-vi="${i}">
            <span class="vd-thumb">
              <img ${i > 4 ? 'loading="lazy"' : ''} src="${E(v.thumb || catSvg(catObj, i))}" alt="" referrerpolicy="no-referrer">
              <span class="vd-playbadge">${I('play')}</span>
              ${v.duration ? `<time dir="ltr">${E(v.duration)}</time>` : ''}
            </span>
            <span class="vd-card-body">
              <small dir="ltr">${E(v.via)}</small>
              <b dir="auto">${E(v.title)}</b>
              ${v.author ? `<em dir="auto">${E(v.author)}</em>` : ''}
            </span>
          </button>`;
        const im = wrap.querySelector('img');
        im.onerror = () => {
          im.onerror = null;
          im.src = catSvg(catObj, i);
        };
        frag.append(wrap);
      }
      list.append(frag);
    }

    function syncUi() {
      const n = d.items.length;
      list.classList.toggle('im-skeleton', !n && r.busy);
      const vias = [...new Set(d.items.map((x) => x.via.split(' · ')[0]))].join(' · ');
      status.textContent = r.busy
        ? L('جارٍ جلب الفيديوهات…', 'Loading videos…')
        : n
          ? vias
          : L('لا توجد فيديوهات مطابقة حاليًا.', 'No matching videos yet.');
      more.hidden = r.busy || n >= 90;
    }

    async function loadMore() {
      if (r.busy || c.ctl.signal.aborted) return;
      r.busy = true;
      syncUi();
      try {
        const terms = await (c.termsPromise || (c.termsPromise = S.terms(c.q, c.ctl.signal)));
        if (c.ctl.signal.aborted) return;
        const ytQuery = (c.q + ' ' + (terms.lc === 'ar' ? catObj.ytModAr : catObj.ytModEn)).trim();

        // Exact mixing rule:
        // Stage 0: First 6 items from YouTube (via 5-proxy race) + initial 6 from External providers
        // Stage 1+: Continue YouTube + next External providers batch!
        if (!d.ytPool) {
          const [ytRes, extRes] = await Promise.allSettled([
            typeof CORE_SERVICE_ADAPTERS !== 'undefined' && CORE_SERVICE_ADAPTERS.youtube
              ? CORE_SERVICE_ADAPTERS.youtube
                  .run({
                    query: ytQuery,
                    locale: typeof lang !== 'undefined' ? lang : 'en',
                    signal: c.ctl.signal,
                    fallbackExec: (sig) => ProxyPool11.scrapeYouTube(ytQuery, sig),
                  })
                  .then((r) => (r.ok && Array.isArray(r.data) ? r.data : []))
              : ProxyPool11.scrapeYouTube(ytQuery, c.ctl.signal),
            (async () => {
              const fns = externalPlan(catObj.id, d.extPage++);
              const settled = await Promise.allSettled(fns.slice(0, 3).map((fn) => fn(terms)));
              return settled.flatMap((x) => (x.status === 'fulfilled' ? x.value : []));
            })(),
          ]);
          d.ytPool = ytRes.status === 'fulfilled' ? ytRes.value : [];
          const firstYt = d.ytPool.slice(0, 6);
          d.ytIdx = firstYt.length;
          pushUnique(firstYt);
          if (extRes.status === 'fulfilled') pushUnique(extRes.value.slice(0, 6));
          // And append next 6 YouTube right after external so scrolling immediately reveals more YouTube!
          const moreYt = d.ytPool.slice(d.ytIdx, d.ytIdx + 6);
          d.ytIdx += moreYt.length;
          pushUnique(moreYt);
        } else {
          if (d.ytIdx < d.ytPool.length) {
            const slice = d.ytPool.slice(d.ytIdx, d.ytIdx + 8);
            d.ytIdx += slice.length;
            pushUnique(slice);
          }
          const fns = externalPlan(catObj.id, d.extPage++);
          const settled = await Promise.allSettled(fns.map((fn) => fn(terms)));
          pushUnique(settled.flatMap((x) => (x.status === 'fulfilled' ? x.value : [])).slice(0, 8));
        }
        if (!c.ctl.signal.aborted) paintCards();
      } catch {
      } finally {
        r.busy = false;
        if (!c.ctl.signal.aborted && el.isConnected) syncUi();
      }
    }

    paintCards();
    syncUi();
    requestAnimationFrame(() => {
      if (d.x) list.scrollLeft = d.x;
    });

    el.onclick = (ev) => {
      const b = ev.target.closest('[data-vi],[data-vact]');
      if (!b) return;
      if (b.hasAttribute('data-vi')) {
        snapshot();
        renderWatchPage(d.items[Number(b.dataset.vi)], d.items);
        return;
      }
      const act = b.dataset.vact;
      if (act === 'more') {
        void loadMore();
        return;
      }
      const dir = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
      const step = (act === 'prev' ? -1 : 1) * dir;
      list.scrollBy({ left: step * Math.max(220, list.clientWidth * 0.8), behavior: 'smooth' });
      if (act === 'next' && list.scrollWidth - list.clientWidth - Math.abs(list.scrollLeft) < 220)
        void loadMore();
    };
    list.addEventListener(
      'scroll',
      () => {
        if (
          list.scrollWidth - list.clientWidth - Math.abs(list.scrollLeft) < 180 &&
          !r.busy &&
          d.ytPool &&
          d.items.length < 70
        ) {
          void loadMore();
        }
      },
      { passive: true },
    );

    if (!d.items.length) {
      if (lead || grid) void loadMore();
      else if ('IntersectionObserver' in window) {
        const ob = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              ob.disconnect();
              void loadMore();
            }
          },
          { rootMargin: '220px 0px' },
        );
        ob.observe(el);
        c.observers.push(ob);
      } else void loadMore();
    }
  }

  const appsBtn = () =>
    `<button type="button" class="im-btn im-apps" data-imapps>${I('grid')}<span>${E(X11('Apps'))}</span></button>`;
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-imapps]')) setLauncher(true);
  });
  function renderLanding() {
    let idx = 0;
    const mosaic = [3, 1, 2, 1]
      .map(
        (cnt) =>
          `<div class="im-mosaic row-${cnt}">${Array.from({ length: cnt }, () => {
            const i = idx++,
              cat = CATS[i];
            return `<a class="im-plate" href="${E(href('', cat.id))}" aria-label="${E(cat.ar + ' · ' + cat.en)}"><span class="im-art" style="background-image:url('${ART11['vd_' + cat.id] || catSvg(cat, i)}')" aria-hidden="true"></span><span class="plate-index" dir="ltr">${String(i + 1).padStart(2, '0')} <i></i></span><span class="plate-out" aria-hidden="true">${I('out')}</span><span class="plate-names"><b dir="rtl" lang="ar">${E(cat.ar)}</b><small dir="ltr" lang="en">${E(cat.en)}</small></span></a>`;
          }).join('')}</div>`,
      )
      .join('');
    const rec = getRecent()
        .filter((v) => typeof v === 'string')
        .slice(0, 4),
      sg = CATS.slice(0, 4),
      seedOf = (ct) => (lang === 'ar' ? ct.seedAr : ct.seedEn);
    root.innerHTML = `<div class="im-landing"><div class="im-topbar"><a href="#/" class="im-monogram" aria-label="Core"><b>Core</b><i>/</i><span>VIDEO</span></a><div>${Image11.langField()}${appsBtn()}</div></div><div class="im-wrap"><section class="im-hero"><div class="im-hero-art" aria-hidden="true"></div><div class="im-hero-inner"><span class="im-eyebrow"><i></i> ${E(X11('Video library'))}</span><h1 dir="ltr">Core <em>Video</em><span>.</span></h1><form id="vd-home-form" class="im-search" role="search" autocomplete="off"><button type="submit" title="${E(X11('Search'))}" aria-label="${E(X11('Search'))}">${I('search')}</button><input id="vd-home-q" maxlength="4000" type="search" autocomplete="off" dir="auto" enterkeyhint="search" aria-label="${E(X11('Search videos…'))}" placeholder="${E(X11('Search videos…'))}"><button type="button" id="vd-home-mic" title="${E(X11('Voice search'))}" aria-label="${E(X11('Voice search'))}">${I('mic')}</button></form><div class="im-chips"><small>${E(X11('Suggestions'))}</small>${sg.map((ct) => `<a href="${E(href(seedOf(ct), ct.id))}">${I('video')}<bdi>${E(seedOf(ct))}</bdi></a>`).join('')}</div><div class="im-recent">${I('clock')}<span>${E(X11('Recent'))}</span>${rec.length ? rec.map((v) => `<a href="${E(href(v))}"><bdi>${E(v)}</bdi></a>`).join('') : `<small>${E(X11('No recent searches'))}</small>`}</div></div></section><section class="im-catalog"><div class="im-sectionhead"><div><span class="im-eyebrow" dir="ltr"><i></i> VIDEO INDEX</span><h2>${E(X11('Explore categories'))}</h2></div><span class="im-count" dir="ltr">01 — ${String(CATS.length).padStart(2, '0')}</span></div>${mosaic}</section><div class="im-footer"><span dir="ltr">Core Video</span><div><a href="#/">${E(X11('All'))}</a><a href="#/search?tab=categories">${E(X11('Categories'))}</a></div></div></div></div>`;
    $('#vd-home-form').onsubmit = (e) => {
      e.preventDefault();
      search($('#vd-home-q').value, '');
    };
    $('#vd-home-mic').onclick = () => openVoice($('#vd-home-q'));
  }

  function open(entry, params, onMountDeck) {
    leave();
    const uq = (entry.q || '').trim();
    const cat = byCat(params.get('vcat'))?.id || '';
    const catObj = cat ? byCat(cat) : null;
    // A section opened without a search keeps the search bar empty; its own seed topic feeds the rails.
    const q = uq || (catObj ? (lang === 'ar' ? catObj.seedAr : catObj.seedEn) : '');
    const doc = getDoc(uq, cat);
    const c = (state = {
      q,
      uq,
      cat,
      doc,
      ctl: new AbortController(),
      rails: new Set(),
      observers: [],
      termsPromise: null,
      onRestoreDeck: null,
    });
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.hidden = false;
    document.body.classList.add('vd-on');
    document.body.classList.toggle('im-first', !uq && !cat);
    root.classList.toggle('im-home', !uq && !cat);
    document.title =
      (uq ? uq + ' · ' : catObj ? L(catObj.ar, catObj.en) + ' · ' : '') + 'Core Video';

    c.onRestoreDeck = () => open(entry, params, onMountDeck);

    if (!uq && !cat) {
      renderLanding();
      return c;
    }

    if (doc.watch) {
      renderWatchPage(doc.watch.item, doc.watch.railItems);
      return c;
    }

    root.innerHTML = `
      <div class="im-results">
        <div class="im-resultbar im-wrap"><a class="im-resultbrand" href="${href()}" dir="ltr"><i></i>Core <em>Video</em></a><div><a class="im-btn vd-backbtn" href="${E(href())}">${I('back')}<span>${E(L('رجوع', 'Back'))}</span></a>${Image11.langField()}${appsBtn()}</div></div>
        <div class="im-wrap">
          <div class="im-queryline"><h1>${E(catObj ? L(catObj.ar, catObj.en) : X11('Video results'))}</h1>${uq ? `<bdi>${E(uq)}</bdi>` : ''}</div>
          <div class="im-scopes"><a href="${E(href(uq, ''))}" ${!cat ? 'aria-current="page"' : ''}>${E(X11('All categories'))}</a>${CATS.map((ct) => `<a href="${E(href(uq, ct.id))}" ${ct.id === cat ? 'aria-current="page"' : ''}>${E(L(ct.ar, ct.en))}</a>`).join('')}</div>
          <div id="vd-lead"></div>
        </div>
        <div id="vd-deck-slot"></div>
        <div id="vd-rails" class="im-wrap"></div>
      </div>`;

    if (cat) {
      buildRail(c, $('#vd-lead'), catObj, { lead: true, grid: true });
    } else {
      buildRail(c, $('#vd-lead'), CATS[0], { lead: true });
      for (const ct of CATS.slice(1)) buildRail(c, $('#vd-rails'), ct);
    }

    if (onMountDeck) onMountDeck($('#vd-deck-slot'), c);
    return c;
  }

  return { open, leave, snapshot, search, href, current: () => state };
})();

/* ============================================================================
 * [SECTION C] CORE AUDIO SEARCH & DEDICATED LISTEN PAGE (Audio11)
 * Standard search tab (#sr-head stays visible). Strict non-music blocklist,
 * NO YouTube, dignified custom procedural SVG artwork (especially for Quran,
 * Tafsir, Hadith, Adhkar), 10 categories mosaic when empty, top slider +
 * #cs-scene search windows + 10 category sliders when searching.
 * Note: CORS-blocked/dead endpoints (A5 quranicaudio JSON API, A10 LibriVox
 * direct API, api.qurango.net DNS) are replaced seamlessly by CORS-enabled
 * equivalents (A1 MP3Quran reciters/radios including Qurango streams, A6
 * Archive librivoxaudio, etc.).
 * ============================================================================ */
const Audio11 = (() => {
  'use strict';
  const root = $('#au11');
  const S = ImageSources11;
  const E = esc;
  const L = L11;

  // Strict music/song exclusion filter across general audio/podcast/radio sources
  const MUSIC_BLOCK =
    /(?:^|\b|\s)(?:music|song|songs|singer|album|pop|rock|hip\s*hop|rap|dj|remix|dance|guitar|piano|concert|melody|soundtrack|jamendo|موسيقى|موسيقي|أغنية|اغنية|أغاني|اغاني|طرب|مهرجانات|مهرجان|غناء|مغني|مطرب|ألبوم|البوم|كليب|ريمكس|دي جي)(?:\b|\s|$)/iu;
  const isCleanAudio = (title = '', sub = '', tags = '') =>
    !MUSIC_BLOCK.test(`${title} ${sub} ${tags}`);

  const CATS = [
    {
      id: 'quran',
      ar: 'القرآن الكريم',
      en: 'Holy Quran',
      seedAr: 'سورة البقرة',
      seedEn: 'Surah Al-Baqarah',
      motif: 'mihrab',
      pal: ['#072922', '#0d5c46', '#d4af37'],
    },
    {
      id: 'books',
      ar: 'كتب صوتية',
      en: 'Audiobooks',
      seedAr: 'كتاب صوتي التاريخ والأدب',
      seedEn: 'Classic literature audiobook',
      motif: 'book',
      pal: ['#2b1d12', '#6b4423', '#eab308'],
    },
    {
      id: 'tafsir',
      ar: 'التفسير والتدبر وعلوم القرآن',
      en: 'Tafsir & Quranic Sciences',
      seedAr: 'تفسير القرآن الكريم',
      seedEn: 'Quran Tafsir',
      motif: 'lantern',
      pal: ['#0f2537', '#1e4e68', '#fbbf24'],
    },
    {
      id: 'hadith',
      ar: 'الحديث والسيرة النبوية',
      en: 'Hadith & Prophetic Seerah',
      seedAr: 'السيرة النبوية وشرح الحديث',
      seedEn: 'Prophetic Seerah & Hadith',
      motif: 'dome',
      pal: ['#142f24', '#245c43', '#e2c15a'],
    },
    {
      id: 'adhkar',
      ar: 'الأذكار والأدعية والرقية الشرعية',
      en: 'Adhkar, Duas & Ruqyah',
      seedAr: 'أذكار الصباح والمساء والرقية الشرعية',
      seedEn: 'Morning Adhkar & Ruqyah',
      motif: 'crescent',
      pal: ['#121d3b', '#273c75', '#f6d365'],
    },
    {
      id: 'lectures',
      ar: 'دروس ومحاضرات وخطب',
      en: 'Lessons, Lectures & Khutbahs',
      seedAr: 'محاضرات وخطب الجمعة',
      seedEn: 'Islamic lectures & khutbah',
      motif: 'arch',
      pal: ['#2b1c17', '#5c3d2e', '#d9a05b'],
    },
    {
      id: 'radio',
      ar: 'إذاعات مباشرة',
      en: 'Live Radio Stations',
      seedAr: 'إذاعة القرآن الكريم مباشر',
      seedEn: 'Live Quran & knowledge radio',
      motif: 'waves',
      pal: ['#0c2233', '#0a5c75', '#38bdf8'],
    },
    {
      id: 'science',
      ar: 'محاضرات علمية وتعليمية',
      en: 'Scientific & Educational Lectures',
      seedAr: 'محاضرات العلوم والتقنية',
      seedEn: 'Science & programming podcast',
      motif: 'orbit',
      pal: ['#0f172a', '#1d4ed8', '#60a5fa'],
    },
    {
      id: 'kids',
      ar: 'قصص وتربية للأطفال',
      en: 'Children Stories & Upbringing',
      seedAr: 'قصص أطفال هادفة',
      seedEn: 'Bedtime stories for children',
      motif: 'stars',
      pal: ['#241740', '#5b21b6', '#f9a8d4'],
    },
    {
      id: 'calm',
      ar: 'أصوات هادئة · مطر وبحر وغابة',
      en: 'Calm Nature Sounds',
      seedAr: 'صوت المطر والبحر والغابة',
      seedEn: 'Rain ocean forest nature sounds',
      motif: 'nature',
      pal: ['#0b2429', '#155e63', '#6ee7b7'],
    },
  ];
  const byCat = (id) => CATS.find((c) => c.id === id);

  // Dignified custom SVG cover generator (NEVER uses headphones/earbuds icons!)
  const SACRED_PALETTES = [
    ['#072922', '#0d5c46', '#d4af37'],
    ['#0c233c', '#184b78', '#e0b95b'],
    ['#261912', '#593a27', '#deb866'],
    ['#182b20', '#2d573d', '#d6b656'],
    ['#2a1621', '#5c2840', '#e3c06b'],
    ['#102630', '#1d5263', '#cfa855'],
  ];

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function dignifiedCoverSvg(catId, title = '', subtitle = '') {
    const cat = byCat(catId) || CATS[0];
    const h = hashStr(catId + '|' + title + '|' + subtitle);
    const sacred = ['quran', 'tafsir', 'hadith', 'adhkar', 'lectures'].includes(catId);
    const [c1, c2, acc] = sacred ? SACRED_PALETTES[h % SACRED_PALETTES.length] : cat.pal;
    const label = String(title || cat.ar)
      .replace(/[<>&"']/g, '')
      .slice(0, 26);
    const sub = String(subtitle || cat.ar)
      .replace(/[<>&"']/g, '')
      .slice(0, 24);

    let centerArt = '';
    if (sacred) {
      // Illuminated Islamic 8-point star + Mihrab arch (dignified & respectful)
      centerArt = `
        <rect x="18" y="18" width="264" height="264" rx="16" fill="none" stroke="${acc}" stroke-opacity=".42" stroke-width="1.5"/>
        <rect x="26" y="26" width="248" height="248" rx="12" fill="none" stroke="${acc}" stroke-opacity=".2" stroke-width="1"/>
        <path d="M92 238V122c0-34 26-60 58-74 32 14 58 40 58 74v116" fill="${acc}" fill-opacity=".08" stroke="${acc}" stroke-opacity=".55" stroke-width="1.6"/>
        <g transform="translate(150 122)">
          <rect x="-28" y="-28" width="56" height="56" fill="none" stroke="${acc}" stroke-opacity=".75" stroke-width="1.6"/>
          <rect x="-28" y="-28" width="56" height="56" transform="rotate(45)" fill="none" stroke="${acc}" stroke-opacity=".75" stroke-width="1.6"/>
          <circle r="16" fill="${acc}" fill-opacity=".18" stroke="${acc}" stroke-width="1.3"/>
        </g>`;
    } else if (catId === 'books') {
      centerArt = `
        <rect x="24" y="24" width="252" height="252" rx="14" fill="none" stroke="${acc}" stroke-opacity=".35" stroke-width="1.5"/>
        <path d="M96 92c22-8 38-4 54 8 16-12 32-16 54-8v84c-22-8-38-4-54 8-16-12-32-16-54-8zm54 8v84" fill="none" stroke="${acc}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (catId === 'radio') {
      centerArt = `
        <circle cx="150" cy="130" r="14" fill="${acc}"/>
        <circle cx="150" cy="130" r="38" fill="none" stroke="${acc}" stroke-opacity=".65" stroke-width="2"/>
        <circle cx="150" cy="130" r="64" fill="none" stroke="${acc}" stroke-opacity=".38" stroke-width="1.8"/>
        <circle cx="150" cy="130" r="90" fill="none" stroke="${acc}" stroke-opacity=".18" stroke-width="1.5"/>`;
    } else if (catId === 'calm') {
      centerArt = `
        <path d="M40 168q55-28 110 0t110 0M40 192q55-28 110 0t110 0" fill="none" stroke="${acc}" stroke-opacity=".65" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="195" cy="96" r="24" fill="${acc}" fill-opacity=".28"/>`;
    } else {
      centerArt = `
        <circle cx="150" cy="126" r="46" fill="${acc}" fill-opacity=".15" stroke="${acc}" stroke-opacity=".55" stroke-width="1.8"/>
        <ellipse cx="150" cy="126" rx="86" ry="26" transform="rotate(-24 150 126)" fill="none" stroke="${acc}" stroke-opacity=".45" stroke-width="1.6"/>`;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".58" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><rect width="300" height="300" fill="url(#ag)"/>${centerArt}<text x="150" y="216" text-anchor="middle" fill="#ffffff" font-family="Tahoma,Arial,sans-serif" font-size="15" font-weight="700">${label}</text><text x="150" y="240" text-anchor="middle" fill="${acc}" font-family="Tahoma,Arial,sans-serif" font-size="11.5" opacity=".92">${sub}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const I = (k) => Glyph11.svg(k, 'wave', 1.8);

  function href(q = '', cat = '') {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    p.set('tab', 'audio');
    if (cat && byCat(cat)) p.set('acat', cat);
    return '#/search?' + p;
  }

  function search(q, cat = state?.cat || '') {
    q = String(q || '')
      .trim()
      .slice(0, 4000);
    if (!q) return;
    setRecent([q, ...getRecent().filter((v) => v !== q)]);
    const h = href(q, cat);
    if (CoreRoute.hash === h) window.scrollTo({ top: 0 });
    else CoreRoute.hash = h;
  }

  // Cached Quran & Tafsir catalogs from MP3Quran v3 (A1)
  let suwarCache = null,
    recitersCache = null,
    tafasirCache = null,
    radiosCache = null;

  const SURAH_AR = [
    'الفاتحة',
    'البقرة',
    'آل عمران',
    'النساء',
    'المائدة',
    'الأنعام',
    'الأعراف',
    'الأنفال',
    'التوبة',
    'يونس',
    'هود',
    'يوسف',
    'الرعد',
    'إبراهيم',
    'الحجر',
    'النحل',
    'الإسراء',
    'الكهف',
    'مريم',
    'طه',
    'الأنبياء',
    'الحج',
    'المؤمنون',
    'النور',
    'الفرقان',
    'الشعراء',
    'النمل',
    'القصص',
    'العنكبوت',
    'الروم',
    'لقمان',
    'السجدة',
    'الأحزاب',
    'سبأ',
    'فاطر',
    'يس',
    'الصافات',
    'ص',
    'الزمر',
    'غافر',
    'فصلت',
    'الشورى',
    'الزخرف',
    'الدخان',
    'الجاثية',
    'الأحقاف',
    'محمد',
    'الفتح',
    'الحجرات',
    'ق',
    'الذاريات',
    'الطور',
    'النجم',
    'القمر',
    'الرحمن',
    'الواقعة',
    'الحديد',
    'المجادلة',
    'الحشر',
    'الممتحنة',
    'الصف',
    'الجمعة',
    'المنافقون',
    'التغابن',
    'الطلاق',
    'التحريم',
    'الملك',
    'القلم',
    'الحاقة',
    'المعارج',
    'نوح',
    'الجن',
    'المزمل',
    'المدثر',
    'القيامة',
    'الإنسان',
    'المرسلات',
    'النبأ',
    'النازعات',
    'عبس',
    'التكوير',
    'الانفطار',
    'المطففين',
    'الانشقاق',
    'البروج',
    'الطارق',
    'الأعلى',
    'الغاشية',
    'الفجر',
    'البلد',
    'الشمس',
    'الليل',
    'الضحى',
    'الشرح',
    'التين',
    'العلق',
    'القدر',
    'البينة',
    'الزلزلة',
    'العاديات',
    'القارعة',
    'التكاثر',
    'العصر',
    'الهمزة',
    'الفيل',
    'قريش',
    'الماعون',
    'الكوثر',
    'الكافرون',
    'النصر',
    'المسد',
    'الإخلاص',
    'الفلق',
    'الناس',
  ];

  const normAr = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/[\u064b-\u065fـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .trim();

  function matchSurahNum(q) {
    const nq = normAr(q);
    for (let i = 0; i < SURAH_AR.length; i++) {
      const sn = normAr(SURAH_AR[i]);
      if (
        sn.length >= 2 &&
        (nq.includes('سوره ' + sn) || nq === sn || (sn.length >= 4 && nq.includes(sn)))
      ) {
        return i + 1;
      }
    }
    const enMap = {
      fatiha: 1,
      baqara: 2,
      baqarah: 2,
      imran: 3,
      kahf: 18,
      maryam: 19,
      yasin: 36,
      yaseen: 36,
      rahman: 55,
      waqiah: 56,
      mulk: 67,
      ikhlas: 112,
      falaq: 113,
      nas: 114,
    };
    for (const [k, num] of Object.entries(enMap)) {
      if (nq.includes(k)) return num;
    }
    return 0;
  }

  // [A1] MP3Quran Reciters & Surahs
  async function a1Quran(q, signal, page = 1) {
    if (!recitersCache) {
      const d = await ProxyPool11.getJson(
        'https://www.mp3quran.net/api/v3/reciters?language=ar',
        signal,
        { ttl: 3600000, ms: 9000 },
      );
      recitersCache = d.reciters || [];
    }
    if (!suwarCache) {
      try {
        const d = await ProxyPool11.getJson(
          'https://www.mp3quran.net/api/v3/suwar?language=ar',
          signal,
          { ttl: 3600000, ms: 7000 },
        );
        suwarCache = d.suwar || [];
      } catch {
        suwarCache = [];
      }
    }
    const nq = normAr(q);
    const sNum = matchSurahNum(q) || 1;
    const sPad = String(sNum).padStart(3, '0');
    const sName = 'سورة ' + (SURAH_AR[sNum - 1] || 'الفاتحة');
    const matchedReciters = recitersCache.filter(
      (r) =>
        nq &&
        normAr(r.name)
          .split(/\s+/)
          .some((w) => w.length > 3 && nq.includes(w)),
    );
    const pool = matchedReciters.length ? matchedReciters : recitersCache;
    const start = (page - 1) * 10;
    const out = [];

    if (matchedReciters.length === 1 && !matchSurahNum(q)) {
      // User searched for a specific reciter: return multiple surahs by that reciter!
      const rec = matchedReciters[0];
      const moshaf = rec.moshaf?.[0];
      if (moshaf?.server) {
        const list = (moshaf.surah_list || '1,2,18,36,55,56,67')
          .split(',')
          .map(Number)
          .filter(Boolean)
          .slice(start, start + 12);
        for (const sn of list) {
          const pad = String(sn).padStart(3, '0');
          const sTitle = 'سورة ' + (SURAH_AR[sn - 1] || sn);
          out.push({
            title: `${sTitle} · ${rec.name}`,
            author: rec.name + (moshaf.name ? ' · ' + moshaf.name : ''),
            stream: `${moshaf.server.replace(/\/?$/, '/')}${pad}.mp3`,
            page: 'https://www.mp3quran.net/ar',
            thumb: dignifiedCoverSvg('quran', sTitle, rec.name),
            via: 'MP3Quran',
            cat: 'quran',
          });
        }
        return out;
      }
    }

    for (const rec of pool.slice(start, start + 10)) {
      const moshaf =
        rec.moshaf?.find((m) => (',' + m.surah_list + ',').includes(',' + sNum + ',')) ||
        rec.moshaf?.[0];
      if (!moshaf?.server) continue;
      out.push({
        title: `${sName} · ${rec.name}`,
        author: moshaf.name || rec.name,
        stream: `${moshaf.server.replace(/\/?$/, '/')}${sPad}.mp3`,
        page: 'https://www.mp3quran.net/ar',
        thumb: dignifiedCoverSvg('quran', sName, rec.name),
        via: 'MP3Quran',
        cat: 'quran',
      });
    }
    return out;
  }

  // [A2] AlQuran Cloud + [A3] EveryAyah + [A4] Quran.com v4
  async function a234QuranExtras(q, signal) {
    const sNum = matchSurahNum(q) || 2;
    const sPad = String(sNum).padStart(3, '0');
    const sName = 'سورة ' + (SURAH_AR[sNum - 1] || 'البقرة');
    const out = [];
    try {
      const d = await ProxyPool11.getJson(
        `https://api.quran.com/api/v4/chapter_recitations/7/${sNum}`,
        signal,
        { ms: 6500 },
      );
      const f = d.audio_file;
      if (f?.audio_url) {
        out.push({
          title: `${sName} · مشاري راشد العفاسي`,
          author: 'مشاري راشد العفاسي · Quran.com',
          stream: f.audio_url,
          page: `https://quran.com/${sNum}`,
          thumb: dignifiedCoverSvg('quran', sName, 'مشاري العفاسي'),
          via: 'Quran.com',
          cat: 'quran',
        });
      }
    } catch {}
    // [A3] EveryAyah CORS-verified recitations (opening verses / Ayat al-Kursi)
    for (const [folder, rName] of [
      ['Alafasy_128kbps', 'مشاري العفاسي'],
      ['Husary_128kbps', 'محمود خليل الحصري'],
      ['Minshawy_Murattal_128kbps', 'محمد صديق المنشاوي'],
      ['Abdul_Basit_Murattal_192kbps', 'عبد الباسط عبد الصمد'],
    ]) {
      out.push({
        title: `${sName} (مطلع السورة) · ${rName}`,
        author: rName,
        stream: `https://everyayah.com/data/${folder}/${sPad}001.mp3`,
        page: 'https://everyayah.com/',
        thumb: dignifiedCoverSvg('quran', sName, rName),
        via: 'EveryAyah',
        cat: 'quran',
      });
    }
    // [A2] AlQuran Cloud Surah audio stream
    out.push({
      title: `${sName} كاملة · عبد الباسط عبد الصمد`,
      author: 'AlQuran Cloud',
      stream: `https://cdn.islamic.network/quran/audio-surah/128/ar.abdulbasitmurattal/${sNum}.mp3`,
      page: `https://alquran.cloud/surah/${sNum}`,
      thumb: dignifiedCoverSvg('quran', sName, 'عبد الباسط عبد الصمد'),
      via: 'AlQuran Cloud',
      cat: 'quran',
    });
    return out;
  }

  // [A1-Tafasir] MP3Quran Tafsir API (verified JSON structure: {tafasir: {name, soar: [{name, url, sura_id}]}})
  async function a1Tafsir(q, signal) {
    if (!tafasirCache) {
      const d = await ProxyPool11.getJson(
        'https://www.mp3quran.net/api/v3/tafasir?language=ar',
        signal,
        { ttl: 3600000, ms: 8000 },
      );
      tafasirCache = d.tafasir || [];
    }
    const book = tafasirCache[0] || { id: 1, name: 'الخلاصة من تفسير الطبري' };
    const detail = await ProxyPool11.getJson(
      `https://www.mp3quran.net/api/v3/tafsir?tafsir=${book.id}&language=ar`,
      signal,
      { ttl: 3600000, ms: 8500 },
    );
    const soar = detail?.tafasir?.soar || [];
    const sNum = matchSurahNum(q);
    const filtered = sNum ? soar.filter((x) => Number(x.sura_id) === sNum) : soar;
    return (filtered.length ? filtered : soar).slice(0, 10).map((item) => ({
      title: item.name,
      author: detail?.tafasir?.name || book.name,
      stream: item.url,
      page: 'https://www.mp3quran.net/ar/tafsir',
      thumb: dignifiedCoverSvg('tafsir', item.name, book.name),
      via: 'MP3Quran · تفسير',
      cat: 'tafsir',
    }));
  }

  // [A1-Radios + A7 Radio Browser] Live Radio Streams
  async function a1Radios(q, signal) {
    if (!radiosCache) {
      const d = await ProxyPool11.getJson(
        'https://www.mp3quran.net/api/v3/radios?language=ar',
        signal,
        { ttl: 3600000, ms: 8500 },
      );
      radiosCache = d.radios || [];
    }
    const nq = normAr(q);
    const hits = radiosCache.filter(
      (r) => !nq || normAr(r.name).includes(nq) || /اذاعه|قران|مباشر|radio|quran/i.test(nq),
    );
    return (hits.length ? hits : radiosCache)
      .slice(0, 12)
      .map((r) => ({
        title: String(r.name || '').trim(),
        author: L('بث إذاعي مباشر', 'Live Radio Stream'),
        stream: String(r.url || '').replace(/^http:\/\//i, 'https://'),
        page: 'https://www.mp3quran.net/ar/radio',
        thumb: dignifiedCoverSvg('radio', r.name, 'بث مباشر'),
        via: 'MP3Quran Radio',
        live: true,
        cat: 'radio',
      }))
      .filter((r) => r.stream);
  }

  async function a7RadioBrowser(params, catId, signal) {
    const u = S.endpoint('https://de1.api.radio-browser.info/json/stations/search', {
      hidebroken: 'true',
      order: 'clickcount',
      reverse: 'true',
      limit: params.limit || 10,
      ...params,
    });
    const arr = await ProxyPool11.getJson(u, signal, { ms: 7500 });
    return (Array.isArray(arr) ? arr : [])
      .filter(
        (st) =>
          st.url_resolved &&
          /^https:\/\//i.test(st.url_resolved) &&
          isCleanAudio(st.name, '', st.tags),
      )
      .map((st) => ({
        title: S.plain(st.name),
        author: [st.country, st.language].filter(Boolean).join(' · ') || 'Radio Browser',
        stream: st.url_resolved,
        page: S.safe(st.homepage) || 'https://www.radio-browser.info/',
        thumb: dignifiedCoverSvg(catId, st.name, st.country || 'LIVE'),
        via: 'Radio Browser',
        live: true,
        cat: catId,
      }));
  }

  // [A6] Internet Archive Audio (mediatype:audio AND NOT subject:music)
  async function a6ArchiveAudio(queryText, catId, signal, page = 1) {
    const clean = String(queryText || '')
      .replace(/[()\[\]{}:"*\\]/g, ' ')
      .trim();
    const qExpr = `(${clean}) AND mediatype:audio AND NOT subject:music AND NOT subject:songs`;
    const u = new URL('https://archive.org/advancedsearch.php');
    u.searchParams.set('q', qExpr);
    for (const f of ['identifier', 'title', 'creator', 'description', 'subject'])
      u.searchParams.append('fl[]', f);
    u.searchParams.set('rows', '10');
    u.searchParams.set('page', String(page));
    u.searchParams.set('output', 'json');
    const d = (await ProxyPool11.getJson(u.href, signal, { ms: 10500 })).response;
    return (d?.docs || [])
      .filter((v) =>
        isCleanAudio(
          v.title,
          v.creator,
          Array.isArray(v.subject) ? v.subject.join(' ') : v.subject,
        ),
      )
      .map((v) => ({
        title: S.plain(v.title || v.identifier),
        author: S.plain(Array.isArray(v.creator) ? v.creator[0] : v.creator || 'Internet Archive'),
        archiveId: v.identifier,
        embed: 'https://archive.org/embed/' + encodeURIComponent(v.identifier),
        page: 'https://archive.org/details/' + encodeURIComponent(v.identifier),
        thumb: dignifiedCoverSvg(
          catId,
          v.title || v.identifier,
          Array.isArray(v.creator) ? v.creator[0] : v.creator || 'Archive',
        ),
        description: S.plain(Array.isArray(v.description) ? v.description[0] : v.description || ''),
        via: 'Internet Archive Audio',
        cat: catId,
      }));
  }

  // [A8] iTunes Podcast Episodes (verified CORS ACAO: *)
  async function a8Podcasts(termText, catId, signal) {
    const u = S.endpoint('https://itunes.apple.com/search', {
      term: termText,
      media: 'podcast',
      entity: 'podcastEpisode',
      limit: 12,
    });
    const d = await ProxyPool11.getJson(u, signal, { ms: 8000 });
    const sacred = ['quran', 'tafsir', 'hadith', 'adhkar', 'lectures'].includes(catId);
    return (d.results || [])
      .filter(
        (r) =>
          (r.episodeUrl || r.previewUrl) &&
          isCleanAudio(r.trackName, r.collectionName, (r.genres || []).join(' ')),
      )
      .map((r) => ({
        title: S.plain(r.trackName),
        author: S.plain(r.collectionName || r.artistName || 'Podcast'),
        stream: S.safe(r.episodeUrl || r.previewUrl),
        page: S.safe(r.trackViewUrl || r.collectionViewUrl) || 'https://podcasts.apple.com/',
        thumb: sacred
          ? dignifiedCoverSvg(catId, r.trackName, r.collectionName)
          : S.safe(r.artworkUrl600 || r.artworkUrl160) ||
            dignifiedCoverSvg(catId, r.trackName, r.collectionName),
        description: S.plain(r.shortDescription || r.description || ''),
        duration: r.trackTimeMillis ? ProxyPool11.fmtDurSec(r.trackTimeMillis / 1000) : '',
        via: 'Podcasts',
        cat: catId,
      }));
  }

  // [A11] Wikimedia Commons Audio (filetype:audio, verified ACAO: *)
  async function a11CommonsAudio(termText, catId, signal) {
    const u = S.endpoint('https://commons.wikimedia.org/w/api.php', {
      action: 'query',
      format: 'json',
      formatversion: 2,
      origin: '*',
      generator: 'search',
      gsrnamespace: 6,
      gsrsearch: termText + ' filetype:audio',
      gsrlimit: 10,
      prop: 'imageinfo',
      iiprop: 'url|mime|extmetadata',
    });
    const d = await ProxyPool11.getJson(u, signal, { ms: 7500 });
    return (d.query?.pages || []).flatMap((p) => {
      const f = p.imageinfo?.[0];
      if (!f?.url || !/audio|ogg/i.test(f.mime || '')) return [];
      const cleanTitle = S.plain(p.title.replace(/^File:/i, '').replace(/\.[a-z0-9]{2,5}$/i, ''));
      if (!isCleanAudio(cleanTitle)) return [];
      return [
        {
          title: cleanTitle,
          author: S.plain(f.extmetadata?.Artist?.value || 'Wikimedia Commons'),
          stream: S.safe(f.url),
          page: S.safe(f.descriptionurl),
          thumb: dignifiedCoverSvg(catId, cleanTitle, 'Wikimedia Audio'),
          via: 'Wikimedia Commons',
          cat: catId,
        },
      ];
    });
  }

  function categoryTasks(catId, q, terms, page, signal) {
    const uq = q || (lang === 'ar' ? byCat(catId).seedAr : byCat(catId).seedEn);
    switch (catId) {
      case 'quran':
        return [
          () => a1Quran(uq, signal, page),
          () => (page === 1 ? a234QuranExtras(uq, signal) : Promise.resolve([])),
          () => a6ArchiveAudio('قرآن تلاوة ' + uq, 'quran', signal, page),
          () => (page === 1 ? a1Radios('قرآن', signal) : Promise.resolve([])),
        ];
      case 'books':
        return [
          () =>
            a6ArchiveAudio(
              `(collection:librivoxaudio OR "كتاب مسموع" OR audiobook) ${terms.en}`,
              'books',
              signal,
              page,
            ),
          () => a8Podcasts('كتاب مسموع ' + uq, 'books', signal),
          () => a11CommonsAudio('spoken ' + terms.en, 'books', signal),
        ];
      case 'tafsir':
        return [
          () => (page === 1 ? a1Tafsir(uq, signal) : Promise.resolve([])),
          () => a8Podcasts('تفسير القرآن ' + uq, 'tafsir', signal),
          () => a6ArchiveAudio('تفسير القرآن ' + uq, 'tafsir', signal, page),
          () =>
            page === 1
              ? a7RadioBrowser({ tag: 'quran', limit: 6 }, 'tafsir', signal)
              : Promise.resolve([]),
        ];
      case 'hadith':
        return [
          () => a8Podcasts('الحديث والسيرة ' + uq, 'hadith', signal),
          () => a6ArchiveAudio('(شرح الحديث OR السيرة النبوية) ' + uq, 'hadith', signal, page),
          () =>
            page === 1
              ? a7RadioBrowser({ tag: 'islam', limit: 6 }, 'hadith', signal)
              : Promise.resolve([]),
        ];
      case 'adhkar':
        return [
          () => a6ArchiveAudio('(أذكار OR دعاء OR رقية شرعية) ' + uq, 'adhkar', signal, page),
          () => a8Podcasts('أذكار وأدعية ' + uq, 'adhkar', signal),
          () => (page === 1 ? a234QuranExtras('البقرة', signal) : Promise.resolve([])),
        ];
      case 'lectures':
        return [
          () => a8Podcasts('محاضرات وخطب ' + uq, 'lectures', signal),
          () => a6ArchiveAudio('(محاضرة OR خطبة الجمعة OR دروس) ' + uq, 'lectures', signal, page),
          () =>
            page === 1
              ? a7RadioBrowser({ tag: 'islam', limit: 6 }, 'lectures', signal)
              : Promise.resolve([]),
        ];
      case 'radio':
        return [
          () => (page === 1 ? a1Radios(uq, signal) : Promise.resolve([])),
          () =>
            a7RadioBrowser(
              {
                name: terms.lc === 'ar' ? '' : terms.en,
                tag: terms.lc === 'ar' ? 'arabic' : 'talk',
                limit: 10,
              },
              'radio',
              signal,
            ),
        ];
      case 'science':
        return [
          () =>
            a8Podcasts(
              (terms.lc === 'ar' ? 'محاضرات علمية ' : 'science lecture ') + uq,
              'science',
              signal,
            ),
          () =>
            a6ArchiveAudio(
              `(science OR lecture OR education) ${terms.en}`,
              'science',
              signal,
              page,
            ),
          () =>
            page === 1
              ? a7RadioBrowser({ tag: 'education', limit: 6 }, 'science', signal)
              : Promise.resolve([]),
        ];
      case 'kids':
        return [
          () => a8Podcasts('قصص أطفال ' + uq, 'kids', signal),
          () => a6ArchiveAudio('("قصص أطفال" OR "children stories") ' + uq, 'kids', signal, page),
        ];
      case 'calm':
        return [
          () =>
            a11CommonsAudio(
              /rain|sea|ocean|forest|wind|bird/i.test(terms.en)
                ? terms.en
                : 'rain nature water wind',
              'calm',
              signal,
            ),
          () =>
            a6ArchiveAudio(
              '("nature sounds" OR rain OR ocean OR forest) ' + terms.en,
              'calm',
              signal,
              page,
            ),
        ];
      default:
        return [
          () => a1Quran(uq, signal, page),
          () => a8Podcasts(uq, 'lectures', signal),
          () => a6ArchiveAudio(uq, 'books', signal, page),
        ];
    }
  }

  let state = null;
  const savedDocs = new Map();

  function getDoc(q, cat) {
    const k = [lang, q, cat].join('\x03');
    if (!savedDocs.has(k)) {
      if (savedDocs.size >= 6) savedDocs.delete(savedDocs.keys().next().value);
      savedDocs.set(k, { y: 0, idx: 0, rails: new Map(), listen: null });
    }
    return savedDocs.get(k);
  }

  function snapshot() {
    if (!state) return;
    if (!state.doc.listen) state.doc.y = scrollY;
    for (const r of state.rails) if (r.list) r.data.x = r.list.scrollLeft;
  }

  function leave() {
    if (!state) return;
    state.ctl.abort();
    for (const o of state.observers) o.disconnect();
    state = null;
    root.hidden = true;
    root.replaceChildren();
    document.body.classList.remove('au-on', 'im-first');
    root.classList.remove('im-home');
  }

  async function resolveAudioStream(item, signal) {
    if (item.stream) return item;
    if (item.archiveId) {
      try {
        const md = await ProxyPool11.getJson(
          'https://archive.org/metadata/' + encodeURIComponent(item.archiveId),
          signal,
          { ms: 7500 },
        );
        const f = (md.files || []).find((x) => /\.(mp3|m4a|ogg|opus|wav)$/i.test(x.name || ''));
        if (f?.name) {
          item.stream = `https://archive.org/download/${encodeURIComponent(item.archiveId)}/${encodeURI(f.name)}`;
        }
      } catch {}
    }
    return item;
  }

  function renderListenPage(item, railItems) {
    if (!state) return;
    const c = state;
    c.doc.listen = { item, railItems };
    window.scrollTo({ top: 0, behavior: 'instant' });
    const related = (railItems || [])
      .filter((x) => (x.stream || x.page) !== (item.stream || item.page))
      .slice(0, 8);

    root.innerHTML = `
      <div class="au-listen im-wrap">
        <div class="vd-watchbar">
          <button type="button" class="im-btn vd-backbtn" id="au-back-btn">${I('back')}<span>${E(L('رجوع إلى الصوتيات', 'Back to audio results'))}</span></button>
          <span class="vd-via-pill" dir="ltr">${E(item.via)}${item.live ? ' · LIVE' : ''}</span>
        </div>
        <div class="au-stage-card">
          <div class="au-artwork">
            <img src="${E(item.thumb || dignifiedCoverSvg(item.cat || 'quran', item.title, item.author))}" alt="">
          </div>
          <div class="au-stage-info">
            <span class="im-eyebrow">${E(byCat(item.cat) ? L(byCat(item.cat).ar, byCat(item.cat).en) : 'Core Audio')}</span>
            <h1 dir="auto">${E(item.title)}</h1>
            ${item.author ? `<p class="au-author" dir="auto">${E(item.author)}</p>` : ''}
            ${item.description ? `<p class="vd-desc" dir="auto">${E(item.description)}</p>` : ''}
            <div class="au-player-mount" id="au-player-mount">
              <small>${E(L('جارٍ تحضير المقطع الصوتي…', 'Preparing audio stream…'))}</small>
            </div>
            <div class="vd-actions">
              <a class="im-primary" href="${E(item.page)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('انتقل إلى المصدر', 'Open source'))}</span></a>
              <button type="button" class="im-btn" id="au-copy-btn">${I('copy')}<span>${E(L('نسخ الرابط', 'Copy link'))}</span></button>
              <button type="button" class="im-btn" id="au-back-2">${I('back')}<span>${E(L('رجوع', 'Back'))}</span></button>
            </div>
            <p role="status" id="au-listen-note" class="im-rstatus"></p>
          </div>
        </div>
        ${
          related.length
            ? `
          <section class="vd-related">
            <h2>${E(L('مقاطع صوتية أخرى في هذا القسم', 'More in this category'))}</h2>
            <div class="au-rel-grid">
              ${related
                .map(
                  (rv, idx) => `
                <button type="button" class="au-card" data-arel="${idx}">
                  <span class="au-cover"><img loading="lazy" src="${E(rv.thumb)}" alt=""><span class="vd-playbadge">${I('play')}</span></span>
                  <span class="vd-card-body"><small dir="ltr">${E(rv.via)}</small><b dir="auto">${E(rv.title)}</b>${rv.author ? `<em dir="auto">${E(rv.author)}</em>` : ''}</span>
                </button>`,
                )
                .join('')}
            </div>
          </section>`
            : ''
        }
      </div>`;

    const backFn = () => {
      c.doc.listen = null;
      if (c.onRestoreDeck) c.onRestoreDeck();
    };
    $('#au-back-btn').onclick = backFn;
    $('#au-back-2').onclick = backFn;
    $('#au-copy-btn').onclick = async () => {
      try {
        await navigator.clipboard.writeText(item.stream || item.page);
        $('#au-listen-note').textContent = L('تم نسخ الرابط', 'Link copied');
      } catch {
        $('#au-listen-note').textContent = item.page;
      }
    };
    root.querySelectorAll('[data-arel]').forEach((b) => {
      b.onclick = () => renderListenPage(related[Number(b.dataset.arel)], railItems);
    });

    void (async () => {
      await resolveAudioStream(item, c.ctl.signal);
      const m = $('#au-player-mount');
      if (c.ctl.signal.aborted || !m) return;
      if (item.stream) {
        m.innerHTML = `<audio controls autoplay preload="metadata" src="${E(item.stream)}"></audio>`;
      } else if (item.embed) {
        m.innerHTML = `<iframe src="${E(item.embed)}" title="${E(item.title)}" style="width:100%;height:140px;border:0;border-radius:12px" allow="autoplay"></iframe>`;
      } else {
        m.innerHTML = `<a class="im-primary" href="${E(item.page)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('الاستماع على الموقع الأصلي', 'Listen on source site'))}</span></a>`;
      }
    })();
  }

  function buildAudioRail(c, parent, catObj, { lead = false, grid = false } = {}) {
    const key = lead ? 'lead' : catObj.id;
    let d = c.doc.rails.get(key);
    if (!d) {
      d = { items: [], seen: new Set(), page: 1, x: 0 };
      c.doc.rails.set(key, d);
    }
    const idxNum = CATS.findIndex((x) => x.id === catObj.id) + 1;
    const title =
      lead && !c.cat ? L('صوتيات مختارة للبحث', 'Featured Audio Results') : L(catObj.ar, catObj.en);
    const el = document.createElement('section');
    el.className = 'im-rail au-rail' + (lead ? ' im-lead' : '') + (grid ? ' im-wide' : '');
    el.innerHTML = `
      <div class="im-rhead">
        <div>
          <span class="im-kicker" dir="ltr">${lead && !c.cat ? '01 / AUDIO INDEX' : String(idxNum).padStart(2, '0') + ' / SECTION'}</span>
          <h${lead ? '2' : '3'}>${E(title)}</h${lead ? '2' : '3'}>
        </div>
        <div class="im-rtools">
          ${!grid && !lead ? `<a class="im-alllink" href="${E(href(c.uq, catObj.id))}">${E(L('عرض القسم', 'Open'))}</a>` : ''}
          ${!grid ? `<button type="button" class="im-ic" data-aact="prev" aria-label="${E(L('السابق', 'Previous'))}">${I('left')}</button><button type="button" class="im-ic" data-aact="next" aria-label="${E(L('التالي', 'Next'))}">${I('right')}</button>` : ''}
        </div>
      </div>
      <div class="im-rlist au-rlist" ${!grid ? 'tabindex="0"' : ''} role="list" aria-label="${E(title)}"></div>
      <div class="im-rfoot">
        <small class="im-rstatus" role="status"></small>
        <button type="button" class="im-rmore" data-aact="more">${E(L('عرض المزيد', 'Load more'))}</button>
      </div>`;
    parent.append(el);

    const list = el.querySelector('.au-rlist');
    const status = el.querySelector('.im-rstatus');
    const more = el.querySelector('.im-rmore');
    const r = { el, list, data: d, busy: false };
    c.rails.add(r);
    let drawn = 0;

    function paint() {
      const frag = document.createDocumentFragment();
      while (drawn < d.items.length) {
        const i = drawn++;
        const a = d.items[i];
        const wrap = document.createElement('div');
        wrap.className = 'im-entry au-entry';
        wrap.setAttribute('role', 'listitem');
        const fallback = dignifiedCoverSvg(a.cat || catObj.id, a.title, a.author);
        wrap.innerHTML = `
          <button type="button" class="au-card" data-ai="${i}">
            <span class="au-cover">
              <img ${i > 4 ? 'loading="lazy"' : ''} src="${E(a.thumb || fallback)}" alt="" referrerpolicy="no-referrer">
              <span class="vd-playbadge">${I('play')}</span>
              ${a.live ? `<span class="au-live">${E(L('مباشر', 'LIVE'))}</span>` : a.duration ? `<time dir="ltr">${E(a.duration)}</time>` : ''}
            </span>
            <span class="vd-card-body">
              <small dir="ltr">${E(a.via)}</small>
              <b dir="auto">${E(a.title)}</b>
              ${a.author ? `<em dir="auto">${E(a.author)}</em>` : ''}
            </span>
          </button>`;
        const im = wrap.querySelector('img');
        im.onerror = () => {
          im.onerror = null;
          im.src = fallback;
        };
        frag.append(wrap);
      }
      list.append(frag);
    }

    function syncUi() {
      const n = d.items.length;
      list.classList.toggle('im-skeleton', !n && r.busy);
      const vias = [...new Set(d.items.map((x) => x.via))].join(' · ');
      status.textContent = r.busy
        ? L('جارٍ جلب المقاطع الصوتية…', 'Loading audio…')
        : n
          ? vias
          : L('لا توجد صوتيات مطابقة حاليًا.', 'No matching audio yet.');
      more.hidden = r.busy || n >= 60 || d.page > 4;
    }

    async function loadMore() {
      if (r.busy || c.ctl.signal.aborted) return;
      r.busy = true;
      syncUi();
      try {
        const terms = await (c.termsPromise || (c.termsPromise = S.terms(c.q, c.ctl.signal)));
        if (c.ctl.signal.aborted) return;
        const page = d.page++;
        let tasks;
        if (lead && !c.cat) {
          // General lead slider combines Quran/Islamic if relevant + Podcasts + Archive Audio + Live Radio
          const quranIntent =
            /قران|قرآن|سورة|سوره|تلاوة|تفسير|حديث|اذكار|أذكار|رقية|شيخ|العفاسي|الحصري|المنشاوي|البقرة|الكهف|يس|الملك|quran|surah|tafsir|hadith/i.test(
              c.q,
            );
          tasks = quranIntent
            ? [
                () => a1Quran(c.q, c.ctl.signal, page),
                () => a1Tafsir(c.q, c.ctl.signal),
                () => a8Podcasts(c.q, 'quran', c.ctl.signal),
              ]
            : [
                () => a8Podcasts(c.q, 'science', c.ctl.signal),
                () => a6ArchiveAudio(c.q, 'books', c.ctl.signal, page),
                () => a1Quran(c.q, c.ctl.signal, page),
              ];
        } else {
          tasks = categoryTasks(catObj.id, c.q, terms, page, c.ctl.signal);
        }
        const settled = await Promise.allSettled(tasks.map((fn) => fn()));
        for (const res of settled) {
          if (res.status !== 'fulfilled') continue;
          for (const it of res.value) {
            const k = it.stream || it.archiveId || it.page + '|' + it.title;
            if (!k || d.seen.has(k) || !it.title) continue;
            d.seen.add(k);
            d.items.push(it);
          }
        }
        if (!c.ctl.signal.aborted) paint();
      } catch {
      } finally {
        r.busy = false;
        if (!c.ctl.signal.aborted && el.isConnected) syncUi();
      }
    }

    paint();
    syncUi();
    requestAnimationFrame(() => {
      if (d.x) list.scrollLeft = d.x;
    });

    el.onclick = (ev) => {
      const b = ev.target.closest('[data-ai],[data-aact]');
      if (!b) return;
      if (b.hasAttribute('data-ai')) {
        snapshot();
        renderListenPage(d.items[Number(b.dataset.ai)], d.items);
        return;
      }
      const act = b.dataset.aact;
      if (act === 'more') {
        void loadMore();
        return;
      }
      const dir = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
      const step = (act === 'prev' ? -1 : 1) * dir;
      list.scrollBy({ left: step * Math.max(200, list.clientWidth * 0.8), behavior: 'smooth' });
    };

    if (!d.items.length) {
      if (lead || grid) void loadMore();
      else if ('IntersectionObserver' in window) {
        const ob = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              ob.disconnect();
              void loadMore();
            }
          },
          { rootMargin: '220px 0px' },
        );
        ob.observe(el);
        c.observers.push(ob);
      } else void loadMore();
    }
  }

  const appsBtn = () =>
    `<button type="button" class="im-btn im-apps" data-imapps>${I('grid')}<span>${E(X11('Apps'))}</span></button>`;
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-imapps]')) setLauncher(true);
  });
  function renderLanding() {
    let idx = 0;
    const mosaic = [2, 3, 1, 3, 1]
      .map(
        (cnt) =>
          `<div class="im-mosaic row-${cnt}">${Array.from({ length: cnt }, () => {
            const i = idx++,
              cat = CATS[i];
            return `<a class="im-plate" href="${E(href('', cat.id))}" aria-label="${E(cat.ar + ' · ' + cat.en)}"><span class="im-art" style="background-image:url('${ART11['au_' + cat.id] || dignifiedCoverSvg(cat.id, cat.ar, cat.en)}')" aria-hidden="true"></span><span class="plate-index" dir="ltr">${String(i + 1).padStart(2, '0')} <i></i></span><span class="plate-out" aria-hidden="true">${I('out')}</span><span class="plate-names"><b dir="rtl" lang="ar">${E(cat.ar)}</b><small dir="ltr" lang="en">${E(cat.en)}</small></span></a>`;
          }).join('')}</div>`,
      )
      .join('');
    const rec = getRecent()
        .filter((v) => typeof v === 'string')
        .slice(0, 4),
      sg = CATS.slice(0, 4),
      seedOf = (ct) => (lang === 'ar' ? ct.seedAr : ct.seedEn);
    root.innerHTML = `<div class="im-landing"><div class="im-topbar"><a href="#/" class="im-monogram" aria-label="Core"><b>Core</b><i>/</i><span>AUDIO</span></a><div>${Image11.langField()}${appsBtn()}</div></div><div class="im-wrap"><section class="im-hero"><div class="im-hero-art" aria-hidden="true"></div><div class="im-hero-inner"><span class="im-eyebrow"><i></i> ${E(X11('Audio library'))}</span><h1 dir="ltr">Core <em>Audio</em><span>.</span></h1><form id="au-home-form" class="im-search" role="search" autocomplete="off"><button type="submit" title="${E(X11('Search'))}" aria-label="${E(X11('Search'))}">${I('search')}</button><input id="au-home-q" maxlength="4000" type="search" autocomplete="off" dir="auto" enterkeyhint="search" aria-label="${E(X11('Search audios…'))}" placeholder="${E(X11('Search audios…'))}"><button type="button" id="au-home-mic" title="${E(X11('Voice search'))}" aria-label="${E(X11('Voice search'))}">${I('mic')}</button></form><div class="im-chips"><small>${E(X11('Suggestions'))}</small>${sg.map((ct) => `<a href="${E(href(seedOf(ct), ct.id))}">${I('play')}<bdi>${E(seedOf(ct))}</bdi></a>`).join('')}</div><div class="im-recent">${I('clock')}<span>${E(X11('Recent'))}</span>${rec.length ? rec.map((v) => `<a href="${E(href(v))}"><bdi>${E(v)}</bdi></a>`).join('') : `<small>${E(X11('No recent searches'))}</small>`}</div></div></section><section class="im-catalog"><div class="im-sectionhead"><div><span class="im-eyebrow" dir="ltr"><i></i> AUDIO INDEX</span><h2>${E(X11('Explore categories'))}</h2></div><span class="im-count" dir="ltr">01 — ${String(CATS.length).padStart(2, '0')}</span></div>${mosaic}</section><div class="im-footer"><span dir="ltr">Core Audio</span><div><a href="#/">${E(X11('All'))}</a><a href="#/search?tab=categories">${E(X11('Categories'))}</a></div></div></div></div>`;
    $('#au-home-form').onsubmit = (e) => {
      e.preventDefault();
      search($('#au-home-q').value, '');
    };
    $('#au-home-mic').onclick = () => openVoice($('#au-home-q'));
  }

  function open(entry, params, onMountDeck) {
    leave();
    const uq = (entry.q || '').trim();
    const cat = byCat(params.get('acat'))?.id || '';
    const catObj = cat ? byCat(cat) : null;
    // A section opened without a search keeps the search bar empty; its own seed topic feeds the rails.
    const q = uq || (catObj ? (lang === 'ar' ? catObj.seedAr : catObj.seedEn) : '');
    const doc = getDoc(uq, cat);
    const c = (state = {
      q,
      uq,
      cat,
      doc,
      ctl: new AbortController(),
      rails: new Set(),
      observers: [],
      termsPromise: null,
      onRestoreDeck: null,
    });
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.hidden = false;
    document.body.classList.add('au-on');
    document.body.classList.toggle('im-first', !uq && !cat);
    root.classList.toggle('im-home', !uq && !cat);
    document.title =
      (uq ? uq + ' · ' : catObj ? L(catObj.ar, catObj.en) + ' · ' : '') + 'Core Audio';

    c.onRestoreDeck = () => open(entry, params, onMountDeck);

    if (!uq && !cat) {
      renderLanding();
      return c;
    }

    if (doc.listen) {
      renderListenPage(doc.listen.item, doc.listen.railItems);
      return c;
    }

    root.innerHTML = `
      <div class="im-results">
        <div class="im-resultbar im-wrap"><a class="im-resultbrand" href="${href()}" dir="ltr"><i></i>Core <em>Audio</em></a><div><a class="im-btn vd-backbtn" href="${E(href())}">${I('back')}<span>${E(L('رجوع', 'Back'))}</span></a>${Image11.langField()}${appsBtn()}</div></div>
        <div class="im-wrap">
          <div class="im-queryline"><h1>${E(catObj ? L(catObj.ar, catObj.en) : X11('Audio results'))}</h1>${uq ? `<bdi>${E(uq)}</bdi>` : ''}</div>
          <div class="im-scopes"><a href="${E(href(uq, ''))}" ${!cat ? 'aria-current="page"' : ''}>${E(X11('All categories'))}</a>${CATS.map((ct) => `<a href="${E(href(uq, ct.id))}" ${ct.id === cat ? 'aria-current="page"' : ''}>${E(L(ct.ar, ct.en))}</a>`).join('')}</div>
          <div id="au-lead"></div>
        </div>
        <div id="au-deck-slot"></div>
        <div id="au-rails" class="im-wrap"></div>
      </div>`;

    if (cat) {
      buildAudioRail(c, $('#au-lead'), catObj, { lead: true, grid: true });
    } else {
      buildAudioRail(c, $('#au-lead'), CATS[0], { lead: true });
      for (const ct of CATS) buildAudioRail(c, $('#au-rails'), ct);
    }

    if (onMountDeck) onMountDeck($('#au-deck-slot'), c);
    return c;
  }

  // Shared with the All-page audio strip: pick the closest category for a query and fetch one batch.
  function categoryFor(q) {
    const n = String(q || '').toLowerCase();
    if (/قران|قرآن|سور[هة]|تلاو[هة]|quran|surah|recit/u.test(n)) return 'quran';
    if (/تفسير|tafsir/u.test(n)) return 'tafsir';
    if (/حديث|سير[هة]|hadith|seerah/u.test(n)) return 'hadith';
    if (/اذكار|أذكار|دعاء|رقي[هة]|adhkar|dua|ruqyah/u.test(n)) return 'adhkar';
    if (/خطب[هة]|محاضر[هة]|درس|lecture|khutbah/u.test(n)) return 'lectures';
    if (/اذاع[هة]|إذاع[هة]|راديو|radio|live/u.test(n)) return 'radio';
    if (/كتاب|رواي[هة]|audiobook|book/u.test(n)) return 'books';
    if (/اطفال|أطفال|قصص|kids|children|story|stories/u.test(n)) return 'kids';
    if (/علم|علوم|science|podcast|بودكاست/u.test(n)) return 'science';
    return 'calm';
  }
  async function quickItems(q, catId, signal) {
    const terms = await S.terms(q, signal);
    const fns = categoryTasks(catId, q, terms, 1, signal);
    const settled = await Promise.allSettled(fns.slice(0, 3).map((fn) => fn()));
    const seen = new Set();
    return settled
      .flatMap((x) => (x.status === 'fulfilled' ? x.value : []))
      .filter((it) => {
        const k = it.stream || it.embed || it.page;
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
      });
  }

  return {
    open,
    leave,
    snapshot,
    search,
    href,
    current: () => state,
    categoryFor,
    quickItems,
    CATS,
  };
})();

/* ============================================================================
 * Intent11 — query understanding shared by the All page, the strips and the
 * Islamic engine. Pure functions over a normalized query: image / lesson /
 * sounds intents (large generated AR+EN dictionaries), Islamic detection,
 * the six-section Islamic classifier, surah and reference parsing, and
 * question detection. Nothing here fetches or writes anything.
 * ============================================================================ */
