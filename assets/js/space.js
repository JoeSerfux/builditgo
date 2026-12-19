/* buildIt space: calm 3D starfield (depth parallax, no warp), live console, glow, magnetic buttons, depth reveals. */
/* welcome screen: shows once per visit, the site and stars stay visible behind it. Tap, Enter or Esc to skip. */
(function () {
  var w = document.getElementById('welcome'); if (!w) return;
  try {
    var seen = false, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { seen = sessionStorage.getItem('bi_welcome') || (Date.now() - (+localStorage.getItem('bi_welcome_t') || 0) < 864e5); } catch (e) {}
    if (quiet || seen) { w.remove(); return; }
    try { sessionStorage.setItem('bi_welcome', '1'); localStorage.setItem('bi_welcome_t', Date.now()); } catch (e) {}
    var ar = document.documentElement.lang === 'ar', root = document.documentElement;
    var hi = document.getElementById('wHi'), go = document.getElementById('wGo');
    var words = ar ? ['أهلاً بكم', 'Welcome', 'Bienvenue', 'Bienvenidos'] : ['Welcome', 'أهلاً بكم', 'Bienvenue', 'Bienvenidos'];
    if (ar) {
      hi.textContent = words[0];
      document.getElementById('wTo').textContent = 'إلى عملائنا وعائلتنا';
      document.getElementById('wSub').textContent = 'شكراً لثقتكم في buildIt. كل ما نبنيه، نبنيه من أجلكم.';
      go.textContent = 'ادخل إلى buildIt'; w.setAttribute('aria-label', 'أهلاً بكم في buildIt');
    }
    root.classList.add('w-lock');
    var k = 0, cyc = setInterval(function () {
      k = (k + 1) % words.length; var s = document.createElement('span'); s.textContent = words[k];
      if (/[\u0600-\u06FF]/.test(words[k])) s.dir = 'rtl'; hi.replaceChildren(s);
    }, 1150), auto, done = false;
    function close() {
      if (done) return; done = true; clearInterval(cyc); clearTimeout(auto);
      root.classList.remove('w-lock'); w.classList.add('out');
      document.removeEventListener('keydown', key);
      setTimeout(function () { w.remove(); }, 1100);
    }
    function key(e) { if (e.key === 'Escape' || e.key === 'Enter') close(); }
    document.addEventListener('keydown', key);
    w.addEventListener('pointerdown', close);
    auto = setTimeout(close, 6500);
    try { go.focus({ preventScroll: true }); } catch (e) {}
  } catch (e) { w.remove(); document.documentElement.classList.remove('w-lock'); }
})();

(function () {
  'use strict';
  try {
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var root = document.documentElement, cv = document.getElementById('space'), cx = cv.getContext('2d');
    var W, H, D, S = [], mx = 0, my = 0, tx = 0, ty = 0, run = true, t0 = Date.now(), sh = null, nextSh = 5;
    function size() {
      var lite = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
      D = lite ? 1 : Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * D; H = cv.height = innerHeight * D;
      var n = Math.round(Math.min(lite ? 140 : 420, innerWidth * innerHeight / 3200)); S = [];
      for (var i = 0; i < n; i++) S.push({ x: Math.random(), y: Math.random(), z: Math.random() * 0.9 + 0.1, h: Math.random(), p: Math.random() * 6.28 });
    }
    size(); addEventListener('resize', size);
    var scene = document.getElementById('scene');
    addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    function frame() {
      if (!run) return;
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      if (scene && fine) { scene.style.setProperty('--ry', (mx * 12).toFixed(2) + 'deg'); scene.style.setProperty('--rx', (-my * 9).toFixed(2) + 'deg'); }
      var t = (Date.now() - t0) / 1000, sy = scrollY;
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < S.length; i++) {
        var s = S[i], z = s.z;
        var x = ((s.x * W - mx * 70 * z * D - t * 2 * z * D) % W + W) % W;
        var y = ((s.y * H - sy * 0.18 * z * D + t * 1.5 * z * D) % H + H) % H;
        var tw = reduce ? 1 : 0.65 + 0.35 * Math.sin(t * (0.8 + z) + s.p);
        cx.fillStyle = (s.h > 0.88 ? 'rgba(240,170,255,' : s.h > 0.5 ? 'rgba(175,205,255,' : 'rgba(255,255,255,') + (z * 0.9 * tw).toFixed(2) + ')';
        cx.beginPath(); cx.arc(x, y, (z * 1.5 + 0.3) * D, 0, 6.283); cx.fill();
      }
      if (!reduce) {
        /* a rare, quiet shooting star */
        if (!sh && t > nextSh) { sh = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.35, vx: (1000 + Math.random() * 500) * D, vy: (380 + Math.random() * 260) * D, life: 0 }; nextSh = t + 8 + Math.random() * 10; }
        if (sh) {
          sh.life += 1 / 60; var hx = sh.x + sh.vx * sh.life, hy = sh.y + sh.vy * sh.life, tl = 0.14, a = Math.sin(Math.PI * Math.min(sh.life / 0.9, 1));
          var g = cx.createLinearGradient(hx - sh.vx * tl, hy - sh.vy * tl, hx, hy);
          g.addColorStop(0, 'rgba(190,160,255,0)'); g.addColorStop(1, 'rgba(255,255,255,' + (0.85 * a).toFixed(2) + ')');
          cx.strokeStyle = g; cx.lineWidth = 1.6 * D; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(hx - sh.vx * tl, hy - sh.vy * tl); cx.lineTo(hx, hy); cx.stroke();
          if (sh.life > 0.9) sh = null;
        }
      }
      requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) requestAnimationFrame(frame); });
    frame();

    /* console: mission clock + gently living bars */
    var clk = document.getElementById('mclk'), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    setInterval(function () {
      if (document.hidden) return;
      if (clk) { var s = Math.floor((Date.now() - t0) / 1000); clk.textContent = 'T+ ' + p2(Math.floor(s / 3600)) + ':' + p2(Math.floor(s / 60) % 60) + ':' + p2(s % 60); }
    }, 1000);
    var bars = $$('.sys u i'), base = bars.map(function (b) { return parseFloat(b.style.getPropertyValue('--v')) || 80; });
    if (!reduce) setInterval(function () { if (!document.hidden) bars.forEach(function (b, i) { b.style.setProperty('--v', Math.max(60, Math.min(98, base[i] + (Math.random() * 10 - 5))).toFixed(0) + '%'); }); }, 2600);

    /* soft light that follows the cursor across the whole page */
    if (fine) {
      var cl = document.createElement('div'); cl.className = 'cursor-light'; document.body.appendChild(cl);
      addEventListener('pointermove', function (e) { cl.style.setProperty('--cx', e.clientX + 'px'); cl.style.setProperty('--cy', e.clientY + 'px'); }, { passive: true });
    }

    /* progress bar, nav state, process line */
    var bar = document.createElement('div'); bar.id = 'fx-bar'; document.body.appendChild(bar);
    var nav = $('.nav'), steps = $('.steps');
    function onScroll() {
      var max = root.scrollHeight - innerHeight; root.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0);
      if (nav) nav.classList.toggle('scrolled', scrollY > 20);
      if (steps) { var r = steps.getBoundingClientRect(); root.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.2))).toFixed(3)); steps.style.setProperty('--p', root.style.getPropertyValue('--p')); }
    }
    var tt = document.createElement('button'); tt.id = 'totop'; tt.type = 'button'; tt.setAttribute('aria-label', 'Back to top');
    tt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'; document.body.appendChild(tt);
    tt.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    function onScroll2() { tt.classList.toggle('show', scrollY > 900); }
    addEventListener('scroll', onScroll2, { passive: true }); onScroll2();
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* cursor glow on cards, tilt on the active work card, magnetic main buttons */
    if (fine) {
      document.addEventListener('pointermove', function (e) {
        var g = e.target.closest && e.target.closest('.svc, .work-link, .sum, .fm, .step, .grid .card');
        if (g) {
          g.classList.add('glow'); var r = g.getBoundingClientRect();
          g.style.setProperty('--mx', (e.clientX - r.left) + 'px'); g.style.setProperty('--my', (e.clientY - r.top) + 'px');
          if (g.classList.contains('work-link')) { g.style.setProperty('--try', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + 'deg'); g.style.setProperty('--trx', ((0.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2) + 'deg'); }
        }
        var b = e.target.closest && e.target.closest('.cta .btn, #send-form, #order-plan');
        if (b && !b.disabled) { var q = b.getBoundingClientRect(); b.style.setProperty('--tx', ((e.clientX - q.left - q.width / 2) * 0.15).toFixed(1) + 'px'); b.style.setProperty('--ty', ((e.clientY - q.top - q.height / 2) * 0.25).toFixed(1) + 'px'); }
      }, { passive: true });
      document.addEventListener('pointerout', function (e) {
        var b = e.target.closest && e.target.closest('.btn'); if (b) { b.style.removeProperty('--tx'); b.style.removeProperty('--ty'); }
        var w = e.target.closest && e.target.closest('.work-link'); if (w) { w.style.removeProperty('--try'); w.style.removeProperty('--trx'); }
      });
    }

    /* work carousel: cards in front of you are big and bright, the ones at the sides turn away */
    var track = document.getElementById('track');
    if (track) {
      var cards = $$('.work-link', track), tk = false;
      var dp = function () {
        tk = false; var mid = track.scrollLeft + track.clientWidth / 2;
        cards.forEach(function (c) {
          var d = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth, a = Math.min(Math.abs(d), 1.6);
          c.style.setProperty('--ry3', (-d * 16).toFixed(1) + 'deg'); c.style.setProperty('--sc', (1 - a * 0.08).toFixed(3)); c.style.setProperty('--op', (1 - Math.min(a, 1.4) * 0.4).toFixed(2));
        });
      };
      track.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(dp); } }, { passive: true });
      addEventListener('resize', dp); addEventListener('load', dp); setTimeout(dp, 150);
    }


    /* plan builder: step strip follows your progress, the total pops when it changes */
    var pc = document.getElementById('count'), pp = document.getElementById('price'), fl = $$('.flow li');
    function flowUpdate() {
      var n = parseInt(pc && pc.textContent, 10) || 0;
      fl.forEach(function (li, i) { li.classList.toggle('done', i === 0 && n > 0); li.classList.toggle('cur', n > 0 ? i > 0 : i === 0); });
    }
    if (pc && 'MutationObserver' in window) { new MutationObserver(flowUpdate).observe(pc, { childList: true, characterData: true, subtree: true }); flowUpdate(); }
    if (pp && !reduce && 'MutationObserver' in window) new MutationObserver(function () { pp.classList.remove('bump'); void pp.offsetWidth; pp.classList.add('bump'); }).observe(pp, { childList: true, characterData: true, subtree: true });

    /* FAQ: one answer open at a time */
    $$('.faq details').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) $$('.faq details').forEach(function (o) { if (o !== d) o.open = false; }); }); });

    /* depth reveal */
    var t = $$('section h2, section .lead, .grid > .card, .steps > .step, .faq details, .conf .sum, .svc, .abt > *, .final > *');
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12 });
      t.forEach(function (el) {
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--d', Math.min(i, 6) * 0.08 + 's'); el.classList.add('rv'); io.observe(el);
      });
    }
  } catch (e) { /* never break the site */ }
})();