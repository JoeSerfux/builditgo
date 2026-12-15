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
    const win = (x, y) => rect(x, y, 18, 20, '#ffd98a') + rect(x + 8, y, 2, 20, h.c);
    let body;
    if (h.t === 'Villa') body = rect(40, 78, 120, 54, h.c) + rect(70, 50, 70, 30, h.c) + rect(34, 74, 132, 6, '#f2eee6') + rect(64, 46, 82, 6, '#f2eee6') + win(52, 92) + win(130, 92) + win(82, 56) + win(110, 56) + rect(90, 102, 20, 30, '#2b2f3a');
    else {
      body = rect(58, 24, 84, 108, h.c) + rect(142, 56, 30, 76, h.c) + rect(54, 20, 92, 6, '#f2eee6') + rect(90, 110, 20, 22, '#2b2f3a');
      [34, 60, 86].forEach((y) => (body += win(68, y) + win(91, y) + win(114, y) + rect(64, y + 22, 72, 3, '#f2eee6')));
    }
    return `<svg viewBox="0 0 200 150" aria-hidden="true">${rect(0, 0, 200, 150, '#1d2b4f')}${rect(0, 70, 200, 62, '#40507a')}<circle cx="170" cy="28" r="11" fill="#f6e7b0"/>${body}${tree(24)}${tree(182)}${rect(0, 132, 200, 18, '#22382f')}</svg>`;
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
    $('map').innerHTML = '<path d="M190 0C150 90 215 150 185 230S170 340 200 400" fill="none" stroke="#a9cfdc" stroke-width="20"/>' +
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
  $('sky').innerHTML = '<svg viewBox="0 0 600 90" preserveAspectRatio="none">' + [40, 65, 30, 80, 50, 72, 38, 60, 85, 45, 68, 35].map((t, i) => rect(i * 50 + 4, 90 - t, 42, t, '#31436f') + rect(i * 50 + 14, 100 - t, 6, 8, '#ffd98a') + rect(i * 50 + 30, 112 - t, 6, 8, '#ffd98a')).join('') + '</svg>';
  estimate();
  draw();
})();
