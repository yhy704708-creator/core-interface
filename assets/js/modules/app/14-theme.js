/* --- modules/app/14-theme.js --- */
let theme = store.get('theme', 'light'),
  sel = store.get('wp', 'none'),
  custom = null;
const migratePhoto = (v) => {
  if (!v || !v.startsWith('p:') || PHOTOS.includes(v.slice(2))) return v;
  const i = LEGACY_PHOTO_IDS.indexOf(Number(v.slice(2)));
  return i >= 0 ? 'p:' + PHOTOS[i] : 'none';
};
if (migratePhoto(sel) !== sel) {
  sel = migratePhoto(sel);
  store.set('wp', sel);
}
const mobile = () => matchMedia('(max-width:720px)').matches;
const veil = 'linear-gradient(rgba(8,12,34,.3),rgba(8,12,34,.3))';
const photoUrl = (id, w, h) => `https://ik.imagekit.io/1lbs7ykk4/tr:w-${w},h-${h},fo-auto/${id}`;
function curBg() {
  if (custom) return { css: `${veil},url(${custom})`, dark: true };
  if (sel.startsWith('p:'))
    return {
      css: `${veil},url(${photoUrl(sel.slice(2), ...(mobile() ? [1080, 1920] : [1920, 1080]))})`,
      dark: true,
    };
  if (sel.startsWith('g:')) return GRADS[+sel.slice(2)];
  return { css: 'none', dark: false };
}
const sysDarkMedia = matchMedia('(prefers-color-scheme: dark)');
function resolveThemeMode() {
  const m = CoreUserPrefs.get('themeMode');
  if (m === 'system') return sysDarkMedia.matches ? 'dark' : 'light';
  return m === 'dark' || theme === 'dark' ? 'dark' : 'light';
}
function applyBg() {
  const c = curBg(),
    w = $('#wp'),
    eff = resolveThemeMode();
  theme = eff;
  w.style.backgroundImage = c.css;
  w.classList.toggle('on', c.css !== 'none');
  document.body.dataset.mode = eff === 'dark' || c.dark || lo ? 'dark' : 'light';
  $$('#dlg .thumbs button').forEach((b) =>
    b.classList.toggle('sel', !custom && b.dataset.s === sel),
  );
}
sysDarkMedia.addEventListener?.('change', () => {
  if (CoreUserPrefs.get('themeMode') === 'system') applyBg();
});
/* Light/dark while a background is on: the background is set aside and the plain theme applies.
   The background button then brings that same background back before it resumes cycling. */
let parked = (() => {
  const s = migratePhoto(store.get('wp:parked', ''));
  return s && s !== 'none' ? { sel: s, custom: null } : null;
})();
function park(v) {
  parked = v;
  store.set('wp:parked', v && !v.custom ? v.sel : '');
}
const pick = (s) => {
  custom = null;
  sel = s;
  store.set('wp', s);
  park(null);
  applyBg();
};
$('#themeBtn').onclick = () => {
  if (custom || sel !== 'none') {
    park({ sel, custom });
    custom = null;
    sel = 'none';
    store.set('wp', 'none');
    theme = document.body.dataset.mode === 'dark' ? 'light' : 'dark';
  } else theme = document.body.dataset.mode === 'dark' ? 'light' : 'dark';
  store.set('theme', theme);
  CoreUserPrefs.set('themeMode', theme);
  applyBg();
};

PHOTOS.forEach((id) => {
  const b = document.createElement('button');
  b.dataset.s = 'p:' + id;
  b.style.backgroundImage = `url(${photoUrl(id, 300, 200)})`;
  b.setAttribute('aria-label', 'Photo ' + (PHOTOS.indexOf(id) + 1));
  b.onclick = () => pick('p:' + id);
  $('#tPh').append(b);
});
GRADS.forEach((g, i) => {
  const b = document.createElement('button');
  b.dataset.s = 'g:' + i;
  b.style.backgroundImage = g.css;
  b.setAttribute('aria-label', 'Color ' + (i + 1));
  b.onclick = () => pick('g:' + i);
  $('#tGr').append(b);
});

/* tap = next photo, long-press = gallery */
function syncBgControls(onHome) {
  const show = Boolean(onHome),
    b = $('#wpBtn'),
    sep = document.querySelector('.tools .vr'),
    d = $('#dlg');
  if (b) b.hidden = !show;
  if (sep) sep.hidden = !show;
  if (!show && d?.open)
    try {
      d.close();
    } catch {}
}
let timer,
  long = false;
const wb = $('#wpBtn');
wb.addEventListener('pointerdown', () => {
  long = false;
  timer = setTimeout(() => {
    long = true;
    $('#dlg').showModal();
  }, 550);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
  wb.addEventListener(ev, () => clearTimeout(timer)),
);
wb.addEventListener('contextmenu', (e) => e.preventDefault());
wb.addEventListener('click', () => {
  if (long) {
    long = false;
    return;
  }
  if (parked) {
    const p = parked;
    park(null);
    custom = p.custom;
    sel = p.sel;
    store.set('wp', sel);
    applyBg();
    return;
  }
  const order = ['none', ...PHOTOS.map((i) => 'p:' + i)],
    i = order.indexOf(sel);
  pick(order[(i + 1) % order.length]);
});
$('#noneBtn').onclick = () => pick('none');
$('#closeBtn').onclick = () => $('#dlg').close();
$('#upBtn').onclick = () => $('#file').click();
$('#file').onchange = (e) => {
  const f = e.target.files[0];
  if (!f) return;
  custom = URL.createObjectURL(f);
  park(null);
  applyBg();
  $('#dlg').close();
};

/* Core AI — a browser-only workspace. Bounded planning, search and public-page extraction; no server is required. */
