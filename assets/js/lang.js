/* Language switch for every page. ?lang=ar or ?lang=en, remembered in the browser. */
(function () {
  var m = location.search.match(/[?&]lang=(ar|en)/), l = m && m[1];
  try { if (l) localStorage.setItem('bi_lang', l); else l = localStorage.getItem('bi_lang'); } catch (e) {}
  var ar = l === 'ar', d = document.documentElement;
  function add(tag, props) { var el = document.createElement(tag); for (var k in props) el[k] = props[k]; return el; }
  if (ar) {
    d.lang = 'ar'; d.dir = 'rtl';
    document.head.appendChild(add('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&display=swap' }));
    document.head.appendChild(add('link', { rel: 'stylesheet', href: 'assets/css/rtl.css' }));
  }
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.querySelector('[data-lang-toggle]');
    if (!b) {
      var nav = document.querySelector('nav');
      if (nav) { b = add('a', {}); b.setAttribute('data-lang-toggle', ''); nav.appendChild(b); }
    }
    if (b) { b.textContent = ar ? 'English' : 'العربية'; var q = new URLSearchParams(location.search); q.set('lang', ar ? 'en' : 'ar'); b.href = '?' + q + location.hash; b.lang = ar ? 'en' : 'ar'; }
    if (ar) document.body.appendChild(add('script', { src: 'assets/js/i18n-ar.js' }));
  });
})();
