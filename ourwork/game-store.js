(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const plans = ['1 day', '7 days', '30 days', 'Lifetime'];
  // To use a real image for a cheat, add img: 'images/your-file.jpg' to its entry. Without it, the drawn artwork is used.
  const items = [
    { id: 1, g: 'Fortnite', n: 'Clarity', h: 200, d: 'Enemy outlines and a clean radar.', f: ['Enemy outlines', 'Radar', 'Distance markers', 'Menu hotkey'], s: 'ok', up: '12 min ago', ut: '99.9%', p: [4, 15, 35, 90] },
    { id: 2, g: 'Fortnite', n: 'Steady', h: 280, d: 'Smoother aim with adjustable strength.', f: ['Adjustable smoothing', 'Field-of-view circle', 'Target priority', 'Per-weapon profiles'], s: 'ok', up: '12 min ago', ut: '99.7%', p: [5, 18, 42, 110] },
    { id: 3, g: 'Valorant', n: 'Precision', h: 350, d: 'Aim assist and enemy markers.', f: ['Aim assist', 'Enemy markers', 'Recoil control', 'Config saves'], s: 'ok', up: '3 hours ago', ut: '99.5%', p: [6, 22, 50, 130] },
    { id: 4, g: 'Black Ops 7', n: 'Pathfinder', h: 25, d: 'Radar, loot markers and timers.', f: ['Radar', 'Loot markers', 'Streak timers', 'Distance markers'], s: 'up', up: 'Patch today', ut: '98.9%', p: [5, 17, 40, 100] },
    { id: 5, g: 'Spoofer', n: 'Hardware ID spoofer', h: 160, d: 'Gives supported games a fresh hardware profile.', f: ['One-click run', 'Clean after restart', 'Supported-games list', 'Free updates'], s: 'ok', up: '1 hour ago', ut: '99.8%', p: [7, 25, 55, 140] },
  ];
  const games = ['All'].concat(items.map((i) => i.g).filter((g, i, a) => a.indexOf(g) === i));
  const pick = {}, cart = [];
  let game = 'All', q = '', sort = '', cur = null;
  const money = (n) => '$' + n;
  const stat = (s) => '<span class="st' + (s === 'up' ? ' up' : '') + '"><i></i>' + (s === 'up' ? 'Updating' : 'Undetected') + '</span>';
  const kk = (i) => (pick[i.id] == null ? 1 : pick[i.id]);

  // drawn product artwork (or a real image when item.img is set)
  function art(i, pre) {
    if (i.img) return '<img src="' + i.img + '" alt="' + i.g + ' ' + i.n + '" loading="lazy">';
    const c = 'hsl(' + i.h + ' 85% 55%)', rows = i.f.slice(0, 3).map((t, n) =>
      '<text x="214" y="' + (62 + n * 26) + '" font-size="11" fill="#d8d8e0">' + t + '</text><rect x="284" y="' + (52 + n * 26) + '" width="26" height="14" rx="7" fill="' + (n < 2 ? c : '#3a3a46') + '"/><circle cx="' + (n < 2 ? 303 : 291) + '" cy="' + (59 + n * 26) + '" r="5" fill="#fff"/>').join('');
    return '<svg viewBox="0 0 320 180" role="img" aria-label="' + i.g + ' ' + i.n + '"><defs><linearGradient id="' + pre + i.id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + i.h + ' 60% 17%)"/><stop offset="1" stop-color="hsl(' + i.h + ' 50% 6%)"/></linearGradient></defs><rect width="320" height="180" fill="url(#' + pre + i.id + ')"/><circle cx="60" cy="150" r="90" fill="' + c + '" opacity=".16"/><text x="16" y="52" font-size="26" font-weight="800" fill="#fff" opacity=".95">' + i.g + '</text><text x="16" y="74" font-size="14" fill="' + c + '">' + i.n + '</text><rect x="204" y="30" width="108" height="94" rx="10" fill="#0b0b10" stroke="#ffffff22"/>' + rows + '<rect x="16" y="146" width="62" height="20" rx="10" fill="' + c + '"/><text x="47" y="160" font-size="11" font-weight="700" fill="#0a0a0d" text-anchor="middle">' + (i.s === 'up' ? 'UPDATING' : 'ONLINE') + '</text></svg>';
  }

  // hero menu preview
  document.querySelectorAll('[data-fx]').forEach((c) => {
    const el = $('fx-' + c.dataset.fx), sync = () => el.classList.toggle('off', !c.checked);
    c.onchange = sync; sync();
  });

  $('board').innerHTML = items.map((i) => '<div class="row"><b>' + i.g + ' · ' + i.n + '</b>' + stat(i.s) + '<span>Updated ' + i.up + '</span><span>' + i.ut + ' uptime</span></div>').join('');
  games.forEach((g) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pill'; b.textContent = g; b.setAttribute('aria-pressed', g === 'All');
    b.onclick = () => { game = g; Array.from($('cats').children).forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); };
    $('cats').appendChild(b);
  });
  $('find').oninput = (e) => { q = e.target.value.toLowerCase(); draw(); };
  $('sort').onchange = (e) => { sort = e.target.value; draw(); };

  function draw() {
    const g = $('grid');
    g.innerHTML = '';
    const list = items.filter((i) => (game === 'All' || i.g === game) && (i.g + ' ' + i.n + ' ' + i.d).toLowerCase().includes(q));
    if (sort) list.sort((a, b) => (sort === 'low' ? 1 : -1) * (a.p[kk(a)] - b.p[kk(b)]));
    if (!list.length) g.innerHTML = '<p class="none">No cheats match your search.</p>';
    list.forEach((i) => {
      const k = kk(i), c = document.createElement('div');
      c.className = 'card prod';
      c.innerHTML = '<button class="pic" type="button" aria-label="Details: ' + i.g + ' ' + i.n + '">' + art(i, 'a') + '</button><div class="pb"><small>' + i.g + '</small><h3>' + i.n + '</h3>' + stat(i.s) + '<p>' + i.d + '</p><div class="plans" role="group" aria-label="Plan"></div><div class="foot"><span class="price">' + money(i.p[k]) + '</span><button class="btn add" type="button"' + (i.s === 'up' ? ' disabled' : '') + '>' + (i.s === 'up' ? 'Back soon' : 'Add to cart') + '</button></div></div>';
      plans.forEach((name, n) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', n === k);
        b.onclick = () => { pick[i.id] = n; draw(); };
        c.querySelector('.plans').appendChild(b);
      });
      c.querySelector('.add').onclick = () => add(i, k);
      c.querySelector('.pic').onclick = () => peek(i);
      g.appendChild(c);
    });
  }

  function peek(i) {
    $('pv-art').innerHTML = art(i, 'b'); $('pv-n').textContent = i.g + ' · ' + i.n; $('pv-d').textContent = i.d;
    $('pv-f').innerHTML = i.f.map((t) => '<li>' + t + '</li>').join('');
    $('pv-add').disabled = i.s === 'up'; $('pv-add').onclick = () => { add(i, kk(i)); $('pv').close(); };
    $('pv').showModal();
  }
  $('pv-x').onclick = () => $('pv').close();

  const total = () => cart.reduce((t, c) => t + c.i.p[c.k], 0);
  function add(i, k) {
    if (cart.some((c) => c.i === i && c.k === k)) { window.toast && window.toast('Already in your cart'); return; }
    cart.push({ i, k }); render(); window.toast && window.toast(i.n + ' added'); openCart(true);
  }
  function render() {
    $('count').textContent = cart.length; $('tot').textContent = money(total()); $('checkout').disabled = !cart.length;
    $('items').innerHTML = cart.length ? '' : '<p class="none" style="padding-top:18px">Your cart is empty. Add a cheat to get started.</p>';
    cart.forEach((c, n) => {
      const r = document.createElement('div');
      r.className = 'it';
      r.innerHTML = '<div><b>' + c.i.g + ' · ' + c.i.n + '</b><small>' + plans[c.k] + '</small><button type="button">Remove</button></div><b>' + money(c.i.p[c.k]) + '</b>';
      r.querySelector('button').onclick = () => { cart.splice(n, 1); render(); };
      $('items').appendChild(r);
    });
  }
  function openCart(on) { $('drawer').classList.toggle('on', on); $('shade').classList.toggle('on', on); }
  $('open-cart').onclick = () => openCart(true); $('close-cart').onclick = $('shade').onclick = () => openCart(false);

  $('checkout').onclick = () => {
    openCart(false); $('co-sum').textContent = cart.length + ' item' + (cart.length > 1 ? 's' : '') + ' · ' + money(total());
    $('co-err').textContent = ''; $('co-box').hidden = false; $('co-done').hidden = true; $('co').showModal();
  };
  $('co-x').onclick = $('co-ok').onclick = () => $('co').close();
  $('co-form').onsubmit = (e) => {
    e.preventDefault();
    const m = $('co-mail').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(m)) { $('co-err').textContent = 'Enter a valid email so we can send your keys.'; return; }
    const seg = () => Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
    $('co-keys').innerHTML = cart.map((c) => '<div class="kr"><small>' + c.i.g + ' · ' + c.i.n + ' · ' + plans[c.k] + '</small>NP-' + seg() + '-' + seg() + '-' + seg() + '</div>').join('');
    $('co-line').textContent = 'Paid. A copy was sent to ' + m + '.';
    cart.length = 0; render(); $('co-box').hidden = true; $('co-done').hidden = false;
  };
  $('co-copy').onclick = () => {
    try { navigator.clipboard.writeText(Array.from(document.querySelectorAll('.kr')).map((k) => k.lastChild.textContent).join('\n')); } catch (e) {}
    window.toast && window.toast('Keys copied');
  };
  draw(); render();
})();
