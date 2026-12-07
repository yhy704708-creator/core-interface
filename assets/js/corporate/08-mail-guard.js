/* لو استبدل مزوّد الاستضافة العناوين بـ [email protected]، أعدها إلى نصّها الحقيقي. */
(function () {
  function decode(hex) {
    if (!hex || hex.length < 4 || hex.length % 2) return '';
    var key = parseInt(hex.substr(0, 2), 16),
      out = '';
    for (var i = 2; i < hex.length; i += 2)
      out += String.fromCharCode(parseInt(hex.substr(i, 2), 16) ^ key);
    return out;
  }
  function setText(el, txt) {
    /* only the words change: an icon next to them stays */
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      n,
      last = null;
    while ((n = w.nextNode())) last = n;
    if (last) last.nodeValue = txt;
    else el.appendChild(document.createTextNode(txt));
  }
  function placeholder(t) {
    t = (t || '').replace(/\u00a0/g, ' ').trim();
    return (
      !t ||
      /^\[?\s*e-?mail(\s+protected)?\s*\]?$/i.test(t) ||
      /^protected$/i.test(t) ||
      /^\[email/i.test(t)
    );
  }
  function repair() {
    var els = document.querySelectorAll('[data-cfemail]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i],
        addr = decode(el.getAttribute('data-cfemail'));
      if (!addr) continue;
      var a = el.closest ? el.closest('a') : null;
      if (a) {
        a.setAttribute('href', 'mailto:' + addr);
        setText(a, addr);
        a.classList.remove('__cf_email__');
      } else setText(el, addr);
      el.removeAttribute('data-cfemail');
    }
    /* a filter that only swapped the words of a mail link, and left its href alone */
    var links = document.querySelectorAll('a[href^="mailto:"]');
    for (var j = 0; j < links.length; j++) {
      var b = links[j],
        to = b.getAttribute('href').slice(7).split('?')[0];
      if (to.indexOf('@') > 0 && placeholder(b.textContent)) setText(b, to);
    }
  }
  repair();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', repair);
  window.addEventListener('load', repair);
})();
