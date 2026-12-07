/* --- modules/app/10-home-input.js --- */
const sc = new Map();
async function suggest(q) {
  const k = lang + '|' + q;
  if (sc.has(k)) return sc.get(k);
  const d = await jsonp(
    'https://suggestqueries.google.com/complete/search?client=firefox&hl=' +
      lang +
      '&q=' +
      encodeURIComponent(q),
  );
  const out = CoreSafeSearch.filterQueries(
    (Array.isArray(d) && Array.isArray(d[1]) ? d[1] : []).map((x) => (Array.isArray(x) ? x[0] : x)),
  ).slice(0, 8);
  sc.set(k, out);
  return out;
}
async function refresh() {
  const q = input.value.trim(),
    my = ++seq;
  paintSide();
  if (!q || !CoreUserPrefs.get('trendingAutocomplete')) {
    paintMain([], q);
    return;
  }
  try {
    const l = await suggest(q);
    if (my !== seq) return;
    paintMain(l, q);
  } catch (e) {
    if (my === seq) paintMain([], '');
  }
}
input.addEventListener('focus', () => {
  setSM(true);
  refresh();
});
input.addEventListener('input', () => {
  clearTimeout(tmr);
  tmr = setTimeout(refresh, 120);
});
input.addEventListener('keydown', (e) => {
  const rows = [...pMain.querySelectorAll('.prow')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!rows.length) return;
    idx = e.key === 'ArrowDown' ? Math.min(idx + 1, rows.length - 1) : Math.max(idx - 1, -1);
    rows.forEach((r, i) => r.classList.toggle('sel', i === idx));
    if (idx >= 0) rows[idx].scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const v = idx >= 0 && items[idx] ? items[idx] : input.value;
    if (idx >= 0) input.value = v;
    go('search', v);
  } else if (e.key === 'Escape') {
    setSM(false);
    input.blur();
  }
});
/* leave search mode when tapping outside the bar and the panel */
document.addEventListener('pointerdown', (e) => {
  if (!sm) return;
  if (e.target.closest('.sbox,#panel,#voice,.tools,#dlg,header')) return;
  setSM(false);
  input.blur();
});

/* tap = open, long-press on a recent = remove */
let lpT = 0,
  lpHit = false;
pSide.addEventListener('pointerdown', (e) => {
  const r = e.target.closest('.prow.rc');
  if (!r || e.target.closest('[data-rm]')) return;
  lpHit = false;
  lpT = setTimeout(() => {
    lpHit = true;
    pSide.querySelectorAll('.rc.hold').forEach((x) => x.classList.remove('hold'));
    r.classList.add('hold');
  }, 480);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
  pSide.addEventListener(ev, () => clearTimeout(lpT)),
);
pSide.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.rc')) e.preventDefault();
});
pSide.addEventListener('click', (e) => {
  const rm = e.target.closest('[data-rm]');
  if (rm) {
    const v = rm.parentElement.dataset.v;
    setRecent(getRecent().filter((x) => x !== v));
    paintSide();
    return;
  }
  if (lpHit) {
    lpHit = false;
    return;
  }
  const r = e.target.closest('.prow');
  if (r) {
    input.value = r.dataset.v;
    go('search', r.dataset.v);
  }
});
pMain.addEventListener('click', (e) => {
  const r = e.target.closest('.prow');
  if (r) {
    input.value = r.dataset.v;
    go('search', r.dataset.v);
  }
});
panel.addEventListener('mousedown', (e) => e.preventDefault());

/* In Core Main, search/AI/visual actions redirect cleanly to the external Core Search domain. */
function resolveExternalSearchOrigin() {
  return String(
    window.CORE_SEARCH_ORIGIN ||
      (typeof CORE_SEARCH_ORIGIN !== 'undefined' ? CORE_SEARCH_ORIGIN : 'https://search.core.kz.ci'),
  ).replace(/\/+$/, '');
}
function go(kind, q) {
  q = (q || '').trim();
  if (kind !== 'deep' && !q && !attached) return;
  if (q && !isSensitiveQuery(q)) {
    setRecent([q, ...getRecent().filter((x) => x !== q)]);
    CoreSearchHistory.add({ q, section: kind === 'deep' ? 'ai' : 'all', lang });
  }
  input.blur();
  setSM(false);
  const origin = resolveExternalSearchOrigin();
  if (kind === 'deep') {
    location.href = origin + '/ai/' + (q ? '?q=' + encodeURIComponent(q) : '?mode=deep');
  } else {
    location.href = origin + '/search/?q=' + encodeURIComponent(q);
  }
}
$('#form').onsubmit = (e) => {
  e.preventDefault();
  go('search', input.value);
};
$('#form').addEventListener('click', (e) => {
  if (e.target === $('#form')) input.focus();
});
$('#deepBtn').onclick = () => go('deep', input.value);
$('#lform').onsubmit = (e) => {
  e.preventDefault();
  const q = $('#lq').value.trim();
  setLauncher(false);
  if (q) {
    input.value = q;
    go('search', q);
  }
};
$('#goBtn').addEventListener('pointerdown', (e) => e.preventDefault());
$('#deepBtn').addEventListener('pointerdown', (e) => e.preventDefault());

/* ===== image: open Visual Search on external Core Search ===== */
$('#imgBtn').addEventListener('pointerdown', (e) => e.preventDefault());
$('#imgBtn').onclick = () => {
  const q = String(input.value || '').trim().slice(0, 4000);
  const origin = resolveExternalSearchOrigin();
  location.href = origin + '/visual/' + (q ? '?q=' + encodeURIComponent(q) : '');
};

/* ===== voice: floating window, hold the button to talk ===== */
