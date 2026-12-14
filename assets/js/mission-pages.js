/* Static starfield for inner pages (drawn once, no animation, so it never slows a page down). */
(function () {
  try {
    var c = document.createElement('canvas'); c.id = 'stars'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
    var x = c.getContext('2d');
    function draw() {
      var d = Math.min(devicePixelRatio || 1, 2), w = c.width = innerWidth * d, h = c.height = innerHeight * d;
      x.clearRect(0, 0, w, h); x.fillStyle = '#cfeaff';
      for (var i = 0, n = innerWidth < 760 ? 60 : 110; i < n; i++) { x.globalAlpha = Math.random() * 0.6 + 0.25; var s = (Math.random() * 1.4 + 0.5) * d; x.fillRect(Math.random() * w, Math.random() * h, s, s); }
    }
    draw(); var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 200); });
  } catch (e) { /* optional */ }
})();
