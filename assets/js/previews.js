/* Sample slider: mini previews that scale to fit, swipe, drag, arrows, dots and a gentle autoplay. */
(function () {
  'use strict';
  var shots = document.querySelectorAll('.shot');
  function fit() {
    shots.forEach(function (s) { s.style.setProperty('--k', s.clientWidth / 1280); });
  }
  fit();
  addEventListener('resize', fit);
  addEventListener('load', fit);
  if ('ResizeObserver' in window) shots.forEach(function (s) { new ResizeObserver(fit).observe(s); });

  var track = document.getElementById('track');
  if (!track) return;
  var cards = Array.prototype.slice.call(track.children),
    dotsBox = document.getElementById('dots'),
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
    cur = 0, dots = [], paused = false, visible = true, dragged = false;

  cards.forEach(function (c, i) {
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Show sample ' + (i + 1));
    d.onclick = function () { go(i); };
    dotsBox.appendChild(d);
    dots.push(d);
  });
  function go(i) {
    i = (i + cards.length) % cards.length;
    var c = cards[i];
    track.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  function mark() {
    var mid = track.scrollLeft + track.clientWidth / 2, best = 0, gap = 1e9;
    cards.forEach(function (c, i) {
      var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < gap) { gap = d; best = i; }
    });
    cur = best;
    load();
    cards.forEach(function (c, i) { c.classList.toggle('on', i === best); dots[i].classList.toggle('on', i === best); });
  }
  /* each demo is a whole page, so keep only a few alive at once.
     Desktop: the one on screen plus its two neighbours. Phones: just the one on screen,
     and only once the swipe has settled. Everything else is unloaded to free memory. */
  var lite = matchMedia('(max-width: 900px), (pointer: coarse)').matches,
    reach = lite ? 0 : 1,
    near = !('IntersectionObserver' in window),
    settle = 0;
  function sync() {
    if (!near) return;
    var want = {};
    for (var k = -reach; k <= reach; k++) want[(cur + k + cards.length) % cards.length] = 1;
    cards.forEach(function (c, i) {
      var f = c.querySelector('iframe');
      if (!f) return;
      var src = f.getAttribute('data-src') || f.getAttribute('data-url');
      if (!src) return;
      f.setAttribute('data-url', src);
      f.removeAttribute('data-src');
      var live = f.getAttribute('data-live') === '1';
      if (want[i] && !live) { f.src = src; f.setAttribute('data-live', '1'); }
      else if (!want[i] && live) { f.src = 'about:blank'; f.setAttribute('data-live', '0'); }
    });
  }
  function load() {
    clearTimeout(settle);
    settle = setTimeout(sync, near && !lite ? 0 : 220);
  }
  if (!near)
    new IntersectionObserver(function (es, o) {
      if (es[0].isIntersecting) { near = true; o.disconnect(); sync(); }
    }, { rootMargin: '300px 0px' }).observe(track);
  var tick = false;
  track.addEventListener('scroll', function () {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () { tick = false; mark(); });
  }, { passive: true });
  document.getElementById('prev').onclick = function () { go(cur - 1); };
  document.getElementById('next').onclick = function () { go(cur + 1); };
  document.getElementById('slider').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') go(cur - 1);
    else if (e.key === 'ArrowRight') go(cur + 1);
  });

  /* mouse drag (touch already swipes natively) */
  var sx = 0, sl = 0, down = false;
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;
    down = true; dragged = false; sx = e.clientX; sl = track.scrollLeft;
  });
  addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (Math.abs(dx) > 6) { dragged = true; track.classList.add('drag'); }
    if (dragged) track.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', function () {
    if (!down) return;
    down = false;
    if (dragged) { track.classList.remove('drag'); go(cur); }
  });
  track.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); dragged = false; } }, true);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* autoplay: pauses on hover, focus, touch, drag, or when off screen */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    var box = document.getElementById('slider');
    ['pointerenter', 'focusin', 'touchstart'].forEach(function (n) { box.addEventListener(n, function () { paused = true; }, { passive: true }); });
    ['pointerleave', 'focusout'].forEach(function (n) { box.addEventListener(n, function () { paused = false; }); });
    if ('IntersectionObserver' in window)
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.4 }).observe(box);
    setInterval(function () { if (!paused && visible && !document.hidden) go(cur + 1); }, 5000);
  }
  mark();
  setTimeout(function () { go(0); }, 50);
})();