/* menu button: open, close, Escape, click outside, click a link */
(function () {
  var nav = document.querySelector('.nav'),
    b = document.getElementById('burger'),
    m = document.getElementById('menu');
  if (!nav || !b || !m) return;
  function set(on) {
    nav.classList.toggle('menu-open', on);
    b.setAttribute('aria-expanded', on);
    b.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  }
  b.addEventListener('click', function (e) {
    e.stopPropagation();
    set(!nav.classList.contains('menu-open'));
  });
  m.addEventListener('click', function (e) {
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target)) set(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      set(false);
      b.focus();
    }
  });

  /* highlight the link of the section you are in (desktop bar) */
  var links = Array.prototype.slice.call(m.querySelectorAll('a[href^="#"]')).filter(function (a) { return a.getAttribute('href').length > 1 && a.getAttribute('href') !== '#contact'; });
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var tk = false;
  function spy() {
    tk = false;
    var y = window.scrollY + 140, cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top + window.scrollY <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === cur); });
  }
  addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();
})();
