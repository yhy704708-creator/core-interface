/* --- modules/app/18-image.js --- */
const ImageSources11 = (() => {
  'use strict';
  const C = [
      ['general', 'General images', 'general'],
      ['history', 'Historical images', 'history'],
      ['icons', 'Icons & symbols', 'icons'],
      ['anime', 'Anime & Cartoons', 'anime'],
      ['wall', 'Wallpapers', 'wall'],
      ['portrait', 'People & portraits', 'portrait'],
      ['animals', 'Animals', 'animals'],
      ['nature', 'Nature', 'nature'],
      ['art', 'Art & design', 'art'],
      ['places', 'Places & architecture', 'places'],
    ],
    by = (id) => C.find((v) => v[0] === id),
    E = encodeURIComponent;
  const A = {
    wiki: 'Wikipedia',
    commons: 'Wikimedia Commons',
    openv: 'Openverse',
    archive: 'Internet Archive',
    cleve: 'Cleveland Museum of Art',
    nasa: 'NASA Images',
    icon: 'Iconify',
    svgl: 'SVGL',
    flags: 'FlagCDN',
    ani: 'AniList',
    jikan: 'Jikan · MyAnimeList',
    kitsu: 'Kitsu',
    ghibli: 'Studio Ghibli API',
    disney: 'Disney API',
    rick: 'Rick and Morty API',
    inat: 'iNaturalist',
  };
  const pools = {
    lead: ['wiki', 'commons'],
    general: ['openv', 'commons', 'archive'],
    history: ['archive', 'cleve', 'commons', 'openv'],
    icons: ['icon', 'svgl', 'flags', 'commons'],
    anime: ['ani', 'jikan', 'kitsu', 'ghibli', 'disney', 'rick'],
    wall: ['openv', 'commons'],
    portrait: ['commons', 'cleve', 'met', 'openv'],
    animals: ['inat', 'commons', 'openv'],
    nature: ['openv', 'inat', 'commons', 'gbif'],
    art: ['cleve', 'openv', 'commons'],
    places: ['commons', 'openv', 'loc', 'archive'],
  };
  const iconSets = new Map(),
    cache = new Map(),
    trans = new Map(),
    hints = new Map(),
    cool = new Map(),
    queue = [];
  let active = 0;
  const nap = (n, s) =>
    new Promise((ok, no) => {
      if (s?.aborted) return no(Error('abort'));
      const f = () => {
          clearTimeout(t);
          no(Error('abort'));
        },
        t = setTimeout(() => {
          s?.removeEventListener('abort', f);
          ok();
        }, n);
      s?.addEventListener('abort', f, { once: true });
    });
  function tick() {
    while (active < 3 && queue.length) {
      const z = queue.shift();
      z.s?.removeEventListener('abort', z.abort);
      if (z.s?.aborted) {
        z.no(Error('abort'));
        continue;
      }
      active++;
      Promise.resolve()
        .then(z.fn)
        .then(z.ok, z.no)
        .finally(() => {
          active--;
          tick();
        });
    }
  }
  function slot(fn, s) {
    return new Promise((ok, no) => {
      if (s?.aborted) return no(Error('abort'));
      const z = { fn, ok, no, s };
      z.abort = () => {
        const i = queue.indexOf(z);
        if (i >= 0) queue.splice(i, 1);
        no(Error('abort'));
      };
      s?.addEventListener('abort', z.abort, { once: true });
      queue.push(z);
      tick();
    });
  }
  const last = new Map(),
    quotas = new Map();
  function endpoint(base, pr) {
    const u = new URL(base);
    for (const [k, v] of Object.entries(pr || {}))
      if (v != null && v !== '') u.searchParams.set(k, v);
    return u.href;
  }
  function safe(v) {
    try {
      if (typeof v !== 'string') return '';
      const u = new URL(v.replace(/^http:\/\//i, 'https://'));
      if (
        u.protocol !== 'https:' ||
        u.username ||
        u.password ||
        u.port ||
        !u.hostname.includes('.') ||
        /^(?:[\d.]+|\[)|(?:^|\.)(?:local|localhost|internal|test|invalid|lan)$/i.test(u.hostname)
      )
        return '';
      return u.href;
    } catch {
      return '';
    }
  }
  const plain = (v) => {
      const el = document.createElement('textarea');
      el.innerHTML = String(v ?? '')
        .slice(0, 3000)
        .replace(/<[^>]+>/g, ' ');
      return el.value.replace(/\s+/g, ' ').trim().slice(0, 450);
    },
    clean = (q) =>
      String(q || '')
        .trim()
        .slice(0, 280),
    imageRx = /(?:\/|\.)(?:jpe?g|png|webp|gif|svg|avif|bmp)\b/i;
  async function get(u, s, opt = {}) {
    if (s?.aborted) throw Error('abort');
    const body = opt.body ? JSON.stringify(opt.body) : '',
      key = u + body,
      h = new URL(u).host,
      hit = cache.get(key);
    if (hit && hit.exp > Date.now()) return hit.v;
    return slot(async () => {
      if (cache.get(key)?.exp > Date.now()) return cache.get(key).v;
      if ((cool.get(h) || 0) > Date.now()) throw Error('cooldown');
      const delay = h === 'api.jikan.moe' ? 1050 : h === 'api.openverse.org' ? 3100 : 70,
        scheduled = Math.max(Date.now(), (last.get(h) || 0) + delay);
      last.set(h, scheduled);
      if (scheduled > Date.now()) await nap(scheduled - Date.now(), s);
      if (s?.aborted) throw Error('abort');
      if ((cool.get(h) || 0) > Date.now()) throw Error('cooldown');
      if (h === 'api.openverse.org') {
        const day = new Date().toISOString().slice(0, 10),
          k = 'core:ov-count:' + day,
          c = +store.get(k, '0') || 0;
        if (c >= 90) throw Error('daily limit');
        store.set(k, '' + (c + 1));
      }
      const ctl = new AbortController(),
        abort = () => ctl.abort(),
        tm = setTimeout(abort, opt.ms || (/archive\.org$/.test(h) ? 13000 : 9200));
      s?.addEventListener('abort', abort, { once: true });
      try {
        const r = await fetch(u, {
          method: body ? 'POST' : 'GET',
          headers: body ? { 'Content-Type': 'application/json' } : {},
          body: body || undefined,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal: ctl.signal,
        });
        if (!r.ok) {
          const ra = r.headers.get('Retry-After'),
            v = ra && (/^\d+$/.test(ra) ? Number(ra) * 1000 : Date.parse(ra) - Date.now());
          if ([403, 410, 429, 503].includes(r.status))
            cool.set(h, Date.now() + Math.max(60000, Number(v) || 0));
          throw Error('HTTP ' + r.status);
        }
        const d = await r.json();
        if (s?.aborted) throw Error('abort');
        if (cache.size >= 100) cache.delete(cache.keys().next().value);
        cache.set(key, { exp: Date.now() + (opt.ttl || 300000), v: d });
        return d;
      } finally {
        clearTimeout(tm);
        s?.removeEventListener('abort', abort);
      }
    }, s);
  }
  const MAPISH =
      /(?:\bmap\b|\bflag\b|\blogo\b|\bseal\b|locator|wordmark|\bdiagram\b|coats? of arms|خريطة|خرائط|علم\s|شعار|ختم)/i,
    stem = (q) =>
      clean(q)
        .replace(
          /^\s*(?:(?:ابحث|أبحث|عايز|عاوز|هات|أريد|اريد|اعرض|وريني)(?:\s+(?:لي|عن))?\s+)?(?:صور(?:ة|ه)?|خلفيات|رسومات|أيقونات|ايقونات)(?:\s+(?:عن|لـ?|ل))?\s+/u,
          '',
        )
        .replace(
          /^(?:(?:show me|find|search for)\s+)?(?:images?|photos?|pictures?|portraits?|wallpapers?|icons?)\s+(?:(?:of|for)\s+)?/i,
          '',
        )
        .replace(
          /^(?:photos? (?:de|du|des)|images de|fotos? d[eo]|imágenes de|bilder von|immagini di|imagens de)\s+/i,
          '',
        )
        .trim() || clean(q);
  const wants = (q) =>
      /(?:^|\s)(?:صور(?:ه|ة)?|بالصور|بورتريه|خلفيات|ايقونات|أيقونات|رسومات|شكل|photo(?:s|graphy)?|pictures?|images?|wallpapers?|portraits?|imágenes|fotos|bilder|immagini|imagens|görseller|fotoğraf)(?=$|\s|[؟?،,:])|画像|写真|图片|照片|صوره?\s?ل(?:ل)?/iu.test(
        q,
      ),
    space = (q) =>
      /space|nasa|moon|planet|earth|nebula|galaxy|apollo|astron|aurora|cosmic|satellite|lunar|solar|mars|فضاء|كواكب|قمر|الأرض|المريخ/i.test(
        q,
      );
  const fallbackDict = {
    'اهرامات الجيزة': 'Giza pyramids',
    'اهرام الجيزة': 'Giza pyramids',
    الاهرامات: 'pyramids',
    'الذكاء الاصطناعي': 'artificial intelligence',
    قطة: 'cat',
    قطط: 'cats',
    طبيعة: 'nature',
    ثعلب: 'fox',
    كاميرا: 'camera',
    صقر: 'falcon',
    توتورو: 'Totoro',
    القاهرة: 'Cairo',
    قطار: 'train',
    عمارة: 'architecture',
  };
  const normalize = (s) =>
    String(s)
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[أإآ]/g, 'ا')
      .replace(/[\u064b-\u065fـ]/g, '')
      .trim();
  function hint(q, en) {
    const v = clean(en);
    if (/^[\p{Script=Latin}\d\s,'().-]{2,120}$/u.test(v)) hints.set(normalize(stem(q)), v);
  }
  async function terms(q, s) {
    const orig = stem(q),
      lc = Locale11.detect(orig),
      key = lc + '|' + normalize(orig),
      local = fallbackDict[normalize(orig)],
      k = hints.get(normalize(orig));
    if (lc === 'en') return { orig, en: orig, lc };
    if (local || k) return { orig, en: local || k, lc };
    if (trans.has(key)) return { orig, en: trans.get(key), lc };
    let en = '';
    if (!/https?:|@|\b\d{7,}\b/i.test(orig))
      try {
        const d = await get(
          endpoint('https://api.mymemory.translated.net/get', {
            q: orig.slice(0, 240),
            langpair: lc + '|en',
          }),
          s,
          { ms: 3400, ttl: 1800000 },
        );
        const t = plain(d.responseData?.translatedText);
        if (
          +d.responseStatus === 200 &&
          !d.quotaFinished &&
          t.length <= 240 &&
          /[a-z]/i.test(t) &&
          !/MYMEMORY WARNING|INVALID LANGUAGE/i.test(t)
        )
          en = t;
      } catch {}
    if (s?.aborted) throw Error('abort');
    if (en) {
      if (trans.size >= 120) trans.delete(trans.keys().next().value);
      trans.set(key, en);
    }
    return { orig, en: en || orig, lc };
  }
  function providers(scope, t) {
    let list = (pools[scope] || pools.general).slice(),
      n = t.en.toLowerCase();
    if (
      space(t.en + ' ' + t.orig) &&
      ['wall', 'nature', 'general', 'history', 'places'].includes(scope)
    )
      list.splice(scope === 'wall' || scope === 'nature' ? 0 : 1, 0, 'nasa');
    if (scope === 'icons' && /flag|علم|أعلام|اعلام/i.test(t.en + ' ' + t.orig))
      list = ['flags', 'icon', 'commons'];
    if (scope === 'anime' && /rick|morty/i.test(n)) list.unshift('rick');
    if (scope === 'anime' && /disney|mickey|moana|ariel|simba/i.test(n)) list.unshift('disney');
    return [...new Set(list)];
  }
  function row(title, th, orig, source, extra = {}) {
    return {
      title: plain(title),
      thumb: safe(th) || safe(orig),
      url: safe(orig) || safe(th),
      page: safe(source),
      author: plain(extra.author),
      license: plain(extra.license),
      licenseURL: safe(extra.licenseURL),
      width: Number(extra.width) || 0,
      height: Number(extra.height) || 0,
      asset: safe(extra.asset),
      file: !!extra.file,
      altThumb: safe(extra.altThumb),
      tint: !!extra.tint,
      stamp: plain(extra.stamp),
    };
  }
  const result = (items, next = null) => ({ items, next });
  const P = 16;
  const scopeWord = {
    history: 'historic photograph',
    icons: 'symbol',
    wall: 'wallpaper',
    portrait: 'portrait',
    animals: 'animal',
    nature: 'nature',
    art: 'art',
    places: 'architecture',
  };
  const units = (u) => String(u || '').replace(/^http:\/\//, 'https://');
  const key = (r) => {
    try {
      const u = new URL(r.url);
      for (const k of [...u.searchParams.keys()])
        if (k.startsWith('utm_')) u.searchParams.delete(k);
      return u.href;
    } catch {
      return r.url;
    }
  };
  const wikiAPI = (host, p, s) =>
    get(
      endpoint('https://' + host + '/w/api.php', {
        action: 'query',
        format: 'json',
        formatversion: 2,
        origin: '*',
        ...p,
      }),
      s,
    );
  const src = {};
  src.wiki = async (t, sc, ct, s) => {
    const host = t.lc + '.wikipedia.org',
      p = await wikiAPI(
        host,
        {
          generator: 'search',
          gsrsearch: t.orig,
          gsrlimit: P,
          gsroffset: ct || 0,
          prop: 'pageimages|info',
          inprop: 'url',
          piprop: 'name|thumbnail|original',
          pilimit: P,
          pithumbsize: 480,
        },
        s,
      );
    return result(
      (p.query?.pages || [])
        .sort((a, b) => a.index - b.index)
        .filter(
          (v) =>
            v.thumbnail?.source &&
            !MAPISH.test(v.title) &&
            !(v.pageimage && MAPISH.test(v.pageimage)) &&
            !/\.svg(?:\?|$)/i.test(v.thumbnail.source),
        )
        .map((v) =>
          row(v.title, v.thumbnail.source, v.original?.source, v.fullurl, {
            width: v.original?.width,
            height: v.original?.height,
            file: true,
            licenseURL: v.pageimage ? 'https://' + host + '/wiki/File:' + E(v.pageimage) : '',
          }),
        ),
      p.continue?.gsroffset ?? null,
    );
  };
  src.commons = async (t, sc, ct, s) => {
    const mod = scopeWord[sc],
      n = t.lc === 'en' ? t.orig : ct ? t.en : t.orig,
      term = [
        n,
        ...(mod && sc !== 'wall' ? [mod] : []),
        sc === 'icons' ? 'filetype:drawing' : 'filetype:bitmap',
      ].join(' ');
    let p = await wikiAPI(
      'commons.wikimedia.org',
      {
        generator: 'search',
        gsrnamespace: 6,
        gsrsearch: term,
        gsrlimit: P,
        gsroffset: ct || 0,
        prop: 'imageinfo',
        iiprop: 'url|size|mime|extmetadata',
        iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|ObjectName',
        iiurlwidth: 480,
        uselang: lang,
      },
      s,
    );
    if (!ct && !p.query?.pages?.length && n !== t.en && t.en !== t.orig)
      p = await wikiAPI(
        'commons.wikimedia.org',
        {
          generator: 'search',
          gsrnamespace: 6,
          gsrsearch: term.replace(n, t.en),
          gsrlimit: P,
          prop: 'imageinfo',
          iiprop: 'url|size|mime|extmetadata',
          iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|ObjectName',
          iiurlwidth: 480,
        },
        s,
      );
    return result(
      (p.query?.pages || [])
        .sort((a, b) => a.index - b.index)
        .flatMap((v) => {
          const f = v.imageinfo?.[0],
            m = f?.extmetadata;
          if (
            !f?.mime?.startsWith('image/') ||
            (sc === 'wall' && !(f.width >= 1280 && f.width > f.height * 1.3))
          )
            return [];
          return [
            row(
              v.title.replace(/^(?:File|ملف):/i, '').replace(/\.[a-z]{2,4}$/i, ''),
              f.thumburl,
              f.url,
              f.descriptionurl,
              {
                author: m?.Artist?.value,
                license: m?.LicenseShortName?.value,
                licenseURL: m?.LicenseUrl?.value,
                width: f.width,
                height: f.height,
                file: true,
              },
            ),
          ];
        }),
      p.continue?.gsroffset ?? null,
    );
  };
  src.openv = async (t, sc, ct, s) => {
    const page = ct || 1,
      word =
        ['portrait', 'animals', 'nature', 'places'].includes(sc) &&
        !t.en.toLowerCase().includes(scopeWord[sc])
          ? ' ' + scopeWord[sc]
          : '';
    const d = await get(
      endpoint('https://api.openverse.org/v1/images/', {
        q: t.en + word,
        page_size: P,
        page,
        mature: 'false',
        aspect_ratio: sc === 'wall' ? 'wide' : undefined,
        category:
          sc === 'nature'
            ? 'photograph'
            : sc === 'art'
              ? 'digitized_artwork,illustration'
              : undefined,
      }),
      s,
    );
    return result(
      (d.results || [])
        .filter((v) => !v.mature)
        .map((v) =>
          row(v.title || t.orig, v.thumbnail, v.url, v.foreign_landing_url, {
            author: v.creator,
            license: [String(v.license || '').toUpperCase(), v.license_version]
              .filter(Boolean)
              .join(' '),
            licenseURL: v.license_url,
            width: v.width,
            height: v.height,
            file: true,
          }),
        ),
      page < d.page_count ? page + 1 : null,
    );
  };
  src.archive = async (t, sc, ct, s) => {
    const page = ct || 1,
      term = t.en.replace(/[^\p{L}\d\s-]/gu, ' ').trim(),
      u = new URL('https://archive.org/advancedsearch.php');
    u.search = new URLSearchParams({
      q:
        '(' +
        term +
        ') AND mediatype:image' +
        (sc === 'history' ? ' AND (date:[* TO 1979-12-31] OR subject:history)' : ''),
      output: 'json',
      rows: P,
      page,
    });
    for (const k of ['identifier', 'title', 'creator', 'licenseurl', 'date'])
      u.searchParams.append('fl[]', k);
    const d = (await get(u.href, s)).response;
    return result(
      (d?.docs || []).map((v) =>
        row(
          v.title,
          'https://archive.org/services/img/' + E(v.identifier),
          null,
          'https://archive.org/details/' + E(v.identifier),
          { author: v.creator, licenseURL: v.licenseurl, stamp: String(v.date || '').slice(0, 10) },
        ),
      ),
      d && page * P < d.numFound ? page + 1 : null,
    );
  };
  src.cleve = async (t, sc, ct, s) => {
    const off = ct || 0,
      d = await get(
        endpoint('https://openaccess-api.clevelandart.org/api/artworks/', {
          q: t.en + (sc === 'portrait' ? ' portrait' : ''),
          has_image: 1,
          cc0: 1,
          limit: 12,
          skip: off,
          fields:
            'id,title,images,creation_date,creation_date_latest,url,accession_number,share_license_status,creators',
        }),
        s,
      );
    return result(
      (d.data || [])
        .filter(
          (a) =>
            a.images?.web?.url &&
            (sc !== 'history' || (a.creation_date_latest && a.creation_date_latest < 1950)),
        )
        .map((a) =>
          row(
            a.title,
            a.images.web.url,
            a.images.print?.url || a.images.web.url,
            a.url || 'https://www.clevelandart.org/art/' + E(a.accession_number),
            {
              author: a.creators?.map((v) => v.description).join(', '),
              license: a.share_license_status,
              licenseURL:
                a.share_license_status === 'CC0'
                  ? 'https://creativecommons.org/publicdomain/zero/1.0/'
                  : '',
              stamp: a.creation_date,
              file: true,
            },
          ),
        ),
      off + 12 < d.info?.total ? off + 12 : null,
    );
  };
  src.nasa = async (t, sc, ct, s) => {
    const page = ct || 1,
      d = (
        await get(
          endpoint('https://images-api.nasa.gov/search', {
            q: t.en,
            media_type: 'image',
            page,
            page_size: P,
          }),
          s,
        )
      ).collection;
    return result(
      (d?.items || []).flatMap((i) => {
        const v = i.data?.[0],
          ls = (i.links || []).filter((a) => a.render === 'image');
        if (!v || !ls.length) return [];
        const sm = ls.find((a) => a.rel === 'preview') || ls[0],
          big = ls.find((a) => a.rel === 'canonical');
        return [
          row(
            v.title,
            sm.href,
            big?.href || ls[0].href,
            'https://images.nasa.gov/details/' + E(v.nasa_id),
            {
              author: v.photographer || v.secondary_creator || v.center,
              stamp: v.date_created?.slice(0, 10),
              licenseURL: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
              asset: i.href,
              file: !!big,
            },
          ),
        ];
      }),
      page * P < (d?.metadata?.total_hits || 0) ? page + 1 : null,
    );
  };
  src.icon = async (t, sc, ct, s) => {
    const start = ct || 0;
    let d =
      iconSets.get(t.en) ||
      (await get(endpoint('https://api.iconify.design/search', { query: t.en, limit: 128 }), s));
    iconSets.set(t.en, d);
    let xs = d.icons || [];
    if (start >= xs.length && start) {
      d = await get(endpoint('https://api.iconify.design/search', { query: t.en, limit: 999 }), s);
      iconSets.set(t.en, d);
      xs = d.icons || [];
    }
    const page = xs.slice(start, start + 32);
    return result(
      page.flatMap((id) => {
        if (!/^[\w-]+:[\w-]+$/.test(id)) return [];
        const [pre, n] = id.split(':'),
          c = d.collections?.[pre] || {},
          base = 'https://api.iconify.design/' + pre + '/' + n + '.svg';
        return [
          row(
            n.replace(/-/g, ' '),
            base + '?height=128&color=%23273448',
            base,
            'https://icon-sets.iconify.design/' + pre + '/' + n + '/',
            {
              author: c.author?.name || c.name,
              license: c.license?.title,
              licenseURL: c.license?.url,
              tint: true,
              file: true,
            },
          ),
        ];
      }),
      start + page.length < Math.min(192, xs.length) ? start + page.length : null,
    );
  };
  src.svgl = async (t, sc, ct, s) => {
    const d = await get(endpoint('https://api.svgl.app', { search: t.en }), s);
    return result(
      (Array.isArray(d) ? d : [])
        .slice(0, 32)
        .map((v) =>
          row(
            v.title,
            typeof v.route === 'string' ? v.route : v.route?.light,
            null,
            v.url || 'https://svgl.app/',
            { tint: true, file: true },
          ),
        ),
    );
  };
  src.flags = async (t, sc, ct, s) => {
    const n = normalize(t.en)
        .replace(/\b(?:flag|flags|of|the)\b/gi, ' ')
        .trim(),
      d = await get('https://flagcdn.com/en/codes.json', s, { ttl: 864e5 });
    return result(
      Object.entries(d)
        .filter(
          ([k, v]) =>
            k.length === 2 && (k === n || normalize(v).includes(n) || n.includes(normalize(v))),
        )
        .slice(0, 30)
        .map(([k, v]) =>
          row(
            v,
            'https://flagcdn.com/w320/' + k + '.png',
            'https://flagcdn.com/' + k + '.svg',
            'https://flagpedia.net/' + k,
            { file: true, tint: true },
          ),
        ),
    );
  };
  src.ani = async (t, sc, ct, s) => {
    const page = ct || 1,
      d = (
        await get('https://graphql.anilist.co', s, {
          body: {
            query:
              'query($q:String,$p:Int){Page(page:$p,perPage:16){pageInfo{hasNextPage}media(search:$q,type:ANIME,isAdult:false){id isAdult genres title{romaji english native}coverImage{large extraLarge}siteUrl}}}',
            variables: { q: t.en, p: page },
          },
        })
      ).data?.Page;
    if (!d) throw Error('AniList');
    return result(
      (d.media || [])
        .filter((a) => a.isAdult === false && !a.genres?.some((x) => /hentai|ecchi/i.test(x)))
        .map((a) =>
          row(
            a.title.english || a.title.romaji || a.title.native,
            a.coverImage?.large,
            a.coverImage?.extraLarge,
            a.siteUrl,
            { file: true },
          ),
        ),
      d.pageInfo?.hasNextPage ? page + 1 : null,
    );
  };
  src.jikan = async (t, sc, ct, s) => {
    const page = ct || 1,
      d = await get(
        endpoint('https://api.jikan.moe/v4/anime', { q: t.en, sfw: true, limit: P, page }),
        s,
      );
    return result(
      (d.data || [])
        .filter(
          (a) =>
            /^(?:G\s*-|PG\s*-|PG-13)/i.test(a.rating || '') &&
            !(a.genres || []).some((x) => /hentai|ecchi/i.test(x.name)),
        )
        .map((a) =>
          row(
            a.title_english || a.title,
            a.images?.jpg?.image_url,
            a.images?.jpg?.large_image_url,
            a.url,
            { file: true },
          ),
        ),
      d.pagination?.has_next_page ? page + 1 : null,
    );
  };
  src.kitsu = async (t, sc, ct, s) => {
    const off = ct || 0,
      d = await get(
        endpoint('https://kitsu.app/api/edge/anime', {
          'filter[text]': t.en,
          'page[limit]': P,
          'page[offset]': off,
        }),
        s,
      );
    return result(
      (d.data || [])
        .map((v) => v.attributes)
        .filter((a) => a.nsfw !== true && ['G', 'PG'].includes(a.ageRating))
        .map((a) =>
          row(
            a.canonicalTitle,
            a.posterImage?.medium,
            a.posterImage?.original,
            'https://kitsu.app/anime/' + E(a.slug),
            { file: true },
          ),
        ),
      d.links?.next ? off + P : null,
    );
  };
  src.ghibli = async (t, sc, ct, s) => {
    const d = await get('https://ghibliapi.vercel.app/films', s, { ttl: 864e5 }),
      n = normalize(t.en);
    return result(
      (Array.isArray(d) ? d : [])
        .filter(
          (v) =>
            /ghibli|miyazaki/i.test(n) ||
            [v.title, v.original_title, v.original_title_romanised].some((x) =>
              normalize(x).includes(n),
            ),
        )
        .map((v) =>
          row(v.title, v.image, v.image, 'https://ghibliapi.vercel.app/films/' + E(v.id), {
            author: v.director,
            stamp: v.release_date,
            file: true,
          }),
        ),
    );
  };
  src.disney = async (t, sc, ct, s) => {
    const page = ct || 1,
      d = await get(
        endpoint('https://api.disneyapi.dev/character', { name: t.en, page, pageSize: P }),
        s,
      );
    return result(
      (Array.isArray(d.data) ? d.data : d.data ? [d.data] : []).map((v) =>
        row(
          v.name,
          v.imageUrl,
          null,
          v.sourceUrl || 'https://api.disneyapi.dev/character/' + Number(v._id),
          { file: true },
        ),
      ),
      d.info?.nextPage ? page + 1 : null,
    );
  };
  src.rick = async (t, sc, ct, s) => {
    const page = ct || 1,
      d = await get(endpoint('https://rickandmortyapi.com/api/character', { name: t.en, page }), s);
    return result(
      (d.results || []).map((v) => row(v.name, v.image, null, v.url, { file: true })),
      d.info?.next ? page + 1 : null,
    );
  };
  src.inat = async (t, sc, ct, s) => {
    const page = ct || 1,
      d = await get(
        endpoint('https://api.inaturalist.org/v1/taxa', {
          q: t.lc === 'ar' ? t.orig : t.en,
          locale: t.lc,
          per_page: 8,
          page,
          rank: 'species',
          ...(sc === 'animals' ? { taxon_id: 1 } : {}),
        }),
        s,
      );
    return result(
      (d.results || [])
        .filter(
          (v) =>
            v.default_photo && !(sc === 'animals' && v.ancestor_ids && !v.ancestor_ids.includes(1)),
        )
        .map((v) => {
          const a = v.default_photo;
          return row(
            v.preferred_common_name || v.name,
            a.medium_url || a.url,
            a.original_url || a.large_url || a.medium_url,
            'https://www.inaturalist.org/taxa/' + v.id,
            {
              author: a.attribution,
              license: a.license_code || '',
              licenseURL: 'https://www.inaturalist.org/photos/' + a.id,
              file: !!a.original_url,
            },
          );
        }),
      page * P < d.total_results ? page + 1 : null,
    );
  };
  async function read(id, t, scope, cursor, s) {
    if (!Object.hasOwn(src, id)) throw Error('adapter');
    const z = await src[id](t, scope, cursor, s);
    if (s?.aborted) throw Error('abort');
    return {
      items: z.items
        .filter((r) => r.thumb && r.page && r.title)
        .map((r) => ({ ...r, via: A[id], id })),
      next: z.next,
    };
  }
  return { C, by, A, terms, hint, stem, wants, providers, read, safe, key, get, endpoint, plain };
})();

/* Image library, plates, and source contact sheets. Artwork for navigation is local;
   search results always originate in the query's provider responses. */
const Image11 = (() => {
  'use strict';
  const S = ImageSources11,
    T = X11,
    root = $('#im11'),
    viewer = $('#im11-detail'),
    C = S.C,
    offline = () =>
      navigator.onLine === false || (location.protocol === 'about:' && window.parent !== window);
  const paths = {
    arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    out: '<path d="M5 19 19 5M7 5h12v12"/>',
    left: '<path d="m14.5 5-7 7 7 7"/>',
    right: '<path d="m9.5 5 7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 6.5v6l3.8 2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    photo:
      '<rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m3.5 17 5.8-5.2 3.7 3.2 3.9-4 4.1 4.2"/>',
    camera:
      '<path d="M8 6 9.5 3.5h5L16 6h3.5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="12.5" r="4"/>',
    mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v4m-3.5 0h7"/>',
    search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    x: '<path d="m5.5 5.5 13 13m0-13-13 13"/>',
    down: '<path d="M12 2v13m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    link: '<path d="M14 7.5 16.5 5a3.5 3.5 0 1 1 5 5L18 13.5a3.5 3.5 0 0 1-5 0M10 16.5 7.5 19a3.5 3.5 0 1 1-5-5L6 10.5a3.5 3.5 0 0 1 5 0m-3 5 8-8"/>',
    layers: '<path d="m2.5 8 9.5-5 9.5 5-9.5 5zM3 12l9 5 9-5m-18 4 9 5 9-5"/>',
    mount: '<path d="m2 19 6-9 3 4 5-9 6 14z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    leaf: '<path d="M4 18C1 10 8 4 21 3c0 13-7 18-14 15m-4 3 12-12"/>',
    star: '<path d="m12 2 2.4 7.5L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.5Z"/>',
    file: '<path d="M6 2h8l5 5v15H6zM14 2v6h5"/>',
    palette:
      '<path d="M21 13c-1 3-5 0-7 2s2 6-2 6A9 9 0 1 1 21 13Z"/><circle cx="8" cy="9" r="1"/><circle cx="13" cy="7" r="1"/>',
  };
  const I = (k) =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k] || paths.photo}</svg>`,
    E = esc,
    attr = (t) => `title="${E(t)}" aria-label="${E(t)}"`,
    ext = (u, txt, cl = '') =>
      S.safe(u)
        ? `<a href="${E(S.safe(u))}" target="_blank" rel="noopener noreferrer" class="${cl}">${txt}</a>`
        : '';
  const seeds = {
      en: [
        'Highlands',
        'Historic Cairo',
        'camera',
        'Totoro',
        'Aurora borealis',
        'Rembrandt',
        'red fox',
        'forest',
        'Monet',
        'Cairo',
      ],
      ar: [
        'المرتفعات',
        'القاهرة التاريخية',
        'كاميرا',
        'توتورو',
        'الشفق القطبي',
        'رامبرانت',
        'ثعلب',
        'غابة',
        'مونيه',
        'القاهرة',
      ],
      fr: [
        'Hautes terres',
        'Le Caire historique',
        'appareil photo',
        'Totoro',
        'aurore boréale',
        'Rembrandt',
        'renard roux',
        'forêt',
        'Monet',
        'Le Caire',
      ],
      es: [
        'Tierras altas',
        'El Cairo histórico',
        'cámara',
        'Totoro',
        'aurora boreal',
        'Rembrandt',
        'zorro rojo',
        'bosque',
        'Monet',
        'El Cairo',
      ],
      de: [
        'Hochland',
        'Historisches Kairo',
        'Kamera',
        'Totoro',
        'Polarlicht',
        'Rembrandt',
        'Rotfuchs',
        'Wald',
        'Monet',
        'Kairo',
      ],
      it: [
        'Altopiani',
        'Il Cairo storico',
        'fotocamera',
        'Totoro',
        'aurora boreale',
        'Rembrandt',
        'volpe rossa',
        'foresta',
        'Monet',
        'Il Cairo',
      ],
      pt: [
        'Terras altas',
        'Cairo histórico',
        'câmera',
        'Totoro',
        'aurora boreal',
        'Rembrandt',
        'raposa-vermelha',
        'floresta',
        'Monet',
        'Cairo',
      ],
      tr: [
        'Yaylalar',
        'Tarihi Kahire',
        'kamera',
        'Totoro',
        'kutup ışıkları',
        'Rembrandt',
        'kızıl tilki',
        'orman',
        'Monet',
        'Kahire',
      ],
      ja: [
        '高原',
        'カイロ旧市街',
        'カメラ',
        'トトロ',
        'オーロラ',
        'レンブラント',
        'アカギツネ',
        '森林',
        'モネ',
        'カイロ',
      ],
      zh: ['高地', '历史开罗', '相机', '龙猫', '极光', '伦勃朗', '赤狐', '森林', '莫奈', '开罗'],
    },
    seed = (sc) =>
      (seeds[lang] || seeds.en)[
        Math.max(
          0,
          C.findIndex((x) => x[0] === sc),
        )
      ],
    ar = [
      'صور عامة',
      'صور تاريخية',
      'أيقونات ورموز',
      'أنمي وكرتون',
      'خلفيات',
      'الأشخاص والبورتريه',
      'حيوانات',
      'طبيعة',
      'الفن والتصميم',
      'الأماكن والعمارة',
    ],
    en = [
      'General Images',
      'Historical Images',
      'Icons & Symbols',
      'Anime & Cartoons',
      'Wallpapers',
      'People & Portraits',
      'Animals',
      'Nature',
      'Art & Design',
      'Places & Architecture',
    ];
  function href(q = '', sc = '') {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    p.set('tab', 'images');
    if (S.by(sc)) p.set('collection', sc);
    return '#/search?' + p;
  }
  function remember(q) {
    if (!q) return;
    setRecent([q, ...getRecent().filter((v) => v !== q)]);
    const r = recent();
    store.set(
      'core:image:recent:v11',
      JSON.stringify([q, ...r.filter((v) => v !== q)].slice(0, 8)),
    );
  }
  function recent() {
    try {
      const a = JSON.parse(store.get('core:image:recent:v11', '[]'));
      return Array.isArray(a)
        ? a.filter((v) => typeof v === 'string' && v.length && v.length <= 4000)
        : [];
    } catch {
      return [];
    }
  }
  function search(q, sc = current?.sc || '') {
    q = String(q || '')
      .trim()
      .slice(0, 4000);
    if (!q) return;
    remember(q);
    const h = href(q, sc);
    if (CoreRoute.hash === h) {
      window.scrollTo({ top: 0 });
      return;
    }
    CoreRoute.hash = h;
  }
  function langField() {
    return '';
  }
  const apps = () =>
    `<button type="button" class="im-btn im-apps" data-imapps>${I('grid')}<span>${E(T('Apps'))}</span></button>`;
  function landing() {
    let n = 0;
    const groups = [2, 3, 1, 3, 1],
      rows = groups
        .map(
          (count) =>
            `<div class="im-mosaic row-${count}">${Array.from({ length: count }, () => {
              const i = n++,
                [sc, , art] = C[i];
              return `<a class="im-plate plate-${art}" href="${E(href(seed(sc), sc))}" data-plate="${sc}" aria-label="${E(ar[i] + ' · ' + en[i])}"><span class="im-art" aria-hidden="true"></span><span class="plate-index" dir="ltr">${String(i + 1).padStart(2, '0')} <i></i></span><span class="plate-out" aria-hidden="true">${I('out')}</span><span class="plate-names"><b dir="rtl" lang="ar">${ar[i]}</b><small dir="ltr" lang="en">${en[i]}</small></span></a>`;
            }).join('')}</div>`,
        )
        .join('');
    const rec = [
        ...new Set([...recent(), ...getRecent().filter((v) => typeof v === 'string')]),
      ].slice(0, 4),
      sg = ['wall', 'anime', 'places', 'animals'];
    root.innerHTML = `<div class="im-landing"><div class="im-topbar"><a href="#/" class="im-monogram" aria-label="Core"><b>Core</b><i>/</i><span>IMAGE</span></a><div>${langField()}${apps()}</div></div><div class="im-wrap"><section class="im-hero"><div class="im-hero-art" aria-hidden="true"></div><div class="im-hero-inner"><span class="im-eyebrow"><i></i> ${E(T('Image library'))}</span><h1 dir="ltr">Core <em>Image</em><span>.</span></h1><form id="im-home-form" class="im-search" role="search" autocomplete="off"><button type="submit" ${attr(T('Search'))}>${I('search')}</button><input id="im-q" maxlength="4000" type="search" autocomplete="off" dir="auto" enterkeyhint="search" aria-label="${E(T('Search images…'))}" placeholder="${E(T('Search images…'))}"><button type="button" data-imvisual ${attr(T('Visual search'))}>${I('photo')}</button><button type="button" id="im-mic" ${attr(T('Voice search'))}>${I('mic')}</button></form><div class="im-chips"><small>${E(T('Suggestions'))}</small>${sg.map((v, i) => `<a href="${E(href(seed(v), v))}">${I(['sun', 'star', 'mount', 'leaf'][i])}<bdi>${E(seed(v))}</bdi></a>`).join('')}</div><div class="im-recent">${I('clock')}<span>${E(T('Recent'))}</span>${rec.length ? rec.map((v) => `<a href="${E(href(v))}"><bdi>${E(v)}</bdi></a>`).join('') : `<small>${E(T('No recent searches'))}</small>`}</div></div></section><section class="im-catalog"><div class="im-sectionhead"><div><span class="im-eyebrow" dir="ltr"><i></i> VISUAL INDEX</span><h2>${E(T('Explore collections'))}</h2></div><span class="im-count" dir="ltr">01 — 10</span></div>${rows}</section><div class="im-footer"><span dir="ltr">Core Image</span><div><a href="#/">${E(T('All'))}</a><a href="#/search?tab=categories">${E(T('Categories'))}</a></div></div></div></div>`;
    $('#im-home-form').onsubmit = (e) => {
      e.preventDefault();
      search($('#im-q').value, '');
    };
    $('#im-mic').onclick = () => openVoice($('#im-q'));
  }
  const documents = new Map();
  let current = null,
    dlgState = null,
    dl = null;
  function getState(q, sc) {
    const k = [lang, q, sc].join('\x01');
    if (!documents.has(k)) {
      if (documents.size >= 6) documents.delete(documents.keys().next().value);
      documents.set(k, { y: 0, rails: new Map(), idx: 0 });
    }
    return documents.get(k);
  }
  function snapshot() {
    if (!current) return;
    const s = current.doc;
    s.y = scrollY;
    for (const r of current.rails) {
      r.data.x = r.grid ? 0 : r.list.scrollLeft;
    }
  }
  function dispose(c) {
    if (!c) return;
    c.ctl.abort();
    for (const o of c.observers) o.disconnect();
    c.rails.clear();
  }
  function leave() {
    if (viewer.open) viewer.close();
    dispose(current);
    current = null;
    root.hidden = true;
    root.replaceChildren();
    document.body.classList.remove('im-on', 'im-first');
  }
  function controller(q, sc, doc) {
    return { q, sc, doc, ctl: new AbortController(), rails: new Set(), observers: [], terms: null };
  }
  function term(c) {
    return c.terms || (c.terms = S.terms(c.q, c.ctl.signal));
  }
  const navb = (k, l) =>
    `<button type="button" class="im-ic" data-rail-act="${k}" ${attr(T(l))}>${I(k === 'prev' ? 'left' : 'right')}</button>`;
  function thumb(im, r, large = false) {
    im.alt = r.title;
    im.decoding = 'async';
    im.referrerPolicy = 'no-referrer';
    const urls = [
      ...new Set(
        (large ? [r.url, r.thumb, r.altThumb] : [r.thumb, r.altThumb, r.url]).filter(Boolean),
      ),
    ];
    let idx = 0;
    im.onerror = () => {
      if (++idx < urls.length) {
        im.src = urls[idx];
        return;
      }
      im.onerror = null;
      im.removeAttribute('src');
      im.alt = r.title;
      im.classList.add('im-failed');
      im.parentElement?.classList.add('im-no-thumb');
    };
    im.src = urls[0];
  }
  function rail(c, parent, sc, { grid = false, strip = false, lead = false } = {}) {
    const k = sc + (strip ? '/peek' : ''),
      doc = c.doc || { rails: new Map() };
    let d = doc.rails.get(k);
    if (!d) {
      d = { items: [], seen: new Set(), sources: null, turn: 0, x: 0, errors: 0, tried: 0 };
      doc.rails.set(k, d);
    }
    const el = document.createElement('section');
    el.className =
      'im-rail' + (lead ? ' im-lead' : '') + (grid ? ' im-wide' : '') + (strip ? ' im-strip' : '');
    el.dataset.rail = sc;
    const title = strip ? T('Images') : lead ? T('Wikipedia images') : T(S.by(sc)?.[1] || 'Images'),
      num = C.findIndex((v) => v[0] === sc) + 1,
      id = `im-${strip ? 'peek' : sc}-title`;
    el.setAttribute('aria-labelledby', id);
    el.innerHTML = `<div class="im-rhead"><div><span class="im-kicker" dir="ltr">${strip ? 'CORE IMAGE' : lead ? '01 / WIKIPEDIA' : String(num).padStart(2, '0') + ' / COLLECTION'}</span><h${lead || strip ? '2' : '3'} id="${id}">${lead ? '<i class="im-w">W</i>' : ''}${E(title)}</h${lead || strip ? '2' : '3'}></div><div class="im-rtools">${strip ? `<a class="im-alllink" href="${E(href(c.q))}">${E(T('Open Images'))}${I('out')}</a>` : !grid && !lead ? `<a class="im-alllink" href="${E(href(c.q, sc))}" ${attr(T('View collection'))}>${I('grid')}</a>` : ''}${!grid ? navb('prev', 'Previous') + navb('next', 'Next') : ''}</div></div><div class="im-rlist" ${!grid ? 'tabindex="0"' : ''} role="list" aria-label="${E(title)}"></div><div class="im-rfoot"><small class="im-rstatus" role="status"></small><button type="button" class="im-rmore" data-rail-act="more"></button></div>`;
    parent.append(el);
    const list = el.querySelector('.im-rlist'),
      status = el.querySelector('.im-rstatus'),
      more = el.querySelector('.im-rmore'),
      r = { el, list, d, data: d, grid, sc, ctx: c, busy: false, load, x: 0 };
    c.rails.add(r);
    let drawn = 0,
      user = false;
    const alive = () => !c.ctl.signal.aborted && el.isConnected;
    function append() {
      const f = document.createDocumentFragment();
      while (drawn < d.items.length) {
        const i = drawn++,
          a = d.items[i],
          card = document.createElement('div');
        card.className = 'im-entry';
        card.setAttribute('role', 'listitem');
        card.innerHTML = `<button type="button" class="im-item" data-ii="${i}"><span class="im-thumb${a.tint ? ' im-tint' : ''}"><span class="im-placeholder">${I('photo')}</span><img ${i > 3 ? 'loading="lazy"' : ''} alt=""></span><span class="im-item-meta"><small dir="ltr">${E(a.via)}${['dog', 'cat', 'fox'].includes(a.id) ? ' · ' + E(Hub.L('عيّنة', 'sample')) : ''}</small><b dir="auto">${E(a.title)}</b></span></button>`;
        thumb(card.querySelector('img'), a);
        f.append(card);
      }
      list.append(f);
    }
    function can() {
      return !d.sources || d.sources.some((x) => !x.done && !x.err);
    }
    function update() {
      const n = d.items.length,
        dc = !!d.sources && !can(),
        fail = d.sources?.some((x) => x.err);
      el.dataset.state = n
        ? 'ok'
        : r.busy
          ? 'loading'
          : offline()
            ? 'offline'
            : dc && fail
              ? 'failed'
              : dc
                ? 'empty'
                : 'idle';
      el.setAttribute('aria-busy', String(r.busy));
      list.classList.toggle('im-skeleton', !n && r.busy);
      list.hidden = !n && !r.busy;
      const brands = [...new Set(d.items.map((x) => x.via))].join(' · ');
      status.textContent = offline()
        ? T('Offline preview')
        : r.busy
          ? T('Loading…')
          : !n && dc
            ? T(fail ? 'Sources unavailable' : 'No matching images')
            : n
              ? brands
              : '';
      more.hidden =
        offline() ||
        r.busy ||
        n >= 160 ||
        (strip && !!n) ||
        (dc && !fail) ||
        (!d.sources && !r.started);
      more.textContent = T(dc && fail ? 'Retry' : 'Load more images');
      for (const b of el.querySelectorAll('[data-rail-act=prev],[data-rail-act=next]'))
        b.disabled = !n;
    }
    async function load(force = false) {
      if (r.busy || !alive() || offline() || d.items.length >= 160 || (strip && d.items.length)) {
        update();
        return;
      }
      r.busy = true;
      r.started = true;
      update();
      try {
        const t = await term(c);
        if (!alive()) return;
        if (!d.sources)
          d.sources = (
            lead ? ['wiki'] : strip ? ['wiki', 'openv', 'commons'] : S.providers(sc, t)
          ).map((id) => ({ id, cur: null, done: false, err: false }));
        if (force && !can())
          for (const v of d.sources)
            if (v.err) {
              v.err = false;
              v.done = false;
            }
        let attempts = 0,
          added = 0;
        while (!added && attempts < d.sources.length + 1 && alive() && can()) {
          const i = d.turn++ % d.sources.length,
            v = d.sources[i];
          if (v.done || v.err) continue;
          attempts++;
          try {
            const p = await S.read(v.id, t, lead ? 'lead' : sc, v.cur, c.ctl.signal);
            if (!alive()) return;
            v.done = p.next == null || p.next === v.cur;
            v.cur = p.next;
            for (const a of p.items) {
              const key = S.key(a);
              if (!d.seen.has(key) && d.items.length < (strip ? 10 : 160)) {
                d.seen.add(key);
                d.items.push(a);
                added++;
              }
            }
          } catch {
            if (!alive()) return;
            v.err = true;
          }
        }
        if (alive()) append();
      } catch {
      } finally {
        r.busy = false;
        if (alive()) update();
      }
    }
    append();
    update();
    requestAnimationFrame(() => {
      if (alive() && d.x) list.scrollLeft = d.x;
    });
    el.onclick = (e) => {
      const b = e.target.closest('[data-ii],[data-rail-act]');
      if (!b) return;
      if (b.hasAttribute('data-ii')) {
        detail(r, +b.dataset.ii, b);
        return;
      }
      const a = b.dataset.railAct;
      if (a === 'more') void load(true);
      else {
        user = true;
        const dir = getComputedStyle(list).direction === 'rtl' ? -1 : 1,
          step = (a === 'prev' ? -1 : 1) * dir;
        list.scrollBy({
          left: step * Math.max(160, list.clientWidth * 0.79),
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
        if (a === 'next' && list.scrollWidth - list.clientWidth - Math.abs(list.scrollLeft) < 110)
          void load();
      }
    };
    for (const ev of ['pointerdown', 'wheel', 'keydown', 'touchstart'])
      list.addEventListener(
        ev,
        () => {
          user = true;
        },
        { passive: true },
      );
    list.addEventListener(
      'scroll',
      () => {
        if (user && list.scrollWidth - list.clientWidth - Math.abs(list.scrollLeft) < 160) {
          user = false;
          void load();
        }
      },
      { passive: true },
    );
    if (grid) {
      const ob = new IntersectionObserver(
        (en) => {
          if (user && en.some((x) => x.isIntersecting) && !r.busy && can()) {
            user = false;
            void load();
          }
        },
        { rootMargin: '0px' },
      );
      for (const ev of ['wheel', 'touchstart', 'keydown'])
        el.addEventListener(
          ev,
          () => {
            user = true;
          },
          { passive: true },
        );
      ob.observe(more);
      c.observers.push(ob);
    }
    if (!d.items.length && !offline()) {
      if (lead || strip || grid) void load();
      else if ('IntersectionObserver' in window) {
        const ob = new IntersectionObserver(
          (x) => {
            if (x.some((v) => v.isIntersecting)) {
              ob.disconnect();
              void load();
            }
          },
          { rootMargin: '160px 0px' },
        );
        ob.observe(el);
        c.observers.push(ob);
      } else void load();
    }
    return r;
  }
  function open(e, p) {
    const q = e.q,
      sc = S.by(p.get('collection'))?.[0] || '',
      doc = getState(q, sc);
    current = controller(q, sc, doc);
    const c = current;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.hidden = false;
    document.body.classList.add('im-on');
    document.body.classList.toggle('im-first', !q);
    document.title = q ? q + ' · Core Image' : 'Core Image';
    if (!q) {
      landing();
      return c;
    }
    remember(q);
    root.innerHTML = `<div class="im-results"><div class="im-resultbar im-wrap"><a class="im-resultbrand" href="${href()}" dir="ltr"><i></i>Core <em>Image</em></a><div>${langField()}${apps()}</div></div><div class="im-wrap"><div class="im-queryline"><h1>${E(sc ? T(S.by(sc)[1]) : T('Image results'))}</h1><bdi>${E(q)}</bdi></div><div class="im-scopes"><a href="${E(href(q))}" ${!sc ? 'aria-current="page"' : ''}>${E(T('All collections'))}</a>${C.map(([id, key]) => `<a href="${E(href(q, id))}" ${id === sc ? 'aria-current="page"' : ''}>${E(T(key))}</a>`).join('')}</div><div id="im-wiki"></div></div><div id="im-deck-slot"></div><div id="im-rails" class="im-wrap"></div></div>`;
    rail(c, $('#im-wiki'), 'lead', { lead: true });
    for (const [id] of sc ? [S.by(sc)] : C) rail(c, $('#im-rails'), id, { grid: !!sc });
    return c;
  }
  function detail(r, i, trigger) {
    const a = r.d.items[i];
    if (!a) return;
    dl?.abort();
    dl = null;
    dlgState = { r, i, trigger: trigger || dlgState?.trigger };
    viewer.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const label = T(a.file ? 'Open original' : 'Open preview');
    viewer.innerHTML = `<div class="im-viewhead"><b dir="ltr">Core <em>Image</em></b><span dir="ltr">${String(i + 1).padStart(2, '0')} / ${r.d.items.length}</span><button type="button" data-vact="close" class="im-ic" ${attr(T('Close'))}>${I('x')}</button></div><div class="im-viewbody"><div class="im-canvas${a.tint ? ' im-tint' : ''}"><span class="im-placeholder">${I('photo')}</span><img alt=""><div class="im-viewnav"><button data-vact="prev" type="button" class="im-ic" ${i === 0 ? 'disabled' : ''} ${attr(T('Previous'))}>${I('left')}</button><button data-vact="next" type="button" class="im-ic" ${i + 1 >= r.d.items.length ? 'disabled' : ''} ${attr(T('Next'))}>${I('right')}</button></div></div><div class="im-info"><span class="im-kicker" dir="ltr">${E(a.via)}</span><h2 dir="auto" id="im-detail-title">${E(a.title)}</h2>${a.author ? `<p dir="auto">${E(a.author)}</p>` : ''}<small dir="ltr">${E([a.width && a.height ? a.width + ' × ' + a.height : '', a.stamp].filter(Boolean).join(' · '))}</small><div class="im-rights"><b>${E(T('License'))}</b>${a.licenseURL ? ext(a.licenseURL, E(a.license || T('Check source terms')) + ' ↗') : E(a.license || T('Check source terms'))}</div><div class="im-detail-links">${ext(a.page, I('out') + E(T('Source page')), 'im-btn')}${ext(a.url, I('photo') + E(label), 'im-btn')}<button data-vact="dl" type="button" class="im-primary">${I('down')}${E(T(a.file ? 'Download' : 'Download preview'))}</button><button class="im-btn" type="button" data-vact="copy">${I('link')}${E(T('Copy link'))}</button></div><p role="status" id="im-dl-status"></p></div></div>`;
    thumb(viewer.querySelector('.im-canvas img'), a, true);
    if (!viewer.open) viewer.showModal();
  }
  async function download(a, b) {
    dl?.abort();
    const ctl = new AbortController();
    dl = ctl;
    const st = $('#im-dl-status'),
      tm = setTimeout(() => ctl.abort(), 18000);
    b.disabled = true;
    st.textContent = T('Loading…');
    try {
      const res = await fetch(a.url, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: ctl.signal,
      });
      const type = (res.headers.get('content-type') || '').split(';')[0];
      if (
        !res.ok ||
        !/^image\/(?:png|jpeg|gif|webp|avif|svg\+xml|bmp|tiff|x-icon)$/i.test(type) ||
        Number(res.headers.get('content-length')) > 24e6
      )
        throw Error();
      const chunks = [];
      let len = 0;
      const reader = res.body.getReader();
      for (;;) {
        const v = await reader.read();
        if (v.done) break;
        if ((len += v.value.length) > 24e6) {
          await reader.cancel();
          throw Error();
        }
        chunks.push(v.value);
      }
      if (dl !== ctl || !len || !st.isConnected) return;
      const url = URL.createObjectURL(new Blob(chunks, { type })),
        l = document.createElement('a');
      l.href = url;
      l.download =
        (a.title || 'Core Image').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 95) +
        '.' +
        ({ 'image/jpeg': 'jpg', 'image/svg+xml': 'svg' }[type] || type.split('/')[1]);
      viewer.append(l);
      l.click();
      l.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      st.textContent = T('Download ready');
    } catch {
      if (st.isConnected) st.textContent = T('Use the original link to save this image.');
    } finally {
      clearTimeout(tm);
      if (b.isConnected) b.disabled = false;
    }
  }
  viewer.onclick = async (e) => {
    if (e.target === viewer) {
      viewer.close();
      return;
    }
    const b = e.target.closest('[data-vact]');
    if (!b || !dlgState) return;
    const { r, i } = dlgState,
      a = r.d.items[i],
      k = b.dataset.vact;
    if (k === 'close') viewer.close();
    if (k === 'next' || k === 'prev') detail(r, i + (k === 'next' ? 1 : -1));
    if (k === 'dl') void download(a, b);
    if (k === 'copy')
      try {
        await navigator.clipboard.writeText(a.page);
        $('#im-dl-status').textContent = T('Copied');
      } catch {
        if ($('#im-dl-status')) $('#im-dl-status').textContent = a.page;
      }
  };
  viewer.addEventListener('close', () => {
    dl?.abort();
    dl = null;
    const b = dlgState?.trigger;
    dlgState = null;
    viewer.replaceChildren();
    if (b?.isConnected) b.focus({ preventScroll: true });
  });
  viewer.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || !dlgState) return;
    e.preventDefault();
    const { r, i } = dlgState;
    detail(r, i + ((e.key === 'ArrowRight') === (lang !== 'ar') ? 1 : -1));
  };
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-imapps]')) {
      setLauncher(true);
      return;
    }
    if (e.target.closest('[data-imvisual]')) Visual11.go($('#im-q')?.value || '');
    const p = e.target.closest('[data-plate]');
    if (p) {
      const sc = p.dataset.plate;
      S.hint(seed(sc), seeds.en[C.findIndex((v) => v[0] === sc)]);
    }
  });
  document.addEventListener('change', (e) => {
    if (!e.target.matches('[data-imlang]') || !Locale11.codes.includes(e.target.value)) return;
    lang = e.target.value;
    store.set('lang', lang);
    store.set('core:lang:manual', '1');
    applyLang();
    route();
  });
  return {
    open,
    leave,
    snapshot,
    current: () => current,
    search,
    href,
    rail,
    controller,
    dispose,
    I,
    ext,
    langField,
    offline,
    remember,
    seeds,
    seed,
  };
})();

/* ============================================================================
 * [SECTION B] CORE VIDEO SEARCH & DEDICATED WATCH PAGE (Video11)
 * Standard search tab (#sr-head stays visible). Categories mosaic when empty,
 * top general slider + #cs-scene search windows + 6 category sliders when
 * searching (5-6 YouTube -> 5-6 external -> continue YouTube).
 * Clicking any video opens an in-page Watch View with Back button (never modal).
 * Note: S7 (Library of Congress loc.gov) timed out / CORS-blocked in live tests
 * and was cleanly excluded per instructions.
 * ============================================================================ */
/* Shared stroke icons for the Video, Audio, Islamic and strip modules (one registry instead of four copies). */
const Glyph11 = (() => {
  const P = {
    play: '<polygon points="8,5 19,12 8,19" fill="currentColor" stroke="none"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    out: '<path d="M6 18 18 6M8 6h10v10"/>',
    left: '<path d="m14.5 5-7 7 7 7"/>',
    right: '<path d="m9.5 5 7 7-7 7"/>',
    cats: '<path d="m3 8 9-5 9 5-9 5zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M15 5V4H4v11h1"/>',
    video: '<rect x="2.5" y="5" width="14" height="14" rx="2.5"/><path d="m16.5 10 5-3v10l-5-3z"/>',
    wave: '<path d="M4 13v-2m4 5V8m4 9V5m4 11V9m4 5v-4"/>',
    search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5V5.5M8 7h8M8 10.5h8"/>',
    scroll:
      '<path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zm0 16a2 2 0 0 1-2-2v-2h4v2a2 2 0 0 1-2 2zM10 9h6m-6 4h6"/>',
    lamp: '<path d="M9 21h6m-5-3h4m-2-15c-3.3 0-6 2.5-6 6 0 2.3 1.2 3.6 2.3 4.7.6.6.7 1.3.7 1.3h6s.1-.7.7-1.3C16.8 12.6 18 11.3 18 9c0-3.5-2.7-6-6-6z"/>',
    scale: '<path d="M12 3v18M5 21h14M6 7h12M6 7 3 13a3 3 0 0 0 6 0zm12 0-3 6a3 3 0 0 0 6 0z"/>',
    beads:
      '<circle cx="12" cy="4" r="1.6"/><circle cx="7" cy="7" r="1.6"/><circle cx="17" cy="7" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/><path d="M12 19v3"/>',
    shelf: '<path d="M3 21h18M5 21V5h4v16m2 0V8h4v13m2 0V3l3 1v17"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="2.6"/>',
    image:
      '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3-2.5L20 17"/>',
    more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    check: '<path d="m4 12 5 5 11-11"/>',
    reset: '<path d="M3 10a8.5 8.5 0 1 1 1.8 7.7M3 4v6h6"/>',
    warn: '<path d="M12 3 2 21h20zM12 10v5m0 3v.5"/>',
    toggle:
      '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="8" cy="12" r="3" fill="currentColor" stroke="none"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    layers: '<path d="m2.5 8 9.5-5 9.5 5-9.5 5zM3 12l9 5 9-5m-18 4 9 5 9-5"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    audio: '<path d="M4 10v4h3l4 4V6L7 10zM15 9a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12"/>',
    clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 6.5v6l3.8 2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    photo:
      '<rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m3.5 17 5.8-5.2 3.7 3.2 3.9-4 4.1 4.2"/>',
    mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v4m-3.5 0h7"/>',
  };
  return {
    P,
    svg: (k, fallback = '', sw = 1.75) =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || P[fallback] || ''}</svg>`,
  };
})();

/* Generated card artwork for the Video, Audio and Islamic collections (AI-generated images hosted on the Core CDN). */
const ART11 = {
  vd_general: 'https://ik.imagekit.io/1lbs7ykk4/vd-general_Z7wTCo45y.jpg',
  vd_history: 'https://ik.imagekit.io/1lbs7ykk4/vd-history_ErPFsAGUd.jpg',
  vd_science: 'https://ik.imagekit.io/1lbs7ykk4/vd-science_bzMOHdl4G3.jpg',
  vd_education: 'https://ik.imagekit.io/1lbs7ykk4/vd-education_jKsZ6pV6j.jpg',
  vd_animation: 'https://ik.imagekit.io/1lbs7ykk4/vd-animation_dc-4pnG2p.jpg',
  vd_culture: 'https://ik.imagekit.io/1lbs7ykk4/vd-culture_1q1UrMcO0B.jpg',
  vd_shorts: 'https://ik.imagekit.io/1lbs7ykk4/vd-shorts_ecZDbbTdPN.jpg',
  au_quran: 'https://ik.imagekit.io/1lbs7ykk4/au-quran_igtMjChx6.jpg',
  au_books: 'https://ik.imagekit.io/1lbs7ykk4/au-books_e0CdEMPi_3.jpg',
  au_tafsir: 'https://ik.imagekit.io/1lbs7ykk4/au-tafsir_6z5j33N8f.jpg',
  au_hadith: 'https://ik.imagekit.io/1lbs7ykk4/au-hadith_M8D9lgry3.jpg',
  au_adhkar: 'https://ik.imagekit.io/1lbs7ykk4/au-adhkar_QWDZ07Cp-Z.jpg',
  au_lectures: 'https://ik.imagekit.io/1lbs7ykk4/au-lectures_PW9CPqgLp.jpg',
  au_radio: 'https://ik.imagekit.io/1lbs7ykk4/au-radio_e6r52ChPUE.jpg',
  au_science: 'https://ik.imagekit.io/1lbs7ykk4/au-science_KluDqWQ7_.jpg',
  au_kids: 'https://ik.imagekit.io/1lbs7ykk4/au-kids_4cOxKDghK6.jpg',
  au_calm: 'https://ik.imagekit.io/1lbs7ykk4/au-calm_3oLFOAm_1.jpg',
  is_quran: 'https://ik.imagekit.io/1lbs7ykk4/au-quran_igtMjChx6.jpg',
  is_hadith: 'https://ik.imagekit.io/1lbs7ykk4/is-hadith_1BpCa8qP2.jpg',
  is_tafsir: 'https://ik.imagekit.io/1lbs7ykk4/au-tafsir_6z5j33N8f.jpg',
  is_fiqh: 'https://ik.imagekit.io/1lbs7ykk4/is-fiqh_TCbYCxaTe1.jpg',
  is_adhkar: 'https://ik.imagekit.io/1lbs7ykk4/is-adhkar_UUtaM-9Ve.jpg',
  is_library: 'https://ik.imagekit.io/1lbs7ykk4/is-library_DGS_e6MM1f.jpg',
};
