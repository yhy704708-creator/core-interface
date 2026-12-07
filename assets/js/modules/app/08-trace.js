/* --- modules/app/08-trace.js --- */
const Trace11 = (() => {
  const KEY = 'core:trace:v1',
    MAX = 100;
  const root = $('#v-trace');
  const state = { ev: [], q: '', kf: '', aq: '', tab: 'network', sel: new Set() };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(saved)) state.ev = saved.slice(-MAX);
  } catch {}
  const proxies = new Set([
    'api.allorigins.win',
    'api.codetabs.com',
    'corsproxy.io',
    'api.cors.lol',
    'proxy.cors.sh',
    'cors.eu.org',
    'thingproxy.freeboard.io',
    'r.jina.ai',
    'api.piped.private.coffee',
    'pipedapi.ducks.party',
  ]);
  const CORE_HOSTS = [
    'misty-glade-4ddb.uq08aqyqf.workers.dev',
    'gentle-night-26b5.yhdtjkehcgns.workers.dev',
    'young-tree-21bb.frhgfhuyhfh.workers.dev',
    'ik.imagekit.io',
  ];
  const isCoreHost = (h) => !!h && CORE_HOSTS.some((c) => h === c || h.endsWith('.' + c));
  const E = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const fmt = (t) =>
    new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const persist = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state.ev.slice(-MAX)));
    } catch {}
  };
  const sanitizeHost = (raw) => {
    const h = String(raw || '');
    return /^\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?$/.test(h) ? 'redacted-host' : h;
  };
  function classify(url) {
    try {
      const u = new URL(url, location.href),
        h = u.hostname;
      if (h.includes('pollinations') || h.includes('aihorde') || h.includes('misty-glade'))
        return { kind: 'model', host: h, path: u.pathname, proxy: false, core: isCoreHost(h) };
      if (
        h.includes('gentle-night') ||
        h.includes('mwmbl') ||
        h.includes('wikipedia') ||
        h.includes('wikidata')
      )
        return { kind: 'search', host: h, path: u.pathname, proxy: false, core: isCoreHost(h) };
      if (
        h.includes('openverse') ||
        h.includes('unsplash') ||
        h.includes('pexels') ||
        h.includes('pixabay') ||
        h.includes('commons.wikimedia')
      )
        return { kind: 'image', host: h, path: u.pathname, proxy: false, core: false };
      if (
        h.includes('piped') ||
        h.includes('sepiasearch') ||
        h.includes('dailymotion') ||
        h.includes('radio-browser') ||
        h.includes('itunes.apple')
      )
        return { kind: 'media', host: h, path: u.pathname, proxy: false, core: false };
      if (proxies.has(h) || /proxy|cors|allorigins|codetabs|jina\.ai/i.test(h))
        return { kind: 'proxy', host: sanitizeHost(h), path: u.pathname, proxy: true, core: false };
      return {
        kind: 'net',
        host: sanitizeHost(h),
        path: u.pathname,
        proxy: false,
        core: isCoreHost(h),
      };
    } catch {
      return { kind: 'net', host: '', path: '', proxy: false, core: false };
    }
  }
  const _fetch = window.fetch.bind(window);
  function track(entry) {
    // Privacy guard: NEVER persist raw user queries, tokens, or raw IP:port proxies into network events
    const safeEntry = {
      t: Date.now(),
      kind: String(entry?.kind || 'net'),
      name: String(entry?.name || ''),
      host: sanitizeHost(entry?.host || ''),
      path: String(entry?.path || '')
        .split('?')[0]
        .slice(0, 80),
      ok: Boolean(entry?.ok),
      status: entry?.status ?? 0,
      ms: Number(entry?.ms) || 0,
      proxy: Boolean(entry?.proxy),
      core: Boolean(entry?.core),
    };
    state.ev.push(safeEntry);
    if (state.ev.length > MAX) state.ev.splice(0, state.ev.length - MAX);
    persist();
    if (root?.dataset.open && state.tab === 'network') paint();
  }
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : input?.url || '';
    const info = classify(url);
    const t0 = performance.now();
    return _fetch(input, init).then(
      (res) => {
        track({
          ...info,
          ok: res.ok,
          status: res.status,
          ms: Math.round(performance.now() - t0),
          name: info.host,
        });
        return res;
      },
      (err) => {
        track({
          ...info,
          ok: false,
          status: err?.name === 'AbortError' ? 'abort' : 'err',
          ms: Math.round(performance.now() - t0),
          name: info.host,
        });
        throw err;
      },
    );
  };

  function statusMeta(k, tx) {
    const map = {
      'direct-success': { lbl: tx.rtDirectOk, cls: 'tr-int' },
      'direct-failure': { lbl: tx.rtDirectFail, cls: 'tr-ext' },
      'fallback-success': { lbl: tx.rtFallbackOk, cls: 'tr-k tr-search' },
      retrying: { lbl: tx.rtRetrying, cls: 'tr-k tr-gateway' },
      'emergency-success': { lbl: tx.rtEmergencyOk, cls: 'tr-pr' },
      'emergency-failure': { lbl: tx.rtEmergencyFail, cls: 'tr-ext' },
      cached: { lbl: tx.rtCachedLbl, cls: 'tr-k' },
      cancelled: { lbl: tx.rtCancelledLbl, cls: 'tr-k' },
    };
    return map[k] || { lbl: k || '—', cls: 'tr-k' };
  }

  function computeDeepAnalytics(snap) {
    const rows = Array.isArray(snap?.recent) ? snap.recent : [];
    const bs = snap?.summary?.byStatus || {};
    const total = Number(snap?.summary?.total) || rows.length;
    if (!total) return null;
    const succeeded =
      (bs['direct-success'] || 0) +
      (bs['fallback-success'] || 0) +
      (bs['emergency-success'] || 0) +
      (bs['cached'] || 0);
    const failed = (bs['direct-failure'] || 0) + (bs['emergency-failure'] || 0);
    const fallbacks = bs['fallback-success'] || 0;
    const emergencies = (bs['emergency-success'] || 0) + (bs['emergency-failure'] || 0);
    const cached = bs['cached'] || 0;
    const cancelled = bs['cancelled'] || 0;
    let latSum = 0,
      latN = 0,
      err429 = 0,
      errTimeout = 0,
      errNetwork = 0;
    const svcCounts = {},
      srcLat = {};
    for (const r of rows) {
      if (Number.isFinite(r.latencyMs) && r.latencyMs >= 0) {
        latSum += r.latencyMs;
        latN++;
      }
      if (r.service) svcCounts[r.service] = (svcCounts[r.service] || 0) + 1;
      if (
        r.sourceId &&
        r.sourceId !== 'none' &&
        Number.isFinite(r.latencyMs) &&
        !r.fromCache &&
        (r.status === 'direct-success' ||
          r.status === 'fallback-success' ||
          r.status === 'emergency-success')
      ) {
        if (!srcLat[r.sourceId]) srcLat[r.sourceId] = { sum: 0, n: 0 };
        srcLat[r.sourceId].sum += r.latencyMs;
        srcLat[r.sourceId].n++;
      }
      const ec = String(r.errorCode || '').toUpperCase();
      if (r.httpStatus === 429 || ec === 'RATE_LIMITED') err429++;
      else if (ec === 'TIMEOUT') errTimeout++;
      else if (
        ec === 'NETWORK_ERROR' ||
        r.status === 'direct-failure' ||
        r.status === 'emergency-failure'
      )
        errNetwork++;
    }
    const avgLatencyMs = latN ? Math.round(latSum / latN) : 0;
    let fastestSource = '—',
      fastestMs = Infinity;
    for (const [id, st] of Object.entries(srcLat)) {
      const a = st.sum / st.n;
      if (a < fastestMs) {
        fastestMs = a;
        fastestSource = id;
      }
    }
    let topService = '—',
      topCount = 0;
    for (const [svc, c] of Object.entries(svcCounts)) {
      if (c > topCount) {
        topCount = c;
        topService = svc;
      }
    }
    return {
      total,
      succeeded,
      failed,
      fallbacks,
      emergencies,
      cached,
      cancelled,
      avgLatencyMs,
      fastestSource,
      fastestMs: Number.isFinite(fastestMs) ? Math.round(fastestMs) : null,
      topService,
      topCount,
      err429,
      errTimeout,
      errNetwork,
    };
  }

  function mm(k) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${k === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
  }

  function renderTabBar(tx) {
    const tabs = [
      ['network', tx.trTabNet],
      ['history', tx.trTabHist],
      ['deep', tx.trTabDeep],
      ['safe', tx.trTabSafe],
    ];
    return `<div class="tr-tabs" role="tablist" aria-label="Track sections">${tabs.map(([id, lbl]) => `<button type="button" role="tab" class="tr-btn tr-tab" data-trtab="${id}" aria-selected="${state.tab === id ? 'true' : 'false'}">${E(lbl)}</button>`).join('')}</div>`;
  }

  function renderNetwork(tx) {
    const snap =
      typeof CoreRequestStats !== 'undefined' && CoreRequestStats.getTrackSnapshot
        ? CoreRequestStats.getTrackSnapshot()
        : { summary: { total: 0, byStatus: {} }, recent: [] };
    const bs = snap.summary?.byStatus || {};
    const recent = (snap.recent || []).slice().reverse().slice(0, MAX);
    const rows = recent
      .map((r) => {
        const sm = statusMeta(r.status, tx);
        const flags =
          [
            r.fromCache ? tx.rtCachedLbl : '',
            r.usedFallback ? (lang === 'ar' ? 'بديل' : 'Fallback') : '',
            r.usedEmergency ? (lang === 'ar' ? 'طوارئ' : 'Emergency') : '',
            r.cancelled ? tx.rtCancelledLbl : '',
          ]
            .filter(Boolean)
            .join(' · ') || '—';
        return `<tr>
    <td dir="ltr">${fmt(r.finishedAt || r.startedAt || Date.now())}</td>
    <td dir="ltr">${E(r.service)}</td>
    <td dir="ltr">${E(r.sourceId)}</td>
    <td dir="ltr">${E(r.stage)}</td>
    <td><span class="${sm.cls}">${E(sm.lbl)}</span></td>
    <td dir="ltr">${E(String(r.latencyMs ?? 0))}</td>
    <td dir="ltr">${E(String(r.retryCount ?? 0))}</td>
    <td>${E(flags)}</td>
    <td dir="ltr">${E(r.queryHash || '—')}</td>
   </tr>`;
      })
      .join('');
    return `
   <div class="tr-grid">
    <div class="tr-card tr-card-int"><small>${E(tx.rtDirectOk)}</small><b>${bs['direct-success'] || 0}</b><span>${E(tx.rtDirectFail)}: ${bs['direct-failure'] || 0}</span></div>
    <div class="tr-card"><small>${E(tx.rtFallbackOk)}</small><b>${bs['fallback-success'] || 0}</b><span>${E(tx.rtRetrying)}: ${bs['retrying'] || 0}</span></div>
    <div class="tr-card tr-card-ext"><small>${E(tx.rtEmergencyOk)}</small><b>${bs['emergency-success'] || 0}</b><span>${E(tx.rtEmergencyFail)}: ${bs['emergency-failure'] || 0}</span></div>
    <div class="tr-card"><small>${E(tx.rtCachedLbl)} / ${E(tx.rtCancelledLbl)}</small><b>${bs['cached'] || 0} / ${bs['cancelled'] || 0}</b><span>${E(lang === 'ar' ? 'الحد الأقصى: ' : 'Cap: ')}${MAX}</span></div>
   </div>
   <section class="tr-feed" data-router-stats="1" data-track-view="network">
    <h2>${E(tx.rtTrackTitle)}</h2>
    <p class="tr-sub">${E(tx.rtTrackSub)}</p>
    <div class="tr-scroll">
     <table>
      <thead><tr>
       <th>${E(lang === 'ar' ? 'الوقت' : 'Time')}</th>
       <th>${E(lang === 'ar' ? 'الخدمة' : 'Service')}</th>
       <th>${E(lang === 'ar' ? 'المصدر' : 'Source')}</th>
       <th>${E(lang === 'ar' ? 'المرحلة' : 'Stage')}</th>
       <th>${E(lang === 'ar' ? 'الحالة' : 'Status')}</th>
       <th>ms</th>
       <th>${E(lang === 'ar' ? 'محاولات' : 'Retries')}</th>
       <th>${E(lang === 'ar' ? 'علامات' : 'Flags')}</th>
       <th>hash</th>
      </tr></thead>
      <tbody>${rows || `<tr><td colspan="9">${E(tx.trNetEmpty)}</td></tr>`}</tbody>
     </table>
    </div>
   </section>
   <footer class="tr-foot">
    <button type="button" class="tr-btn" data-tr="clear-net">${E(tx.trClearNet)}</button>
    <a class="tr-btn" href="#/">${E(X11('Back'))}</a>
   </footer>`;
  }

  function renderHistory(tx) {
    const list = CoreSearchHistory.list();
    const selCount = list.filter((it) => state.sel.has(it.id)).length;
    const rows = list
      .map((it) => {
        const checked = state.sel.has(it.id) ? 'checked' : '';
        return `<tr class="tr-hist-row" data-hid="${E(it.id)}">
    <td><input type="checkbox" data-hsel="${E(it.id)}" ${checked} aria-label="${E(it.q)}"></td>
    <td dir="auto">${E(it.q)}</td>
    <td dir="ltr">${fmt(it.ts)}</td>
    <td dir="ltr">${E(it.section || 'all')}</td>
    <td dir="ltr">${E(it.lang || '—')}</td>
    <td dir="ltr">${it.count === null || it.count === undefined ? '—' : E(String(it.count))}</td>
    <td><span class="tr-hist-act">
     <button type="button" class="tr-btn" data-hgo="${E(it.id)}">${E(tx.trSearchAct)}</button>
     <button type="button" class="tr-btn" data-hdel="${E(it.id)}">${E(tx.trDeleteAct)}</button>
    </span></td>
   </tr>`;
      })
      .join('');
    return `
   <section class="tr-feed" data-track-view="history">
    <h2>${E(tx.trTabHist)}</h2>
    <div class="tr-hist-bar">
     <button type="button" class="tr-btn" data-tr="clear-sel" ${selCount ? '' : 'disabled'}>${E(tx.trClearSel)}${selCount ? ' (' + selCount + ')' : ''}</button>
     <button type="button" class="tr-btn" data-tr="clear-hist">${E(tx.trClearHist)}</button>
     <button type="button" class="tr-btn" data-tr="clear-sugg">${E(tx.trClearSugg)}</button>
    </div>
    <div class="tr-scroll tr-tall">
     <table>
      <thead><tr>
       <th></th>
       <th>${E(lang === 'ar' ? 'الاستعلام' : 'Query')}</th>
       <th>${E(lang === 'ar' ? 'الوقت' : 'Time')}</th>
       <th>${E(lang === 'ar' ? 'القسم' : 'Section')}</th>
       <th>${E(lang === 'ar' ? 'اللغة' : 'Lang')}</th>
       <th>${E(lang === 'ar' ? 'النتائج' : 'Results')}</th>
       <th>${E(lang === 'ar' ? 'إجراءات' : 'Actions')}</th>
      </tr></thead>
      <tbody>${rows || `<tr><td colspan="7">${E(tx.trHistEmpty)}</td></tr>`}</tbody>
     </table>
    </div>
   </section>
   <footer class="tr-foot">
    <span>${E((lang === 'ar' ? 'العناصر المحفوظة: ' : 'Saved items: ') + list.length)}</span>
    <a class="tr-btn" href="#/">${E(X11('Back'))}</a>
   </footer>`;
  }

  function renderDeep(tx) {
    const snap =
      typeof CoreRequestStats !== 'undefined' && CoreRequestStats.getTrackSnapshot
        ? CoreRequestStats.getTrackSnapshot()
        : { summary: { total: 0, byStatus: {} }, recent: [] };
    const d = computeDeepAnalytics(snap);
    if (!d) {
      return `
    <section class="tr-apps" data-track-view="deep">
     <h2>${E(tx.trTabDeep)}</h2>
     <p>${E(tx.trNotEnough)}</p>
    </section>
    <footer class="tr-foot"><a class="tr-btn" href="#/">${E(X11('Back'))}</a></footer>`;
    }
    return `
   <section class="tr-feed" data-track-view="deep">
    <h2>${E(tx.trTabDeep)}</h2>
    <div class="tr-grid">
     <div class="tr-card"><small>${E(lang === 'ar' ? 'إجمالي الطلبات' : 'Total requests')}</small><b>${d.total}</b><span>${E(lang === 'ar' ? 'ناجحة: ' : 'Succeeded: ')}${d.succeeded} · ${E(lang === 'ar' ? 'فاشلة: ' : 'Failed: ')}${d.failed}</span></div>
     <div class="tr-card tr-card-int"><small>${E(lang === 'ar' ? 'متوسط زمن الاستجابة' : 'Average latency')}</small><b>${d.avgLatencyMs} ms</b><span>${E(lang === 'ar' ? 'أسرع مصدر: ' : 'Fastest source: ')}${E(d.fastestSource)}${d.fastestMs !== null ? ' (' + d.fastestMs + ' ms)' : ''}</span></div>
     <div class="tr-card"><small>${E(lang === 'ar' ? 'أكثر خدمة استخدامًا' : 'Most used service')}</small><b>${E(d.topService)}</b><span>${E(lang === 'ar' ? 'بديل: ' : 'Fallback: ')}${d.fallbacks} · ${E(lang === 'ar' ? 'كاش: ' : 'Cached: ')}${d.cached} · ${E(lang === 'ar' ? 'ملغاة: ' : 'Cancelled: ')}${d.cancelled}</span></div>
     <div class="tr-card tr-card-ext"><small>${E(lang === 'ar' ? 'الطوارئ والأخطاء' : 'Emergency & errors')}</small><b>${d.emergencies}</b><span>429: ${d.err429} · timeout: ${d.errTimeout} · net: ${d.errNetwork}</span></div>
    </div>
   </section>
   <footer class="tr-foot"><a class="tr-btn" href="#/">${E(X11('Back'))}</a></footer>`;
  }

  function renderSafe(tx) {
    const enabled = CoreSafeSearch.isSafeMode();
    const hiddenCount = CoreSafeSearch.getSessionHiddenCount();
    return `
   <section class="tr-apps tr-safe-box" data-track-view="safe">
    <div class="tr-safe-row">
     <div>
      <h2>${E(tx.trTabSafe)}</h2>
      <p><strong>${E(enabled ? tx.trSafeOn : tx.trSafeOff)}</strong></p>
     </div>
     <button type="button" class="tr-btn" data-tr="toggle-safe" aria-pressed="${enabled ? 'true' : 'false'}">${E(enabled ? tx.trSafeDisable : tx.trSafeEnable)}</button>
    </div>
    <p>${E(tx.trSafeDesc)}</p>
    ${hiddenCount > 0 ? `<p>${E(tx.trSafeHidden)} (${hiddenCount})</p>` : ''}
   </section>
   <footer class="tr-foot"><a class="tr-btn" href="#/">${E(X11('Back'))}</a></footer>`;
  }

  function paint() {
    if (!root || !root.dataset.open) return;
    try {
      const tx = T[lang] || T.en;
      const bodyHTML =
        state.tab === 'history'
          ? renderHistory(tx)
          : state.tab === 'deep'
            ? renderDeep(tx)
            : state.tab === 'safe'
              ? renderSafe(tx)
              : renderNetwork(tx);
      root.innerHTML = `<div class="tr-shell">
   <header class="tr-top">
    <a href="#/" class="tr-x" aria-label="${E(X11('Back'))}">${mm('left')}<span>${E(X11('Back'))}</span></a>
    <b class="tr-brand"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13h3l2.5-7 4 14 3-9 2 2h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg> Core <em>Track</em></b>
    <span class="tr-sub">${E(lang === 'ar' ? 'مراقبة الشبكة وسجل البحث المحلي' : 'Network telemetry & local search controls')}</span>
    <a class="tr-btn" href="#/">${E(X11('Back'))}</a>
   </header>
   ${renderTabBar(tx)}
   ${bodyHTML}
  </div>`;

      root.querySelectorAll('[data-trtab]').forEach((btn) => {
        btn.onclick = () => {
          const next = btn.dataset.trtab;
          state.tab = next;
          const targetHash = next === 'network' ? '#/trace' : '#/trace?tab=' + next;
          if (CoreRoute.hash !== targetHash) CoreRoute.hash = targetHash;
          else paint();
        };
      });

      const btnClearNet = root.querySelector('[data-tr=clear-net]');
      if (btnClearNet)
        btnClearNet.onclick = () => {
          // Clears ONLY network log — NEVER touches CoreServiceCache or CoreSearchHistory!
          state.ev = [];
          persist();
          if (typeof CoreRequestStats !== 'undefined') CoreRequestStats.clear();
          paint();
        };

      const btnToggleSafe = root.querySelector('[data-tr=toggle-safe]');
      if (btnToggleSafe)
        btnToggleSafe.onclick = () => {
          CoreSafeSearch.setSafeMode(!CoreSafeSearch.isSafeMode());
          paint();
        };

      const btnClearHist = root.querySelector('[data-tr=clear-hist]');
      if (btnClearHist)
        btnClearHist.onclick = () => {
          // Clears ONLY Search History — NEVER touches Network log or CoreServiceCache!
          CoreSearchHistory.clearHistory();
          state.sel.clear();
          paint();
        };
      const btnClearSugg = root.querySelector('[data-tr=clear-sugg]');
      if (btnClearSugg)
        btnClearSugg.onclick = () => {
          CoreSearchHistory.clearSuggestionsOnly();
          paint();
        };
      const btnClearSel = root.querySelector('[data-tr=clear-sel]');
      if (btnClearSel)
        btnClearSel.onclick = () => {
          CoreSearchHistory.removeMany([...state.sel]);
          state.sel.clear();
          paint();
        };

      root.querySelectorAll('[data-hsel]').forEach((cb) => {
        cb.onchange = () => {
          const id = cb.dataset.hsel;
          if (cb.checked) state.sel.add(id);
          else state.sel.delete(id);
          paint();
        };
      });
      root.querySelectorAll('[data-hdel]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.hdel;
          CoreSearchHistory.remove(id);
          state.sel.delete(id);
          paint();
        };
      });
      root.querySelectorAll('[data-hgo]').forEach((b) => {
        b.onclick = () => {
          const item = CoreSearchHistory.list().find((it) => it.id === b.dataset.hgo);
          if (!item || isSensitiveQuery(item.q)) return;
          const sec = item.section || 'all';
          if (sec === 'ai') CoreRoute.hash = '#/ai?q=' + encodeURIComponent(item.q);
          else
            CoreRoute.hash =
              '#/search?q=' +
              encodeURIComponent(item.q) +
              (sec && sec !== 'all' ? '&tab=' + encodeURIComponent(sec) : '');
        };
      });
      // Long-press support on history rows alongside click & keyboard actions
      let holdT = 0;
      root.querySelectorAll('.tr-hist-row').forEach((tr) => {
        tr.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button,input')) return;
          holdT = setTimeout(() => {
            root
              .querySelectorAll('.tr-hist-row.tr-hold')
              .forEach((x) => x.classList.remove('tr-hold'));
            tr.classList.add('tr-hold');
          }, 480);
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
          tr.addEventListener(ev, () => clearTimeout(holdT)),
        );
      });
    } catch (err) {
      console.error('[Core Track] render error', err);
      root.innerHTML =
        '<div class="tr-shell"><header class="tr-top"><a href="#/" class="tr-x">' +
        mm('left') +
        '<span>' +
        E(X11('Back')) +
        '</span></a><b class="tr-brand">Core <em>Track</em></b></header><section class="tr-feed"><h2>' +
        E(lang === 'ar' ? 'تعذّر عرض هذا القسم' : 'Could not render this section') +
        '</h2><p class="tr-sub">' +
        E(String((err && err.message) || err)) +
        '</p></section></div>';
    }
  }

  function routeTrace() {
    const m = CoreRoute.hash.match(/^#\/trace(?:\?(.*))?$/);
    if (!m) {
      if (root?.dataset.open) {
        delete root.dataset.open;
        root.replaceChildren();
        root.hidden = true;
        document.body.classList.remove('trace-on');
        const isH =
          !CoreRoute.hash ||
          CoreRoute.hash === '#' ||
          CoreRoute.hash === '#/' ||
          CoreRoute.hash === '#/home';
        document.body.classList.toggle('on-home', isH);
        if (typeof syncBgControls === 'function') syncBgControls(isH);
      }
      return;
    }
    root.hidden = false;
    root.dataset.open = '1';
    document.body.classList.add('trace-on');
    document.body.classList.remove('on-home');
    if (typeof syncBgControls === 'function') syncBgControls(false);
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const p = new URLSearchParams(m[1] || '');
    const t = p.get('tab');
    if (p.get('deep')) state.tab = 'deep';
    else if (['network', 'history', 'deep', 'safe'].includes(t)) state.tab = t;
    else state.tab = 'network';
    paint();
  }
  addEventListener('hashchange', routeTrace);
  return {
    route: routeTrace,
    clearNetwork: () => {
      state.ev = [];
      persist();
      if (typeof CoreRequestStats !== 'undefined') CoreRequestStats.clear();
    },
    clear: () => {
      state.ev = [];
      persist();
    },
    events: () => state.ev.slice(),
    computeDeepAnalytics,
    setProxies(list) {
      for (const v of list || []) if (v) proxies.add(String(v));
    },
    track,
  };
})();

/* ============================================================================
 * [SECTION A] DYNAMIC ROTATING PROXY POOL & SCRAPER ENGINE (ProxyPool11)
 * Dynamically rotates & races 5 distinct CORS relays / public API nodes per
 * request. Fastest valid response wins and aborts the remaining contenders.
 * ============================================================================ */
