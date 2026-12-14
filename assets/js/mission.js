/* Mission-control extras: boot sequence, reactive starfield, section colors, live console, launch. */
(function () {
  'use strict';
  try {
    var $ = function (id) { return document.getElementById(id); };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    var root = document.documentElement, acc = '#4fd8ff';

    /* ---- boot sequence (once per visit, tap to skip) ---- */
    try {
      if (!reduce && !sessionStorage.getItem('bi_boot')) {
        sessionStorage.setItem('bi_boot', '1');
        var b = document.createElement('div'); b.id = 'boot';
        var L = ['> buildIt mission control', '> checking systems ........ ok', '> link to your business ... ready', '> all systems go'], i = 0;
        var step = setInterval(function () {
          if (i < L.length) { var p = document.createElement('p'); p.textContent = L[i++]; b.appendChild(p); } else { clearInterval(step); done(); }
        }, 260);
        var done = function () { b.classList.add('out'); setTimeout(function () { b.remove(); }, 500); };
        b.addEventListener('pointerdown', function () { clearInterval(step); done(); });
        document.body.appendChild(b);
      }
    } catch (e) {}

    /* ---- mission clock ---- */
    var t0 = Date.now(), clk = $('mclk'), hold = false;
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    function tick() {
      if (!clk || hold) return;
      var s = Math.floor((Date.now() - t0) / 1000);
      clk.textContent = 'T+ ' + p2(Math.floor(s / 3600)) + ':' + p2(Math.floor(s / 60) % 60) + ':' + p2(s % 60);
    }
    tick(); setInterval(function () { if (!document.hidden) tick(); }, 1000);

    /* ---- starfield: drifts, streaks when you scroll, ripples when you tap, leans toward your pointer ---- */
    var cv = $('stars'), cx = cv.getContext('2d'), W = 0, H = 0, D = 1, stars = [], rip = [], vel = 0, last = scrollY, px = 0, tx = 0, run = false;
    var drift = !reduce && fine, sh = null, nextSh = Date.now() + 3500;
    function size() {
      D = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * D; H = cv.height = innerHeight * D; stars = [];
      for (var i = 0, n = small ? 70 : 150; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.9 + 0.1, a: Math.random() * 0.6 + 0.3 });
      kick();
    }
    function kick() { if (!small && !run) { run = true; requestAnimationFrame(loop); } }
    function loop() {
      px += (tx - px) * 0.06; vel *= 0.92;
      cx.clearRect(0, 0, W, H); cx.fillStyle = cx.strokeStyle = '#cfeaff';
      var streak = Math.min(vel, 60) * D;
      stars.forEach(function (s) {
        s.y += (drift ? 0.15 : 0) * s.z * D + vel * 0.5 * s.z * D;
        if (s.y > H) { s.y = 0; s.x = Math.random() * W; } else if (s.y < 0) s.y = H;
        var x = s.x + px * s.z * 40 * D; cx.globalAlpha = s.a;
        if (streak > 3) { cx.lineWidth = s.z * D; cx.beginPath(); cx.moveTo(x, s.y); cx.lineTo(x, s.y - streak * s.z); cx.stroke(); }
        else cx.fillRect(x, s.y, s.z * 1.6 * D, s.z * 1.6 * D);
      });
      if (drift) {
        if (!sh && Date.now() > nextSh) { sh = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.35, l: 0 }; }
        if (sh) { var g = cx.createLinearGradient(sh.x, sh.y, sh.x - 140 * D, sh.y - 60 * D); g.addColorStop(0, '#fff'); g.addColorStop(1, 'transparent');
          cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 2 * D; cx.beginPath(); cx.moveTo(sh.x, sh.y); cx.lineTo(sh.x - 140 * D, sh.y - 60 * D); cx.stroke();
          sh.x += 22 * D; sh.y += 9 * D; if (sh.x > W + 150 * D || sh.y > H) { sh = null; nextSh = Date.now() + 6000 + Math.random() * 6000; } }
      }
      cx.strokeStyle = acc; cx.lineWidth = 2 * D;
      rip = rip.filter(function (r) { r.r += 5 * D; r.a -= 0.018; if (r.a <= 0) return false; cx.globalAlpha = r.a; cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, 6.283); cx.stroke(); return true; });
      run = (drift && !document.hidden) || vel > 0.4 || rip.length > 0;
      if (run) requestAnimationFrame(loop);
    }
    function ping(x, y) { rip.push({ x: x * D, y: y * D, r: 4, a: 0.9 }); kick(); }
    size(); addEventListener('resize', size);
    addEventListener('scroll', function () { var d = Math.abs(scrollY - last); last = scrollY; vel = Math.max(vel, Math.min(d, 80) * 0.5); if (!reduce) kick(); }, { passive: true });
    document.addEventListener('visibilitychange', kick);
    if (!reduce) addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button,input,textarea,select,summary,label,iframe,.cb,.ss')) return; ping(e.clientX, e.clientY);
    }, { passive: true });
    if (fine && !reduce) {
      var sp = document.createElement('div'); sp.id = 'spot'; document.body.appendChild(sp);
      var mx = 0, my = 0, pt = false;
      addEventListener('pointermove', function (e) {
        tx = e.clientX / innerWidth - 0.5; mx = e.clientX; my = e.clientY;
        if (!pt) { pt = true; requestAnimationFrame(function () { pt = false; sp.style.transform = 'translate(' + (mx - 300) + 'px,' + (my - 300) + 'px)'; }); }
      }, { passive: true });
    }

    /* ---- the page color follows the section you are in ---- */
    var hues = { top: '#4fd8ff', services: '#6aa8ff', plan: '#a78bff', process: '#4dffb0', work: '#ff6ad5', faq: '#3df2e0', contact: '#8bffd1' };
    var names = { top: 'Launch pad', services: 'Payload bay', plan: 'Flight plan', process: 'Mission timeline', work: 'Flight records', faq: 'Comms', contact: 'Transmission' };
    var sec = document.createElement('div'); sec.id = 'sector'; sec.innerHTML = '<i></i><span>SECTOR <b>Launch pad</b></span>'; document.body.appendChild(sec);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && hues[e.target.id]) { acc = hues[e.target.id]; root.style.setProperty('--blue', acc); sec.querySelector('b').textContent = names[e.target.id]; } });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(hues).forEach(function (k) { var n = $(k); if (n) io.observe(n); });
    }

    /* ---- console: tap a system to run a check, tap the radar to ping, launch button ---- */
    var rows = document.querySelectorAll('.sys li');
    rows.forEach(function (li) {
      li.tabIndex = 0; li.setAttribute('role', 'button');
      var go = function () {
        var em = li.querySelector('em'), bar = li.querySelector('u i');
        if (li.classList.contains('scan')) return;
        li.classList.add('scan'); em.textContent = 'SCANNING';
        setTimeout(function () { li.classList.remove('scan'); em.textContent = 'NOMINAL'; bar.style.setProperty('--v', '100%'); }, 1100);
      };
      li.onclick = go; li.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
    var radar = document.querySelector('.radar');
    if (radar) radar.addEventListener('pointerdown', function (e) {
      var r = radar.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 200, y = (e.clientY - r.top) / r.height * 200;
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 3); c.setAttribute('class', 'ping');
      radar.appendChild(c); setTimeout(function () { c.remove(); }, 1700);
    });
    var lb = $('launch');
    if (lb) lb.onclick = function () {
      if (hold) return; hold = true; lb.disabled = true;
      var seq = ['T- 3', 'T- 2', 'T- 1', 'LIFTOFF'], k = 0;
      var t = setInterval(function () {
        clk.textContent = seq[k]; var r = lb.getBoundingClientRect(); ping(r.left + r.width / 2, r.top);
        if (k === 3) { vel = 70; kick(); var plan = $('plan'); if (plan) plan.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
        if (++k > 3) { clearInterval(t); setTimeout(function () { hold = false; lb.disabled = false; tick(); }, 1200); }
      }, 800);
    };

    /* ---- process: a rocket flies the timeline as you scroll ---- */
    var steps = document.querySelector('.steps');
    if (steps) {
      var cards = Array.prototype.slice.call(steps.querySelectorAll('.step'));
      cards.forEach(function (c, i) {
        var l = document.createElement('span'); l.className = 'stg'; l.textContent = 'STAGE ' + (i + 1); c.insertBefore(l, c.firstChild);
        var n = document.createElement('i'); n.className = 'nd'; c.appendChild(n);
      });
      var tl = document.createElement('div'); tl.className = 'tl'; tl.innerHTML = '<i></i>';
      var rk = document.createElement('div'); rk.className = 'rkt';
      rk.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2c3 3 4 7 4 11l2 3v3l-3-1h-6l-3 1v-3l2-3c0-4 1-8 4-11z" fill="#fff"/><circle cx="12" cy="10" r="2" fill="#04101c"/><path d="M10 19h4l-2 4z" fill="#4dffb0"/></svg>';
      steps.append(tl, rk);
      var wide = matchMedia('(min-width: 900px)'), st = false;
      var upd = function () {
        st = false; var r = steps.getBoundingClientRect();
        var p = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (innerHeight * 0.6)));
        tl.firstChild.style.transform = 'scaleX(' + p + ')'; rk.style.transform = 'translateX(' + (r.width * p) + 'px)';
        cards.forEach(function (c, i) { c.classList.toggle('lit', p >= (i + 0.35) / cards.length); });
      };
      if (wide.matches) { steps.classList.add('tline'); addEventListener('scroll', function () { if (!st) { st = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener('resize', upd); upd(); }
      else if ('IntersectionObserver' in window) {
        var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lit'); so.unobserve(e.target); } }); }, { threshold: 0.5 });
        cards.forEach(function (c) { so.observe(c); });
      }
    }

    /* ---- a few things for people who look around ---- */
    var fm = document.querySelector('.fm');
    if (fm && 'IntersectionObserver' in window) {
      var dk = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; dk.disconnect();
        var tag = document.createElement('div'); tag.className = 'dk'; tag.textContent = 'DOCKING... LINK ESTABLISHED'; fm.appendChild(tag);
        fm.classList.add('dock'); ping(innerWidth / 2, innerHeight / 2);
        setTimeout(function () { fm.classList.remove('dock'); tag.remove(); }, 2600);
      }, { threshold: 0.45 }); dk.observe(fm);
    }
    var logo = document.querySelector('.nav .logo'), taps = 0, tt;
    if (logo) logo.addEventListener('click', function () {
      taps++; clearTimeout(tt); tt = setTimeout(function () { taps = 0; }, 1200);
      if (taps < 3) return; taps = 0;
      var all = Object.keys(hues).map(function (k) { return hues[k]; }), n = 0, back = acc;
      sec.querySelector('b').textContent = 'WARP DRIVE'; document.body.classList.add('warp');
      var w = setInterval(function () {
        vel = 85; kick(); root.style.setProperty('--blue', all[n++ % all.length]);
        if (n > 12) { clearInterval(w); document.body.classList.remove('warp'); root.style.setProperty('--blue', back); sec.querySelector('b').textContent = names.top; }
      }, 140);
    });

    /* ---- live readouts ---- */
    var bars = document.querySelectorAll('.sys u i');
    setInterval(function () {
      if (document.hidden || reduce) return;
      bars.forEach(function (b) { b.style.setProperty('--v', 72 + Math.round(Math.random() * 26) + '%'); });
    }, 2200);
  } catch (e) { /* optional: never break the site */ }
})();