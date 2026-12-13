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
})();
