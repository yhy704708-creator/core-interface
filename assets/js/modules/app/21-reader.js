/* --- modules/app/21-reader.js --- */
const Reader11 = (() => {
  'use strict';
  const E = esc;
  const L = L11;
  const view = $('#v-read');
  const mdr = (() => {
    try {
      return window.markdownit
        ? window.markdownit({ html: false, breaks: true, linkify: true })
        : null;
    } catch {
      return null;
    }
  })();

  /* ---------- text utilities (exact algorithm from the specification) ---------- */
  const STOP_WORDS = new Set(
    `في من على إلى عن مع هذا هذه ذلك تلك التي الذي الذين اللاتي اللواتي ما لا لم لن لو إن أن كان كانت يكون تكون قد ثم أو أم بل حتى إذا إذ كل بعض غير بين عند منذ خلال هو هي هم هن نحن أنا أنت أنتم أي أين كيف متى لماذا ماذا هل ليس ليست كما مثل أيضا أيضًا فقط جدا جدًا ذات ذو ذلك هنا هناك هؤلاء أولئك الى علي فى و يا ضمن حول نحو لدى لديه لديها له لها لهم لنا لك لي به بها بهم بنا بك بي منه منها منهم منا منك مني عليه عليها عليهم علينا عليك إليه إليها إليهم إلينا إليك فيه فيها فيهم فينا فيك عنه عنها عنهم عنا عنك معه معها معهم معنا معك بعد قبل فوق تحت أمام خلف أثناء بينما حيث بحيث لكن لكنّ ولكن إلا سوى بسبب لأن لان كي لكي كذلك وقد وقال قال قالت يقول تقول وكان وكانت وهو وهي وهم وذلك وهذا وهذه فإن فان وإن وان وأن وما ولا ولم ولن وأو وأي ثمة اي اذا انه انها انهم انه ان the a an and or but if then else when while where which who whom whose what why how is are was were be been being have has had do does did will would shall should can could may might must of to in on at by for from with without about into onto over under between among through during before after above below up down out off again further once here there all any both each few more most other some such no nor not only own same so than too very s t just don should now this that these those i me my we our you your he him his she her it its they them their also one two three new like get got make made said say says see seen use used using via per etc`.split(
      /\s+/,
    ),
  );
  const normalize = (s) =>
    String(s ?? '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[ً-ْٰـ]/g, '')
      .replace(/[ـ]/g, '')
      .toLowerCase();
  function splitSentences(text) {
    const t = String(text ?? '')
      .replace(/\r/g, '')
      .replace(/[ \t]+/g, ' ');
    const parts = t
      .split(/(?<=[.!؟?])\s+|\n+/u)
      .map((s) => s.trim())
      .filter(Boolean);
    return parts.filter((s) => s.length >= 15);
  }
  const getWords = (s) =>
    (normalize(s).match(/[\p{L}\p{N}]+/gu) || []).filter(
      (w) => w.length > 1 && !STOP_WORDS.has(w) && !/^[a-f0-9]{1,2}$/.test(w),
    );
  function summarize(text, sentenceCount = 10) {
    const t0 = performance.now();
    const n = Math.max(1, Math.min(30, Number(sentenceCount) || 10));
    const sentences = splitSentences(text);
    if (!sentences.length) return null;
    const freq = new Map();
    const wordsOf = sentences.map((s) => {
      const ws = getWords(s);
      for (const w of ws) freq.set(w, (freq.get(w) || 0) + 1);
      return ws;
    });
    const totalWords = (String(text).match(/[\p{L}\p{N}]+/gu) || []).length;
    const scored = sentences.map((s, i) => {
      const ws = wordsOf[i];
      let score =
        ws.reduce((acc, w) => acc + Math.log(1 + (freq.get(w) || 0)), 0) /
        Math.sqrt(Math.max(1, ws.length));
      if (/\d/.test(s)) score *= 1.08;
      if (ws.length < 5) score *= 0.6;
      return { i, s, score };
    });
    const picked = scored
      .slice()
      .sort((a, b) => b.score - a.score)
      .slice(0, n)
      .sort((a, b) => a.i - b.i);
    const keywords = [...freq.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12)
      .map(([w]) => w);
    return {
      sentences: picked.map((p) => p.s),
      keywords,
      totalSentences: sentences.length,
      selectedCount: picked.length,
      totalWords,
      ms: Math.round(performance.now() - t0),
    };
  }

  /* ---------- readPage ---------- */
  const cache = new Map();
  const queue = [];
  let running = false;
  const stamps = [];
  const LIMIT = 20,
    WINDOW = 60000;
  function schedule(fn) {
    return new Promise((res, rej) => {
      queue.push({ fn, res, rej });
      void pump();
    });
  }
  async function pump() {
    if (running) return;
    running = true;
    try {
      while (queue.length) {
        const now = Date.now();
        while (stamps.length && now - stamps[0] > WINDOW) stamps.shift();
        if (stamps.length >= LIMIT) {
          await new Promise((r) => setTimeout(r, WINDOW - (now - stamps[0]) + 50));
          continue;
        }
        const job = queue.shift();
        stamps.push(Date.now());
        try {
          job.res(await job.fn());
        } catch (e) {
          job.rej(e);
        }
      }
    } finally {
      running = false;
    }
  }
  const okURL = (raw) => {
    const u = CoreAI.publicLink(raw);
    if (!u) return '';
    const h = new URL(u).hostname;
    if (
      /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[::1\]|169\.254\.)/.test(
        h,
      ) ||
      !h.includes('.')
    )
      return '';
    return u;
  };
  function parseJina(raw) {
    const head = {};
    let body = raw;
    const m = raw.match(/^([\s\S]*?)\n(?:Markdown Content|Content):\s*\n([\s\S]*)$/);
    if (m) {
      body = m[2];
      for (const line of m[1].split('\n')) {
        const k = line.match(/^(Title|URL Source|Final URL|Published Time|Description):\s*(.*)$/);
        if (k) head[k[1]] = k[2].trim();
      }
    }
    return {
      title: head.Title || '',
      url: head['Final URL'] || head['URL Source'] || '',
      published: head['Published Time'] || '',
      markdown: body.trim(),
    };
  }
  async function viaJina(url, signal) {
    const c = new AbortController(),
      onAbort = () => c.abort(),
      tm = setTimeout(onAbort, 30000);
    signal?.addEventListener('abort', onAbort, { once: true });
    try {
      const r = await fetch('https://r.jina.ai/' + url, {
        headers: { Accept: 'text/plain', 'X-Respond-With': 'markdown' },
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: c.signal,
      });
      if (r.status !== 200) throw Error('jina ' + r.status);
      const raw = await r.text();
      if (!raw.trim()) throw Error('jina empty');
      const p = parseJina(raw);
      const text = mdToText(p.markdown);
      if (text.replace(/\s+/g, ' ').trim().length < 40) throw Error('jina empty');
      return {
        url: p.url || url,
        title: p.title || new URL(url).hostname,
        markdown: p.markdown,
        text,
        published: p.published,
        links: linksOf(p.markdown),
        via: 'Jina Reader',
      };
    } finally {
      clearTimeout(tm);
      signal?.removeEventListener('abort', onAbort);
    }
  }
  let extractor = null;
  async function viaExtract(url, signal) {
    if (!extractor)
      extractor = import('https://esm.sh/extract-webpage@1.2.478')
        .then((m) => m.extractContent || m.default?.extractContent)
        .catch(() => null);
    const fn = await extractor;
    if (typeof fn !== 'function') throw Error('extractor unavailable');
    const r = await Promise.race([
      fn(url, { timeout: 20, images: true, links: true, formatting: true }),
      new Promise((_, j) => setTimeout(() => j(Error('extract timeout')), 25000)),
    ]);
    if (!r || r.error) throw Error('extract failed');
    const html = String(r.html || r.content || '');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,style,noscript,iframe').forEach((n) => n.remove());
    const text = (doc.body?.innerText || doc.body?.textContent || String(r.text || ''))
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (text.length < 40) throw Error('extract empty');
    const links = [...doc.querySelectorAll('a[href]')]
      .map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim() }))
      .filter((l) => /^https?:/.test(l.href))
      .slice(0, 120);
    return {
      url,
      title: String(r.title || doc.title || new URL(url).hostname),
      markdown: '',
      text,
      html: doc.body?.innerHTML || '',
      links,
      via: 'extract-webpage',
    };
  }
  async function readPage(raw, { signal } = {}) {
    const url = okURL(raw);
    if (!url) throw Error('badURL');
    const hit = cache.get(url);
    if (hit && Date.now() - hit.at < 900000) return hit.doc;
    let doc;
    if (typeof CORE_SERVICE_ADAPTERS !== 'undefined' && CORE_SERVICE_ADAPTERS.reader) {
      const routed = await CORE_SERVICE_ADAPTERS.reader.run({
        query: url,
        locale: typeof lang !== 'undefined' ? lang : 'en',
        signal,
        jinaExec: (sig) => schedule(() => viaJina(url, sig)),
        extractExec: (sig) => viaExtract(url, sig),
      });
      if (routed.cancelled) throw new DOMException('Aborted', 'AbortError');
      if (!routed.ok || !routed.data || !routed.data.text)
        throw Error(routed.error || 'readFailed');
      doc = routed.data;
    } else {
      try {
        doc = await schedule(() => viaJina(url, signal));
      } catch (e) {
        if (signal?.aborted) throw e;
        doc = await viaExtract(url, signal);
      }
    }
    doc.words = (doc.text.match(/[\p{L}\p{N}]+/gu) || []).length;
    cache.set(url, { at: Date.now(), doc });
    if (cache.size > 30) cache.delete(cache.keys().next().value);
    return doc;
  }
  function mdToText(mdText) {
    return String(mdText || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>\n]{0,300}>/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/%[0-9A-Fa-f]{2}/g, ' ')
      .replace(/\[\[?\d{1,3}\]\]?/g, '')
      .replace(/\(\s*\)/g, '')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/[*_`>|]/g, ' ')
      .replace(/^\s*[-+]\s+/gm, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  function linksOf(mdText) {
    const out = [],
      seen = new Set();
    for (const m of String(mdText || '').matchAll(/\[([^\]]{0,160})\]\((https?:\/\/[^)\s]+)\)/g)) {
      if (seen.has(m[2])) continue;
      seen.add(m[2]);
      out.push({ href: m[2], text: m[1].trim() });
      if (out.length >= 120) break;
    }
    return out;
  }
  const shortURL = (u) => {
    try {
      const x = new URL(u);
      const p = x.pathname.length > 28 ? x.pathname.slice(0, 26) + '…' : x.pathname;
      return x.hostname.replace(/^www\./, '') + (p === '/' ? '' : p);
    } catch {
      return u;
    }
  };

  /* ---------- reading view ---------- */
  let seq = 0,
    ctl = null,
    current = null;
  function cancel() {
    seq++;
    ctl?.abort();
    ctl = null;
  }
  function summaryHTML(doc, n) {
    const s = summarize(doc.text, n);
    if (!s) return `<p class="rd-msg">${E(L('أدخل نص المقال', 'Enter the article text'))}</p>`;
    return `<p class="rd-msg rd-ok">${E(L('تم التلخيص بنجاح', 'Summary ready'))}</p>
      <ol class="rd-sentences">${s.sentences.map((x) => `<li dir="auto">${E(x)}</li>`).join('')}</ol>
      <div class="rd-keywords"><b>${E(L('الكلمات المفتاحية', 'Keywords'))}</b><p dir="auto">${E(s.keywords.join('، '))}</p></div>
      <div class="rd-stats" dir="auto"><span>${E(L('الجمل الأصلية', 'Original sentences'))}: ${s.totalSentences}</span><i>|</i><span>${E(L('المختارة', 'Selected'))}: ${s.selectedCount}</span><i>|</i><span>${E(L('الكلمات', 'Words'))}: ${s.totalWords}</span><i>|</i><span>${E(L('وقت التنفيذ', 'Time'))}: ${s.ms} ms</span></div>`;
  }
  function paint(doc, url) {
    const host = (() => {
      try {
        return new URL(doc.url || url).hostname.replace(/^www\./, '');
      } catch {
        return '';
      }
    })();
    const body =
      doc.markdown && mdr
        ? mdr.render(doc.markdown)
        : doc.html
          ? doc.html
          : '<p dir="auto">' +
            E(doc.text)
              .replace(/\n{2,}/g, '</p><p dir="auto">')
              .replace(/\n/g, '<br>') +
            '</p>';
    view.innerHTML = `<div class="rd-shell im-wrap">
      <div class="vd-watchbar"><a class="im-btn vd-backbtn" href="#/" id="rd-back">${Image11.I('left')}<span>${E(L('رجوع', 'Back'))}</span></a><span class="vd-via-pill" dir="ltr">${E(doc.via)}</span></div>
      <article class="rd-article"><header><span class="im-eyebrow" dir="ltr"><i></i> CORE READER</span><h1 dir="auto">${E(doc.title)}</h1><p class="rd-meta"><a href="${E(doc.url || url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${E(host)}</a>${doc.published ? ` · <time dir="ltr">${E(doc.published.slice(0, 10))}</time>` : ''} · <span>${doc.words} ${E(L('كلمة', 'words'))}</span></p></header>
      <div class="rd-body" id="rd-body">${body}</div>
      ${
        doc.links?.length
          ? `<details class="rd-links"><summary>${E(L('روابط الصفحة', 'Page links'))} · ${doc.links.length}</summary><ul>${doc.links
              .slice(0, 60)
              .map(
                (l) =>
                  `<li><a href="${E(l.href)}" target="_blank" rel="noopener noreferrer" title="${E(l.href)}"><bdi>${E(l.text || shortURL(l.href))}</bdi><small dir="ltr">${E(shortURL(l.href))}</small></a></li>`,
              )
              .join('')}</ul></details>`
          : ''
      }
      </article>
      <section class="rd-summary" id="rd-summary"><div class="rd-sumhead"><h2>${E(L('التلخيص', 'Summary'))}</h2><label>${E(L('عدد الجمل', 'Sentences'))} <input type="number" id="rd-n" min="1" max="30" value="10"></label></div><div id="rd-sumbody">${summaryHTML(doc, 10)}</div></section>
    </div>`;
    const back = view.querySelector('#rd-back');
    back.onclick = (ev) => {
      ev.preventDefault();
      if (history.length > 1 && current?.from) history.back();
      else CoreRoute.hash = current?.from || '#/';
    };
    for (const a of view.querySelectorAll('#rd-body a')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      if (!a.querySelector('img')) {
        const full = a.getAttribute('href') || '';
        if (/^https?:/.test(full) && a.textContent.trim().length > 70)
          a.textContent = shortURL(full);
        a.title = full;
      }
    }
    for (const im of view.querySelectorAll('#rd-body img')) {
      im.loading = 'lazy';
      im.referrerPolicy = 'no-referrer';
    }
    let tmr = 0;
    view.querySelector('#rd-n').oninput = (ev) => {
      clearTimeout(tmr);
      tmr = setTimeout(() => {
        view.querySelector('#rd-sumbody').innerHTML = summaryHTML(
          doc,
          Number(ev.target.value) || 10,
        );
      }, 400);
    };
  }
  async function open(params) {
    const url = okURL(params.get('u') || '');
    const my = ++seq;
    ctl?.abort();
    ctl = new AbortController();
    view.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = L('قراءة الصفحة · Core', 'Read page · Core');
    current = { url, from: current?.from || '' };
    if (!url) {
      view.innerHTML = `<div class="rd-shell im-wrap"><div class="vd-watchbar"><a class="im-btn vd-backbtn" href="#/">${Image11.I('left')}<span>${E(L('رجوع', 'Back'))}</span></a></div><p class="rd-msg">${E(L('رابط غير صالح. يُقبل http و https فقط.', 'Invalid link. Only http and https pages can be read.'))}</p></div>`;
      return;
    }
    view.innerHTML = `<div class="rd-shell im-wrap"><div class="vd-watchbar"><a class="im-btn vd-backbtn" href="#/">${Image11.I('left')}<span>${E(L('رجوع', 'Back'))}</span></a><span class="vd-via-pill" dir="ltr">${E(shortURL(url))}</span></div><div class="is-wait" role="status"><i></i><span>${E(L('جارٍ قراءة الصفحة…', 'Reading the page…'))}</span></div></div>`;
    try {
      const doc = await readPage(url, { signal: ctl.signal });
      if (my !== seq) return;
      paint(doc, url);
      document.title = doc.title + ' · Core';
      scrollTo(0, 0);
    } catch (e) {
      if (my !== seq) return;
      view.innerHTML = `<div class="rd-shell im-wrap"><div class="vd-watchbar"><a class="im-btn vd-backbtn" href="#/">${Image11.I('left')}<span>${E(L('رجوع', 'Back'))}</span></a></div><p class="rd-msg">${E(L('تعذّرت قراءة هذه الصفحة بالطريقتين المتاحتين (Jina Reader ثم extract-webpage).', 'This page could not be read with either method (Jina Reader, then extract-webpage).'))}</p><p><a class="im-btn" href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(L('فتح الصفحة الأصلية', 'Open the original page'))}</a></p></div>`;
    }
  }
  function go(url, from) {
    current = { url, from: from || CoreRoute.hash };
    CoreRoute.hash = '#/read?u=' + encodeURIComponent(url);
  }
  const api = { readPage, summarize, normalize, splitSentences, getWords, open, cancel, go };
  window.CoreReader = Object.freeze({ readPage, summarize, normalize, splitSentences, getWords });
  return api;
})();

/* Files never enter the text gateway. Providers own uploads; camera frames stay local. */
