/* --- modules/app/09-proxy-pool.js --- */
const ProxyPool11 = (() => {
  'use strict';
  const BASE_RELAYS = [
    {
      id: 'corsdev-raw',
      host: 'proxy.cors.dev',
      build: (u) => 'https://proxy.cors.dev/raw?url=' + encodeURIComponent(u),
      mode: 'raw',
    },
    {
      id: 'corsdev-dir',
      host: 'proxy.cors.dev',
      build: (u) => 'https://proxy.cors.dev/' + u,
      mode: 'raw',
    },
    {
      id: 'valrun-gw',
      host: 'web-gateway-42.val.run',
      build: (u) => 'https://web-gateway-42.val.run/proxy?url=' + encodeURIComponent(u),
      mode: 'raw',
    },
    {
      id: 'corx-cf',
      host: 'corx.envx.cn',
      build: (u) =>
        'https://corx.envx.cn/fetch?url=' +
        encodeURIComponent(u) +
        '&corx-key=corx_wurhkSx9Z5GkXBs85bu8iyqJ-963qATW',
      mode: 'raw',
    },
    {
      id: 'hexlet-raw',
      host: 'allorigins.hexlet.app',
      build: (u) => 'https://allorigins.hexlet.app/raw?url=' + encodeURIComponent(u),
      mode: 'raw',
    },
    {
      id: 'hexlet-get',
      host: 'allorigins.hexlet.app',
      build: (u) => 'https://allorigins.hexlet.app/get?url=' + encodeURIComponent(u),
      mode: 'allorigins',
    },
    {
      id: 'allorig-raw',
      host: 'api.allorigins.win',
      build: (u) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
      mode: 'raw',
    },
    {
      id: 'allorig-get',
      host: 'api.allorigins.win',
      build: (u) => 'https://api.allorigins.win/get?url=' + encodeURIComponent(u),
      mode: 'allorigins',
    },
    {
      id: 'codetabs',
      host: 'api.codetabs.com',
      build: (u) => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u),
      mode: 'raw',
    },
  ];

  let dynamicRelays = [];
  let pipedInstances = ['https://api.piped.private.coffee', 'https://pipedapi.ducks.party'];
  const stats = new Map();
  let cursor = Math.floor(Math.random() * 100);
  let lastRefresh = 0;
  const ytCache = new Map();
  const webCache = new Map();

  function syncTrace() {
    if (typeof Trace11 !== 'undefined' && Trace11.setProxies) {
      const list = new Set();
      for (const r of [...BASE_RELAYS, ...dynamicRelays]) list.add(r.host);
      for (const p of pipedInstances) {
        try {
          list.add(new URL(p).hostname);
        } catch {}
      }
      Trace11.setProxies([...list]);
    }
  }

  async function refreshSources() {
    const now = Date.now();
    if (now - lastRefresh < 600000) return;
    lastRefresh = now;
    try {
      const ctl = new AbortController();
      const tm = setTimeout(() => ctl.abort(), 5000);
      const r = await window.fetch(
        'https://raw.githubusercontent.com/TeamPiped/documentation/main/content/docs/public-instances/index.md',
        {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal: ctl.signal,
        },
      );
      clearTimeout(tm);
      if (r.ok) {
        const md = await r.text();
        const found = [
          ...new Set(md.match(/https:\/\/[a-z0-9.-]*(?:pipedapi|api\.piped)[a-z0-9.-]*/gi) || []),
        ];
        if (found.length) {
          pipedInstances = [
            ...new Set([
              'https://api.piped.private.coffee',
              'https://pipedapi.ducks.party',
              ...found,
            ]),
          ].slice(0, 10);
          syncTrace();
        }
      }
    } catch {}
  }

  function pickRelays(count = 5, filterFn = null) {
    void refreshSources();
    syncTrace();
    const now = Date.now();
    const all = [...BASE_RELAYS, ...dynamicRelays].filter((r) => !filterFn || filterFn(r));
    const healthy = all.filter((r) => (stats.get(r.id)?.coolUntil || 0) <= now);
    const pool = healthy.length >= count ? healthy : all;
    const start = cursor++ % pool.length;
    const rotated = pool.slice(start).concat(pool.slice(0, start));
    // Add slight randomized shuffle while keeping faster relays favored
    const scored = rotated
      .map((r, idx) => {
        const st = stats.get(r.id) || { ms: 950, ok: 0, fail: 0 };
        const penalty = st.fail * 260 + ((st.coolUntil || 0) > now ? 4000 : 0);
        return { r, score: st.ms + penalty + idx * 35 + Math.random() * 240 };
      })
      .sort((a, b) => a.score - b.score);
    const chosen = [];
    const seenUrlPrefix = new Set();
    for (const item of scored) {
      if (chosen.length >= count) break;
      if (!seenUrlPrefix.has(item.r.id)) {
        seenUrlPrefix.add(item.r.id);
        chosen.push(item.r);
      }
    }
    return chosen;
  }

  function markOk(id, ms) {
    const cur = stats.get(id) || { ms: 900, ok: 0, fail: 0, coolUntil: 0 };
    cur.ms = Math.round(cur.ms * 0.65 + ms * 0.35);
    cur.ok++;
    cur.fail = Math.max(0, cur.fail - 1);
    cur.coolUntil = 0;
    stats.set(id, cur);
  }

  function markFail(id, status = 0) {
    const cur = stats.get(id) || { ms: 1600, ok: 0, fail: 0, coolUntil: 0 };
    cur.fail++;
    if (status === 429 || status === 403 || cur.fail >= 3) {
      cur.coolUntil = Date.now() + (status === 429 ? 90000 : 35000);
    }
    stats.set(id, cur);
  }

  async function fetchViaRelay(relay, targetUrl, signal, ms = 8500) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    // proxy.cors.dev rejects URLs with credential-like query param names
    if (
      relay.host === 'proxy.cors.dev' &&
      /[?&](?:key|api_key|token|secret|auth)=/i.test(targetUrl)
    ) {
      throw Error('skip-corsdev-param');
    }
    const local = new AbortController();
    const onAbort = () => local.abort();
    signal?.addEventListener('abort', onAbort, { once: true });
    const tm = setTimeout(() => local.abort(), ms);
    const t0 = performance.now();
    try {
      const pUrl = relay.build(targetUrl);
      const r = await window.fetch(pUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: local.signal,
      });
      if (!r.ok) {
        markFail(relay.id, r.status);
        throw Error('HTTP ' + r.status);
      }
      let text = await r.text();
      if (relay.mode === 'allorigins') {
        const parsed = JSON.parse(text);
        text = String(parsed?.contents || '');
      }
      if (!text || text.length < 16) {
        markFail(relay.id, 0);
        throw Error('empty');
      }
      markOk(relay.id, performance.now() - t0);
      return text;
    } catch (e) {
      if (!signal?.aborted) markFail(relay.id, 0);
      throw e;
    } finally {
      clearTimeout(tm);
      signal?.removeEventListener('abort', onAbort);
    }
  }

  async function raceText(targetUrl, { count = 5, signal, ms = 8500, validate = null } = {}) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const relays = pickRelays(count);
    const groupCtl = new AbortController();
    const onOuter = () => groupCtl.abort();
    signal?.addEventListener('abort', onOuter, { once: true });
    try {
      const winner = await Promise.any(
        relays.map(async (relay) => {
          const txt = await fetchViaRelay(relay, targetUrl, groupCtl.signal, ms);
          if (validate && !validate(txt)) throw Error('invalid-payload');
          return txt;
        }),
      );
      groupCtl.abort();
      return winner;
    } finally {
      groupCtl.abort();
      signal?.removeEventListener('abort', onOuter);
    }
  }

  function decodeEntity(str) {
    if (!str) return '';
    const el = document.createElement('textarea');
    el.innerHTML = String(str).replace(/<[^>]*>/g, ' ');
    return el.value.replace(/\s+/g, ' ').trim();
  }

  function unwrapRedirectUrl(raw) {
    if (!raw) return '';
    let s = String(raw).replace(/&amp;/g, '&').trim();
    if (s.startsWith('//')) s = 'https:' + s;
    try {
      const u = new URL(s);
      if (/duckduckgo\.com$/i.test(u.hostname) && u.searchParams.get('uddg')) {
        return u.searchParams.get('uddg') || '';
      }
      if (/bing\.com$/i.test(u.hostname) && /^\/ck\/a/i.test(u.pathname)) {
        const t = u.searchParams.get('u') || '';
        if (t.startsWith('a1')) {
          const b64 = t.slice(2).replace(/-/g, '+').replace(/_/g, '/');
          return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
        }
      }
      return u.href;
    } catch {
      return '';
    }
  }

  function parseDdgHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const out = [];
    for (const node of doc.querySelectorAll('.result, .web-result')) {
      const a = node.querySelector('a.result__a, h2 a');
      if (!a) continue;
      const href = unwrapRedirectUrl(a.getAttribute('href') || '');
      const title = decodeEntity(a.textContent);
      const sn = decodeEntity(
        node.querySelector('.result__snippet, .result__extras__url')?.textContent || '',
      );
      if (href && /^https?:\/\//i.test(href) && title && !/duckduckgo\.com/i.test(href)) {
        out.push({ title, url: href, snippet: sn, via: 'DuckDuckGo' });
      }
    }
    return out;
  }

  function parseBingHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const out = [];
    for (const li of doc.querySelectorAll('li.b_algo')) {
      const a = li.querySelector('h2 a');
      if (!a) continue;
      const href = unwrapRedirectUrl(a.getAttribute('href') || '');
      const title = decodeEntity(a.textContent);
      const sn = decodeEntity(
        li.querySelector('.b_caption p, .b_lineclamp2, .b_lineclamp3')?.textContent || '',
      );
      if (href && /^https?:\/\//i.test(href) && title && !/bing\.com\/search/i.test(href)) {
        out.push({ title, url: href, snippet: sn, via: 'Bing' });
      }
    }
    return out;
  }

  async function scrapeWeb(query, signal) {
    const q = String(query || '').trim();
    if (!q) return [];
    const hit = webCache.get(q);
    if (hit && hit.exp > Date.now()) return hit.rows;
    const ddgUrl = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q);
    const bingUrl =
      'https://www.bing.com/search?q=' +
      encodeURIComponent(q) +
      '&setlang=' +
      (typeof lang !== 'undefined' ? lang : 'ar');
    const relays = pickRelays(6);
    const groupCtl = new AbortController();
    const onOuter = () => groupCtl.abort();
    signal?.addEventListener('abort', onOuter, { once: true });
    try {
      const tasks = relays.map(async (relay, i) => {
        const useBing = i % 2 === 1;
        const txt = await fetchViaRelay(relay, useBing ? bingUrl : ddgUrl, groupCtl.signal, 7500);
        const rows = useBing ? parseBingHtml(txt) : parseDdgHtml(txt);
        if (rows.length < 2) throw Error('no-web-rows');
        return rows;
      });
      const rows = await Promise.any(tasks);
      groupCtl.abort();
      if (webCache.size > 40) webCache.delete(webCache.keys().next().value);
      webCache.set(q, { exp: Date.now() + 240000, rows });
      return rows;
    } finally {
      groupCtl.abort();
      signal?.removeEventListener('abort', onOuter);
    }
  }

  function parseYtInitialData(html) {
    const idx = html.indexOf('ytInitialData');
    if (idx < 0) return [];
    const start = html.indexOf('{', idx);
    if (start < 0) return [];
    let depth = 0,
      inStr = false,
      escCh = false,
      end = -1;
    for (let i = start; i < html.length; i++) {
      const ch = html[i];
      if (inStr) {
        if (escCh) escCh = false;
        else if (ch === '\\') escCh = true;
        else if (ch === '"') inStr = false;
      } else {
        if (ch === '"') inStr = true;
        else if (ch === '{') depth++;
        else if (ch === '}') {
          depth--;
          if (depth === 0) {
            end = i + 1;
            break;
          }
        }
      }
    }
    if (end < 0) return [];
    let data;
    try {
      data = JSON.parse(html.slice(start, end));
    } catch {
      return [];
    }
    const found = [];
    const seen = new Set();
    function walk(node) {
      if (!node || typeof node !== 'object' || found.length >= 42) return;
      if (node.videoRenderer && node.videoRenderer.videoId) {
        const v = node.videoRenderer;
        const id = String(v.videoId);
        if (/^[A-Za-z0-9_-]{11}$/.test(id) && !seen.has(id)) {
          seen.add(id);
          const title = (
            v.title?.runs?.map((r) => r.text).join('') ||
            v.title?.simpleText ||
            ''
          ).trim();
          const author = (
            v.ownerText?.runs?.[0]?.text ||
            v.longBylineText?.runs?.[0]?.text ||
            ''
          ).trim();
          const duration = (
            v.lengthText?.simpleText ||
            v.thumbnailOverlays?.find((o) => o.thumbnailOverlayTimeStatusRenderer)
              ?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText ||
            ''
          ).trim();
          const views = (
            v.shortViewCountText?.simpleText ||
            v.viewCountText?.simpleText ||
            ''
          ).trim();
          const stamp = (v.publishedTimeText?.simpleText || '').trim();
          const desc = (
            v.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((r) => r.text).join('') || ''
          ).trim();
          if (title) {
            found.push({
              videoId: id,
              title,
              author,
              duration,
              views,
              stamp,
              description: desc,
              thumb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
              page: 'https://www.youtube.com/watch?v=' + id,
              embed: 'https://www.youtube-nocookie.com/embed/' + id,
              via: 'YouTube',
              kind: 'yt',
            });
          }
        }
        return;
      }
      if (Array.isArray(node)) {
        for (const item of node) walk(item);
      } else {
        for (const k of Object.keys(node)) walk(node[k]);
      }
    }
    walk(data);
    return found;
  }

  function parseBingYoutubeHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const out = [];
    const seen = new Set();
    for (const el of doc.querySelectorAll('[m], .mc_vtvc, a[href*="youtube.com/watch"]')) {
      const mAttr = el.getAttribute?.('m');
      let url = '',
        title = '',
        dur = '',
        pub = '';
      if (mAttr) {
        try {
          const mObj = JSON.parse(mAttr);
          url = mObj.murl || mObj.purl || '';
          title = mObj.t || '';
          dur = mObj.du || '';
        } catch {}
      }
      if (!url) url = el.getAttribute?.('href') || '';
      const idMatch = String(url + ' ' + (mAttr || '')).match(
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/,
      );
      if (!idMatch) continue;
      const id = idMatch[1];
      if (seen.has(id)) continue;
      if (!title)
        title = decodeEntity(
          el.querySelector?.('.mc_vtvc_title, strong, h3')?.textContent ||
            el.getAttribute?.('title') ||
            '',
        );
      if (!dur) dur = decodeEntity(el.querySelector?.('.mc_bc_rc, .vrh_dur')?.textContent || '');
      pub = decodeEntity(
        el.querySelector?.('.mc_vtvc_meta_row_channel, .vrh_ch')?.textContent || '',
      );
      if (!title) continue;
      seen.add(id);
      out.push({
        videoId: id,
        title: decodeEntity(title),
        author: pub || 'YouTube',
        duration: dur,
        views: '',
        stamp: '',
        description: '',
        thumb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
        page: 'https://www.youtube.com/watch?v=' + id,
        embed: 'https://www.youtube-nocookie.com/embed/' + id,
        via: 'YouTube',
        kind: 'yt',
      });
    }
    return out;
  }

  function fmtDurSec(sec) {
    const n = Math.max(0, Math.round(Number(sec) || 0));
    if (!n) return '';
    const h = Math.floor(n / 3600),
      m = Math.floor((n % 3600) / 60),
      s = n % 60;
    return h
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${m}:${String(s).padStart(2, '0')}`;
  }

  async function fetchPipedNode(base, query, signal) {
    const local = new AbortController();
    const onAbort = () => local.abort();
    signal?.addEventListener('abort', onAbort, { once: true });
    const tm = setTimeout(() => local.abort(), 6800);
    try {
      const u =
        base.replace(/\/$/, '') + '/search?q=' + encodeURIComponent(query) + '&filter=videos';
      const r = await window.fetch(u, {
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: local.signal,
      });
      if (!r.ok) throw Error('HTTP ' + r.status);
      const d = await r.json();
      const items = (d?.items || []).flatMap((v) => {
        const id = String(v.url || '').match(/v=([A-Za-z0-9_-]{11})/)?.[1];
        if (!id || !v.title) return [];
        return [
          {
            videoId: id,
            title: String(v.title).trim(),
            author: String(v.uploaderName || '').trim(),
            duration: fmtDurSec(v.duration),
            views: v.views > 0 ? Number(v.views).toLocaleString() : '',
            stamp: String(v.uploadedDate || '').trim(),
            description: String(v.shortDescription || '').trim(),
            thumb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
            page: 'https://www.youtube.com/watch?v=' + id,
            embed: 'https://www.youtube-nocookie.com/embed/' + id,
            via: 'YouTube',
            kind: 'yt',
          },
        ];
      });
      if (items.length < 3) throw Error('empty-piped');
      return items;
    } finally {
      clearTimeout(tm);
      signal?.removeEventListener('abort', onAbort);
    }
  }

  async function scrapeYouTube(query, signal) {
    const q = String(query || '').trim();
    if (!q) return [];
    const hit = ytCache.get(q);
    if (hit && hit.exp > Date.now()) return hit.items.slice();

    const relays = pickRelays(5);
    const groupCtl = new AbortController();
    const onOuter = () => groupCtl.abort();
    signal?.addEventListener('abort', onOuter, { once: true });

    const ytUrl =
      'https://www.youtube.com/results?search_query=' +
      encodeURIComponent(q) +
      '&sp=EgIQAQ%253D%253D';
    const bingVidUrl =
      'https://www.bing.com/videos/search?q=' + encodeURIComponent('site:youtube.com ' + q);

    try {
      // Launch 5 rotated proxy legs + 1 live Piped API leg concurrently — fastest valid wins!
      const legs = relays.map(async (relay, idx) => {
        // Relays 0..2 scrape YouTube directly; relays 3..4 scrape lightweight Bing YouTube index so smaller proxies succeed fast
        const target = idx < 3 ? ytUrl : bingVidUrl;
        const html = await fetchViaRelay(relay, target, groupCtl.signal, 9200);
        const parsed = idx < 3 ? parseYtInitialData(html) : parseBingYoutubeHtml(html);
        if (parsed.length < 3) throw Error('yt-parse-empty');
        return parsed;
      });
      const pNode = pipedInstances[cursor++ % pipedInstances.length];
      if (pNode) legs.push(fetchPipedNode(pNode, q, groupCtl.signal));

      const items = await Promise.any(legs);
      groupCtl.abort();
      if (ytCache.size > 45) ytCache.delete(ytCache.keys().next().value);
      ytCache.set(q, { exp: Date.now() + 360000, items });
      return items.slice();
    } finally {
      groupCtl.abort();
      signal?.removeEventListener('abort', onOuter);
    }
  }

  const jsonCache = new Map();
  async function getJson(url, signal, { ms = 8500, ttl = 300000 } = {}) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const hit = jsonCache.get(url);
    if (hit && hit.exp > Date.now()) return hit.v;
    const local = new AbortController();
    const onAbort = () => local.abort();
    signal?.addEventListener('abort', onAbort, { once: true });
    const tm = setTimeout(() => local.abort(), ms);
    try {
      const r = await window.fetch(url, {
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: local.signal,
      });
      if (!r.ok) throw Error('HTTP ' + r.status);
      const d = await r.json();
      if (jsonCache.size > 160) jsonCache.delete(jsonCache.keys().next().value);
      jsonCache.set(url, { exp: Date.now() + ttl, v: d });
      return d;
    } finally {
      clearTimeout(tm);
      signal?.removeEventListener('abort', onAbort);
    }
  }

  setTimeout(() => {
    syncTrace();
    void refreshSources();
  }, 50);

  return {
    pickRelays,
    raceText,
    scrapeWeb,
    scrapeYouTube,
    getJson,
    fmtDurSec,
    decodeEntity,
    syncTrace,
  };
})();
