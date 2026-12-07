/* --- modules/app/12-launcher.js --- */
let lo = false;
function setLauncher(v) {
  lo = v;
  if (v) renderApps(true);
  document.body.classList.toggle('lo', v);
  $('#launcher').setAttribute('aria-hidden', !v);
  applyBg();
  if (v && !matchMedia('(max-width:720px)').matches) setTimeout(() => $('#lq').focus(), 350);
}
$('#gridBtn').onclick = () => setLauncher(!lo);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setLauncher(false);
    $('#lmenu').classList.remove('open');
  }
});
$('#launcher').addEventListener('click', (e) => {
  if (e.target.id === 'launcher') setLauncher(false);
});
$('#lback').onclick = () => setLauncher(false);

/* ===== routing ===== */
/* Home appearance controls: visible only while the home page is at rest at the top. */
(function () {
  const sync = () => {
    const home = document.body.classList.contains('on-home');
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    document.body.classList.toggle('home-scrolled', home && y > 4);
  };
  addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync, { passive: true });
  addEventListener('pageshow', sync);
  addEventListener('core-route-change', () => {
    sync();
    requestAnimationFrame(sync);
  });
  sync();
})();
