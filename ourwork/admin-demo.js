(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const hues = { Decor: 260, Kitchen: 20, Lighting: 40, Gifts: 330 };
  const el = (t, x, p) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (p) p.append(e); return e; };
  const toast = (m) => window.toast && window.toast(m);
  const items = [
    { n: 'Arch vase', p: 34, c: 'Decor', keys: ['AV-7K2M', 'AV-9QX4', 'AV-3LPD'] },
    { n: 'Dome table lamp', p: 58, c: 'Lighting', keys: ['DL-5TRA', 'DL-8WNC'] },
    { n: 'Morning mug', p: 18, c: 'Kitchen', keys: [] },
  ].map((i, n) => ({ ...i, s: i.keys.length, id: n + 1, img: '', hidden: false }));
  // saved in this browser, so photos and edits stay after a refresh
  try { const old = JSON.parse(localStorage.getItem('bi_demo_items')); if (Array.isArray(old)) items.splice(0, items.length, ...old); } catch (e) {}
  let editing = null, photo = '';
  const save = () => { try { localStorage.setItem('bi_demo_items', JSON.stringify(items)); } catch (e) { toast('Too many photos to save'); } };
  const orders = [{ u: 'Mona', id: 1, st: 'Waiting' }, { u: 'Karim', id: 2, st: 'Waiting' }];
  const reviews = [{ u: 'Salma', t: 'Fast delivery, lovely quality.', stars: 5, ok: false }, { u: 'Omar', t: 'Took a while to arrive.', stars: 3, ok: false }];
  const users = ['Mona', 'Karim', 'Salma', 'Omar'].map((n) => ({ n, banned: false }));
  let tab = 'Products';
  const find = (id) => items.find((i) => i.id === id);

  function row(text, ...actions) {
    if (!text.toLowerCase().includes($('q').value.toLowerCase())) return;
    const r = el('div', null, $('list')); r.className = 'li'; el('span', text, r);
    const box = el('div', null, r);
    actions.forEach(([label, fn]) => { const b = el('button', label, box); b.type = 'button'; b.onclick = () => { fn(); draw(); }; });
  }

  function edit(it) {
    editing = it; photo = it.img; $('ph').value = '';
    $('n').value = it.n; $('p').value = it.p; $('s').value = it.s; $('c').value = it.c;
    $('go').textContent = 'Save changes'; $('cancel').hidden = false; preview();
  }
  function reset() { editing = null; photo = ''; $('f').reset(); $('go').textContent = 'Add product'; $('cancel').hidden = true; preview(); }
  function preview() { $('prev').hidden = !photo; if (photo) $('prev').src = photo; $('nophoto').hidden = !photo; }
  // shrink the picture before saving it
  $('ph').onchange = () => {
    const file = $('ph').files[0]; if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      photo = c.toDataURL('image/jpeg', 0.8); URL.revokeObjectURL(url); preview();
    };
    img.onerror = () => toast('That file is not a picture');
    img.src = url;
  };
  $('nophoto').onclick = () => { photo = ''; $('ph').value = ''; preview(); };
  $('cancel').onclick = reset;

  function keyForm() {
    const x = $('extra'), s = el('select', null, x), t = el('textarea', null, x), b = el('button', 'Add keys to stock', x);
    s.setAttribute('aria-label', 'Product'); t.placeholder = 'Paste keys, one per line'; b.type = 'button'; b.className = 'btn';
    items.forEach((i, n) => (el('option', i.n, s).value = n));
    b.onclick = () => {
      const it = items[s.value];
      const add = [...new Set(t.value.split('\n').map((k) => k.trim()).filter(Boolean))].filter((k) => !it.keys.includes(k));
      if (!it || !add.length) return toast('Paste at least one new key');
      it.keys.push(...add); it.s += add.length; t.value = ''; draw(); toast(add.length + ' keys added');
    };
  }

  const views = {
    Products: () => items.forEach((it, n) => row(`${it.n} · $${it.p} · ${it.s} in stock`,
      ['Edit', () => edit(it)], [it.hidden ? 'Show' : 'Hide', () => { it.hidden = !it.hidden; }],
      ['Copy', () => items.push({ ...it, id: Date.now(), n: it.n + ' copy', keys: [], s: 0 })],
      ['Delete', () => { items.splice(n, 1); if (editing === it) reset(); }])),
    Keys: () => items.forEach((it) => it.keys.forEach((k) => row(`${k} · ${it.n}`, ['Remove', () => { it.keys.splice(it.keys.indexOf(k), 1); it.s = Math.max(0, it.s - 1); }]))),
    Orders: () => orders.forEach((o) => row(`${o.u} · ${(find(o.id) || { n: 'Deleted product' }).n} · ${o.st}`, ...(o.st !== 'Waiting' ? [] : [['Deliver', () => {
      const it = find(o.id);
      if (!it || it.s < 1) return toast('Out of stock');
      const key = it.keys.shift(); it.s--; o.st = key ? 'Sent ' + key : 'Sent';
    }]]))),
    Reviews: () => reviews.forEach((r, n) => row(`${'★'.repeat(r.stars)} ${r.u}: ${r.t}${r.ok ? ' (live)' : ''}`,
      [r.ok ? 'Hide' : 'Approve', () => { r.ok = !r.ok; }], ['Delete', () => reviews.splice(n, 1)])),
    Users: () => users.forEach((u) => row(`${u.n}${u.banned ? ' · banned' : ''}`, [u.banned ? 'Unban' : 'Ban', () => { u.banned = !u.banned; }])),
  };

  function draw() {
    $('cnt').textContent = items.length + ' products, no limit';
    $('stats').textContent = [`Stock: ${items.reduce((a, i) => a + i.s, 0)}`, `Low stock: ${items.filter((i) => i.s < 3).length}`,
      `Orders waiting: ${orders.filter((o) => o.st === 'Waiting').length}`, `Reviews waiting: ${reviews.filter((r) => !r.ok).length}`].join('   ·   ');
    Array.from($('tabs').children).forEach((b) => b.setAttribute('aria-pressed', b.textContent === tab));
    $('f').style.display = tab === 'Products' ? '' : 'none';
    $('list').textContent = ''; views[tab](); save();
    $('shop').textContent = '';
    items.filter((i) => !i.hidden).reverse().forEach((it) => {
      const c = el('div', null, $('shop')); c.className = 'sp';
      if (it.img) { const pic = el('img', null, c); pic.src = it.img; pic.alt = it.n; }
      else el('i', it.n.charAt(0).toUpperCase(), c).style.background = `hsl(${hues[it.c]} 60% 55%)`;
      const d = el('div', null, c); el('b', it.n, d); el('small', it.s ? it.s + ' in stock' : 'Sold out', d); el('em', '$' + it.p, d);
    });
  }

  Object.keys(views).forEach((name) => {
    const b = el('button', name, $('tabs')); b.type = 'button';
    b.onclick = () => { tab = name; $('q').value = ''; $('extra').textContent = ''; if (name === 'Keys') keyForm(); draw(); };
  });
  $('q').oninput = draw;
  $('f').onsubmit = (e) => {
    e.preventDefault();
    const n = $('n').value.trim(), p = parseInt($('p').value, 10), s = parseInt($('s').value, 10);
    $('err').textContent = !n ? 'Give the product a name.' : !(p > 0) ? 'Enter a price above 0.' : !(s >= 0) ? 'Enter how many you have in stock.' : '';
    if ($('err').textContent) return;
    const data = { n, p, s, c: $('c').value, img: photo };
    if (editing) Object.assign(editing, data); else items.push({ ...data, id: Date.now(), keys: [], hidden: false });
    toast(editing ? 'Saved' : 'Product added to your store'); reset(); draw();
  };
  draw();
})();
