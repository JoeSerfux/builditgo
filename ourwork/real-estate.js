(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  // name, area, type, beds, baths, m², price $, map x, map y, colour. Add img: 'images/x.jpg' to use a real photo.
  const homes = [
    ['Palm Court', 'New Cairo', 'Apartment', 3, 2, 165, 185000, 300, 170, '#c9785a'],
    ['Garden House', 'Sheikh Zayed', 'Villa', 4, 4, 320, 460000, 70, 150, '#6d8f71'],
    ['Nile Studio', 'Zamalek', 'Studio', 1, 1, 55, 82000, 180, 190, '#5c7f9e'],
    ['Cedar Flat', 'Maadi', 'Apartment', 2, 1, 120, 128000, 215, 300, '#a78a52'],
    ['Lake Villa', '6th of October', 'Villa', 5, 4, 410, 590000, 60, 280, '#8b6f9c'],
    ['Heliopolis Loft', 'Heliopolis', 'Apartment', 2, 2, 135, 150000, 270, 90, '#b4605f'],
  ].map(([n, a, t, b, ba, m, p, x, y, c], id) => ({ id, n, a, t, b, ba, m, p, x, y, c }));
  const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
  let saved = [], onlySaved = false, cur;
  try { saved = JSON.parse(localStorage.getItem('sky_saved')) || []; } catch (e) {}
  let pickd = [];
  const extra = [['Garden', 'Parking', 'Lift'], ['Pool', 'Garden', 'Garage', 'Maid room'], ['Furnished', 'Nile view', 'Lift'], ['Balcony', 'Near metro'], ['Pool', 'Lake view', 'Garage'], ['Balcony', 'Parking', 'Security']];
  homes.forEach((h) => (h.f = extra[h.id]));
  const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const tree = (x) => rect(x - 2, 112, 4, 20, '#6b4f3a') + `<circle cx="${x}" cy="106" r="14" fill="#3f7d5a"/>`;

  function art(h) {
    if (h.img) return `<img src="${h.img}" alt="${h.n}">`;
    const g = 'g' + h.id, lit = (n) => ((n * 2654435761) >>> 0) % 100 < 46;
    const glass = (x, y, w, t, n) => rect(x, y, w, t, lit(n + h.id * 7) ? '#ffd58a' : '#2b3c5e');
    let far = '';
    [[0, 70, 22], [20, 50, 18], [40, 78, 20], [140, 60, 24], [165, 82, 20], [182, 54, 18]].forEach(([x, t, w]) => (far += rect(x, 132 - t, w, t, '#0f1a33', 0).replace('/>', ' opacity=".55"/>')));
    let b = '';
    if (h.t === 'Villa') {
      b += rect(24, 92, 128, 40, `url(#${g}w)`) + rect(52, 64, 112, 30, '#e9ecef') + rect(46, 60, 124, 5, '#20262e') + rect(18, 88, 140, 5, '#20262e');
      for (let i = 0; i < 4; i++) b += glass(60 + i * 26, 70, 20, 18, i) + glass(32 + i * 28, 99, 22, 26, i + 9);
      b += rect(158, 120, 36, 12, '#4fc3e8') + rect(158, 120, 36, 2, '#a6e3f5');
    } else if (h.t === 'Studio') {
      b += rect(70, 34, 60, 98, `url(#${g}w)`) + rect(66, 30, 68, 5, '#20262e');
      for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) b += glass(76 + c * 18, 42 + r * 15, 13, 10, r * 3 + c);
      b += rect(30, 78, 36, 54, '#c9ced6') + rect(134, 92, 34, 40, '#d7dbe1');
    } else {
      b += rect(54, 24, 92, 108, `url(#${g}w)`) + rect(50, 20, 100, 5, '#20262e') + rect(146, 52, 32, 80, '#c9ced6');
      for (let r = 0; r < 7; r++) { b += rect(54, 38 + r * 14, 92, 2, '#8a929e'); for (let c = 0; c < 5; c++) b += glass(60 + c * 17, 28 + r * 14, 12, 9, r * 5 + c); }
      for (let r = 0; r < 5; r++) b += glass(152, 58 + r * 14, 20, 9, r + 40);
    }
    const tr = (x) => rect(x - 1.5, 118, 3, 14, '#2a1f18') + `<circle cx="${x}" cy="114" r="10" fill="#1e4d3b"/><circle cx="${x + 4}" cy="110" r="7" fill="#2a6a50"/>`;
    return `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101c36"/><stop offset=".55" stop-color="${h.c}"/><stop offset="1" stop-color="#ffc58f"/></linearGradient><linearGradient id="${g}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f3f5"/><stop offset="1" stop-color="#bfc5ce"/></linearGradient></defs>${rect(0, 0, 200, 150, `url(#${g}s)`)}<circle cx="168" cy="34" r="14" fill="#fff3d6" opacity=".9"/>${far}${b}${tr(14)}${tr(190)}${rect(0, 132, 200, 18, '#0d1a2b')}${rect(0, 132, 200, 2, '#ffffff22')}</svg>`;
  }
  function plan(h) {
    const rooms = [['Living room', 0, 0, 180, 120], ['Kitchen', 180, 0, 120, 70], ['Bathroom', 180, 70, 120, 50]];
    for (let i = 0; i < h.b; i++) rooms.push(['Bed ' + (i + 1), (i * 300) / h.b, 120, 300 / h.b, 80]);
    return '<svg viewBox="-2 -2 304 204">' + rooms.map(([n, x, y, w, t]) => `<rect x="${x}" y="${y}" width="${w}" height="${t}" fill="none" stroke="currentColor" stroke-width="2"/><text x="${x + w / 2}" y="${y + t / 2}" text-anchor="middle" font-size="11">${n}</text>`).join('') + '</svg><small>Illustrative layout, not to scale.</small>';
  }
  function bar() {
    $('bar').hidden = !pickd.length;
    $('barText').textContent = pickd.length + ' of 3 chosen';
    $('cmp').disabled = pickd.length < 2;
  }
  const hot = (id) => document.querySelectorAll('.pin').forEach((p) => p.classList.toggle('on', +p.dataset.id === id));

  function draw() {
    const max = +$('max').value;
    $('maxv').textContent = money(max);
    const list = homes.filter((h) => (!$('type').value || h.t === $('type').value) && h.b >= +$('beds').value && h.p <= max && `${h.n} ${h.a} ${h.t} ${h.f.join(' ')}`.toLowerCase().includes($('q').value.trim().toLowerCase()) && (!onlySaved || saved.includes(h.id)));
    if ($('sort').value) list.sort((a, b) => ($('sort').value === 'low' ? a.p - b.p : b.m - a.m));
    $('count').textContent = list.length ? `${list.length} ${list.length === 1 ? 'home' : 'homes'}` : 'No homes match. Raise the price or clear a filter.';
    $('savedBtn').textContent = `Saved (${saved.length})`;
    $('savedBtn').setAttribute('aria-pressed', onlySaved);
    $('list').textContent = '';
    list.forEach((h) => {
      const c = document.createElement('article');
      c.className = 'home';
      c.innerHTML = `${art(h)}<div><h2>${h.n}</h2><p>${h.t} in ${h.a}</p><p>${h.b} bed, ${h.ba} bath, ${h.m} m²</p><p>${h.f.join(', ')}</p><div class="acts"><button type="button">View home</button><button type="button" aria-pressed="${saved.includes(h.id)}">${saved.includes(h.id) ? 'Saved' : 'Save'}</button></div></div><div class="price">${money(h.p)}</div>`;
      const [view, save] = c.querySelectorAll('button');
      view.onclick = () => open(h);
      save.onclick = () => {
        saved = saved.includes(h.id) ? saved.filter((i) => i !== h.id) : saved.concat(h.id);
        try { localStorage.setItem('sky_saved', JSON.stringify(saved)); } catch (e) {}
        draw();
      };
      c.onmouseenter = () => hot(h.id);
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Compare'; b.setAttribute('aria-pressed', pickd.includes(h.id));
      b.onclick = () => {
        if (pickd.includes(h.id)) pickd = pickd.filter((i) => i !== h.id);
        else if (pickd.length < 3) pickd.push(h.id);
        draw(); bar();
      };
      c.querySelector('.acts').append(b);
      $('list').append(c);
    });
    $('map').innerHTML = '<path d="M190 0C150 90 215 150 185 230S170 340 200 400" fill="none" stroke="#b9d3e3" stroke-width="26" stroke-linecap="round"/><path d="M0 120H400M0 250H400M110 0V400M290 0V400" stroke="#0a142412" stroke-width="1"/>' +
      list.map((h) => `<g class="pin" data-id="${h.id}" tabindex="0"><circle cx="${h.x}" cy="${h.y}" r="10"/><text x="${h.x}" y="${h.y + 28}" text-anchor="middle">${h.a}</text></g>`).join('');
    document.querySelectorAll('.pin').forEach((p) => {
      p.onclick = () => open(homes[p.dataset.id]);
      p.onkeydown = (e) => { if (e.key === 'Enter') open(homes[p.dataset.id]); };
    });
  }
  function calc() {
    const d = +$('down').value, n = $('yr').value * 12, r = 0.01, loan = cur.p * (1 - d / 100);
    $('downv').textContent = `${d}% (${money((cur.p * d) / 100)})`;
    $('yrv').textContent = $('yr').value;
    $('pay').textContent = money((loan * r) / (1 - (1 + r) ** -n)) + ' a month';
  }
  function open(h) {
    cur = h; $('art').innerHTML = art(h); $('plan').innerHTML = plan(h); $('dn').textContent = `${h.n}, ${money(h.p)}`;
    $('dd').textContent = `${h.t} in ${h.a}. ${h.b} bed, ${h.ba} bath, ${h.m} m².`;
    $('ok').textContent = ''; $('f').reset(); calc(); $('d').showModal();
  }
  $('when').min = new Date().toISOString().slice(0, 10);
  $('x').onclick = () => $('d').close();
  $('down').oninput = $('yr').oninput = calc;
  ['q', 'type', 'beds', 'max', 'sort'].forEach((i) => ($(i).oninput = draw));
  $('savedBtn').onclick = () => { onlySaved = !onlySaved; draw(); };
  $('f').onsubmit = (e) => { e.preventDefault(); $('ok').textContent = `Demo only: viewing for ${$('when').value} noted, nothing was sent.`; };
  $('clear').onclick = () => { pickd = []; draw(); bar(); };
  $('cx').onclick = () => $('cd').close();
  $('cmp').onclick = () => {
    const l = pickd.map((i) => homes[i]);
    const rows = [['Home', (h) => h.n], ['Price', (h) => money(h.p)], ['Area', (h) => h.a], ['Size', (h) => h.m + ' m²'], ['Price per m²', (h) => money(h.p / h.m)], ['Bedrooms', (h) => h.b], ['Bathrooms', (h) => h.ba], ['Extras', (h) => h.f.join(', ')]];
    $('table').innerHTML = '<table>' + rows.map(([n, f]) => `<tr><th>${n}</th>${l.map((h) => `<td>${f(h)}</td>`).join('')}</tr>`).join('') + '</table>';
    $('cd').showModal();
  };
  homes.forEach((h) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `${art(h)}<b>${h.a}</b><span>${money(h.p / h.m)} per m²</span>`;
    b.onclick = () => { $('q').value = h.a; draw(); $('count').scrollIntoView({ behavior: 'smooth' }); };
    $('areas').append(b);
    $('ea').add(new Option(h.a, h.id));
  });
  const estimate = () => { const h = homes[$('ea').value], v = (h.p / h.m) * $('em').value; $('est').textContent = money(v * 0.9) + ' to ' + money(v * 1.1); };
  $('ea').oninput = $('em').oninput = estimate;
  $('sky').innerHTML = (() => { let o = '<svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice">', n = 0; const r = () => (((++n) * 2654435761) >>> 0) / 4294967296; [[.35, '#1b2c50', 150, 60], [.6, '#122040', 110, 56], [1, '#0a1424', 80, 46]].forEach(([op, c, mh, w], L) => { let x = -10; while (x < 1210) { const bw = w * (.7 + r() * .9), bh = mh * (.45 + r() * .9) + L * 10; o += `<rect x="${x}" y="${260 - bh}" width="${bw}" height="${bh}" fill="${c}"/>`; if (L > 0) for (let wy = 260 - bh + 10; wy < 250; wy += 14) for (let wx = x + 6; wx < x + bw - 8; wx += 11) if (r() < .28) o += `<rect x="${wx}" y="${wy}" width="4" height="6" fill="#ffd58a" opacity="${(.5 + r() * .5).toFixed(2)}"/>`; x += bw + 2 + r() * 6; } }); return o + '</svg>'; })();
  estimate();
  draw();
})();
