/* buildIt inner pages: calm starfield behind the page (same stars as the home page). */
(function () {
  try {
    var cv = document.getElementById('stars');
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'stars'; cv.setAttribute('aria-hidden', 'true'); document.body.insertBefore(cv, document.body.firstChild); }
    var cx = cv.getContext('2d'), W = 0, H = 0, D = 1, S = [], run = true;
    var quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() {
      D = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * D; H = cv.height = innerHeight * D; S = [];
      for (var i = 0, n = innerWidth < 700 ? 70 : 140; i < n; i++) S.push({ x: Math.random(), y: Math.random(), z: Math.random() * 0.9 + 0.1, p: Math.random() * 6.28, h: Math.random() });
    }
    function frame(ms) {
      if (!run) return;
      var t = ms / 1000; cx.clearRect(0, 0, W, H);
      for (var i = 0; i < S.length; i++) {
        var s = S[i], x = ((s.x * W - t * 2 * s.z * D) % W + W) % W, y = ((s.y * H + t * 1.5 * s.z * D) % H + H) % H;
        var tw = quiet ? 1 : 0.65 + 0.35 * Math.sin(t * (0.8 + s.z) + s.p);
        cx.fillStyle = (s.h > 0.88 ? 'rgba(240,170,255,' : s.h > 0.5 ? 'rgba(175,205,255,' : 'rgba(255,255,255,') + (s.z * 0.9 * tw).toFixed(2) + ')';
        cx.beginPath(); cx.arc(x, y, (s.z * 1.5 + 0.3) * D, 0, 6.283); cx.fill();
      }
      if (!quiet) requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', function () { size(); if (quiet) frame(0); });
    document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run && !quiet) requestAnimationFrame(frame); });
    frame(0); if (!quiet) requestAnimationFrame(frame);
  } catch (e) {}
})();
