/* Terms of use: keep the active contents entry in view inside the sticky sidebar. */
(function () {
  'use strict';
  var toc = document.querySelector('#v-terms .pv-toc');
  if (!toc) return;
  var pending = false;
  function sync() {
    pending = false;
    var a = toc.querySelector('.pv-toc-list a.active') || toc.querySelector('a.active');
    if (!a) return;
    var t = toc.getBoundingClientRect(),
      r = a.getBoundingClientRect();
    if (r.top < t.top + 8) toc.scrollTop -= t.top + 8 - r.top;
    else if (r.bottom > t.bottom - 8) toc.scrollTop += r.bottom - t.bottom + 8;
  }
  addEventListener(
    'scroll',
    function () {
      if (!pending) {
        pending = true;
        requestAnimationFrame(sync);
      }
    },
    { passive: true },
  );
  addEventListener('core-route-change', function () {
    requestAnimationFrame(sync);
  });
})();
