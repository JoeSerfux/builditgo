(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => (n >= 1e6 ? 'EGP ' + +(n / 1e6).toFixed(2) + 'M' : 'EGP ' + n.toLocaleString('en-US'));
  const H = [
    ['Garden apartment', 'New Cairo', 'Apartment', 3, 2, 165, 4200000, 205, 'New', 'Bright corner unit with a private garden, covered parking and 24/7 security.'],
    ['Nile-view flat', 'Zamalek', 'Apartment', 2, 2, 120, 6800000, 210, '', 'A calm flat above the river with high ceilings and a renovated kitchen.'],
    ['Family villa', 'Sheikh Zayed', 'Villa', 5, 4, 420, 12500000, 28, 'Popular', 'Large villa with a pool, a roof terrace and room for the whole family.'],
    ['Modern studio', 'Maadi', 'Studio', 1, 1, 55, 2100000, 160, '', 'A compact studio close to the metro. Ideal for a first home or rental.'],
    ['Penthouse with terrace', 'Heliopolis', 'Apartment', 4, 3, 240, 9400000, 340, 'Hot', 'Top-floor penthouse with a wide terrace, city views and two parking spots.'],
    ['Twin house', '6th of October', 'Villa', 4, 3, 300, 7600000, 120, '', 'Quiet gated community with gardens, a club and a school nearby.'],
    ['Starter flat', 'Nasr City', 'Apartment', 2, 1, 95, 2600000, 180, 'Good deal', 'Well kept two-bedroom flat in a busy, well connected neighborhood.'],
    ['Beach chalet', 'North Coast', 'Studio', 1, 1, 70, 3300000, 190, '', 'A short walk from the sea, fully finished and ready for summer.'],
  ].map((a, i) => ({ id: i, n: a[0], a: a[1], t: a[2], b: a[3], ba: a[4], m: a[5], p: a[6], h: a[7], tag: a[8], d: a[9] }));
  const fav = new Set();
  let onlyFav = false,
    cur = null;

  function art(t, h) {
    const c = 'hsl(' + h + ',45%,32%)', w = '#ffe9a8', dk = 'hsl(' + h + ',50%,20%)';
    const rect = (x, y, wd, ht, f) => '<rect x="' + x + '" y="' + y + '" width="' + wd + '" height="' + ht + '" fill="' + f + '"/>';
    let s = '<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">';
    if (t === 'Villa') s += '<path d="M40 60l60-34 60 34z" fill="' + dk + '"/>' + rect(48, 60, 104, 50, c) + rect(88, 78, 24, 32, w) + rect(58, 72, 20, 16, w) + rect(122, 72, 20, 16, w);
    else if (t === 'Studio') s += rect(60, 52, 80, 58, c) + rect(54, 46, 92, 8, dk) + rect(72, 66, 22, 18, w) + rect(106, 66, 22, 44, w);
    else {
      s += rect(64, 14, 72, 96, c);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) s += rect(72 + k * 22, 22 + r * 18, 12, 10, w);
    }
    return s + rect(0, 110, 200, 10, dk) + '</svg>';
  }
  const specs = (x) => x.b + ' bed · ' + x.ba + ' bath · ' + x.m + ' m²';

  function card(x, i) {
    const e = document.createElement('article');
    e.className = 'card home';
    e.style.animationDelay = i * 0.05 + 's';
    e.innerHTML =
      '<div class="pic" style="--h:' + x.h + '">' + (x.tag ? '<span class="badge">' + x.tag + '</span>' : '') + art(x.t, x.h) +
      '<button class="heart" type="button" aria-label="Save ' + x.n + '" aria-pressed="' + fav.has(x.id) + '">♥</button></div>' +
      '<div class="pb"><div class="pr">' + fmt(x.p) + '</div><h3>' + x.n + '</h3><p class="loc">' + x.a + ', Egypt</p>' +
      '<p class="specs">' + specs(x) + '</p><button class="btn" type="button">View details</button></div>';
    e.querySelector('.heart').onclick = () => {
      fav.has(x.id) ? fav.delete(x.id) : fav.add(x.id);
      if (!fav.size) onlyFav = false;
      draw();
    };
    e.querySelector('.btn').onclick = () => openHome(x);
    return e;
  }

  function draw() {
    const t = $('f-type').value, bd = +$('f-beds').value, mx = +$('f-price').value, any = mx >= 13e6;
    $('f-priceLbl').textContent = any ? 'Any price' : 'Up to ' + fmt(mx);
    const r = H.filter((x) => (t === 'all' || x.t === t) && x.b >= bd && (any || x.p <= mx) && (!onlyFav || fav.has(x.id)));
    const s = $('f-sort').value;
    if (s === 'lo') r.sort((p, q) => p.p - q.p);
    else if (s === 'hi') r.sort((p, q) => q.p - p.p);
    else if (s === 'big') r.sort((p, q) => q.m - p.m);
    $('count').textContent = r.length + (r.length === 1 ? ' home' : ' homes');
    const g = $('grid');
    g.replaceChildren();
    if (!r.length) g.innerHTML = '<p class="none">No homes match. Try a higher price or fewer bedrooms.</p>';
    r.forEach((x, i) => g.append(card(x, i)));
    $('favBtn').textContent = '♥ Saved (' + fav.size + ')';
    $('favBtn').setAttribute('aria-pressed', onlyFav);
  }
  ['f-type', 'f-beds', 'f-price', 'f-sort'].forEach((id) => ($(id).oninput = draw));
  $('favBtn').onclick = () => {
    if (!fav.size) return window.toast('Tap the heart on a home to save it');
    onlyFav = !onlyFav;
    draw();
  };
  $('go').onclick = () => $('homes').scrollIntoView();

  function calc() {
    const dp = +$('c-down').value, n = +$('c-years').value * 12, r = 0.16 / 12;
    $('c-downLbl').textContent = dp + '% down (' + fmt((cur.p * dp) / 100) + ')';
    const m = (cur.p * (1 - dp / 100) * r) / (1 - Math.pow(1 + r, -n));
    $('c-out').textContent = 'EGP ' + Math.round(m).toLocaleString('en-US') + ' / month';
  }
  $('c-down').oninput = $('c-years').oninput = calc;

  for (let i = 1; i <= 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay() === 5) continue; // closed Fridays
    const o = document.createElement('option');
    o.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    $('b-day').append(o);
  }

  function openHome(x) {
    cur = x;
    $('m-art').innerHTML = art(x.t, x.h);
    $('m-art').style.setProperty('--h', x.h);
    $('m-title').textContent = x.n;
    $('m-loc').textContent = x.a + ', Egypt · ' + specs(x);
    $('m-price').textContent = fmt(x.p);
    $('m-desc').textContent = x.d;
    $('book-form').hidden = false;
    $('ok-line').hidden = true;
    $('m-err').textContent = '';
    calc();
    $('dlg').showModal();
  }
  $('m-close').onclick = () => $('dlg').close();
  $('dlg').addEventListener('click', (e) => { if (e.target === $('dlg')) $('dlg').close(); });
  $('book-form').onsubmit = (e) => {
    e.preventDefault();
    const n = $('b-name').value.trim(), p = $('b-phone').value.trim();
    if (!n) return ($('m-err').textContent = 'Please add your name.');
    if (!/^[+0-9 ()\-]{6,25}$/.test(p)) return ($('m-err').textContent = 'Please add a valid phone number.');
    $('ok-line').textContent = n.split(' ')[0] + ', your viewing of ' + cur.n + ' is requested for ' + $('b-day').value + '. This is a demo, so nothing is really sent.';
    $('book-form').hidden = true;
    $('ok-line').hidden = false;
    window.toast('Viewing requested ✓');
  };
  draw();
})();
