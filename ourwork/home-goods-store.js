(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const money = (n) => '$' + n.toFixed(2).replace(/\.00$/, '');
  const FREE = 60,
    SHIP = 6;

  // simple drawings for each product (no photos needed)
  const art = {
    vase: '<path d="M38 14h24l-3 12c14 8 16 40 2 58H39C25 66 27 34 41 26z" fill="#fff" opacity=".96"/><path d="M38 14h24" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/><path d="M37 52c8 6 18 6 26 0" stroke="#c4502c" stroke-width="4" fill="none" stroke-linecap="round"/>',
    lamp: '<path d="M30 16h40l12 30H18z" fill="#c4502c"/><rect x="47" y="46" width="6" height="30" fill="#3a2418"/><ellipse cx="50" cy="82" rx="18" ry="5" fill="#3a2418"/><circle cx="50" cy="54" r="4" fill="#ffd9b0"/>',
    plant:
      '<path d="M50 52c-14-6-18-22-14-34 14 4 20 18 14 34zM50 52c14-6 18-22 14-34-14 4-20 18-14 34z" fill="#3ac98a"/><path d="M50 52V40" stroke="#1f9d68" stroke-width="3" stroke-linecap="round"/><path d="M28 54h44l-6 32H34z" fill="#fff" opacity=".96"/><path d="M28 54h44" stroke="#c4502c" stroke-width="5" stroke-linecap="round"/>',
    mug: '<path d="M24 28h44v34c0 12-8 20-22 20S24 74 24 62z" fill="#fff" opacity=".96"/><path d="M68 36h8a10 10 0 0 1 0 22h-8" stroke="#fff" stroke-width="6" fill="none" opacity=".96"/><path d="M24 40h44" stroke="#c4502c" stroke-width="5"/><path d="M36 14c-4 4 4 6 0 10M48 14c-4 4 4 6 0 10M60 14c-4 4 4 6 0 10" stroke="#3a2418" stroke-width="3" fill="none" stroke-linecap="round"/>',
    cushion:
      '<path d="M16 28c12-6 56-6 68 0 4 14 4 30 0 44-12 6-56 6-68 0-4-14-4-30 0-44z" fill="#c4502c"/><path d="M26 36l48 28M74 36L26 64" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#fff"/>',
    candle:
      '<rect x="30" y="42" width="40" height="42" rx="8" fill="#fff" opacity=".96"/><rect x="30" y="52" width="40" height="8" fill="#ffd9b0"/><path d="M50 42V32" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/><path d="M50 12c8 8 8 14 0 18-8-4-8-10 0-18z" fill="#ffb347"/>',
    clock:
      '<circle cx="50" cy="50" r="34" fill="#fff" opacity=".96"/><circle cx="50" cy="50" r="34" fill="none" stroke="#c4502c" stroke-width="6"/><path d="M50 28v22l14 8" stroke="#3a2418" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="50" r="3" fill="#3a2418"/>',
    bowl: '<path d="M14 42h72c0 24-14 40-36 40S14 66 14 42z" fill="#fff" opacity=".96"/><path d="M14 42h72" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/><path d="M30 58c10 6 30 6 40 0" stroke="#c4502c" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="38" y="82" width="24" height="5" rx="2.500" fill="#3a2418"/>',
  };
  document.querySelectorAll('[data-art]').forEach((s) => {
    s.innerHTML = art[s.dataset.art];
  });
  const tint = ['#f9e0cf', '#fbe9c6', '#e3efd9', '#f4dcd4', '#efe2cf', '#f6e7b8'];

  const products = [
    {
      id: 1,
      n: 'Arch vase',
      d: 'Hand-glazed ceramic',
      c: 'Decor',
      p: 34,
      was: 42,
      st: 8,
      art: 'vase',
      b: 'Sale',
    },
    { id: 2, n: 'Dome table lamp', d: 'Warm light, touch dimmer', c: 'Lighting', p: 58, st: 5, art: 'lamp' },
    {
      id: 3,
      n: 'Trailing plant pot',
      d: 'Matte stoneware, drainage',
      c: 'Plants',
      p: 22,
      st: 14,
      art: 'plant',
      b: 'New',
    },
    { id: 4, n: 'Morning mug', d: 'Set of two, 350 ml', c: 'Kitchen', p: 18, st: 20, art: 'mug' },
    { id: 5, n: 'Linen cushion', d: 'Soft cotton-linen blend', c: 'Decor', p: 27, st: 3, art: 'cushion' },
    { id: 6, n: 'Soy candle', d: 'Burns for 40 hours', c: 'Decor', p: 16, st: 25, art: 'candle', b: 'New' },
    {
      id: 7,
      n: 'Round wall clock',
      d: 'Silent, 30 cm',
      c: 'Decor',
      p: 39,
      was: 48,
      st: 6,
      art: 'clock',
      b: 'Sale',
    },
    { id: 8, n: 'Serving bowl', d: 'Oven and dishwasher safe', c: 'Kitchen', p: 29, st: 11, art: 'bowl' },
  ];
  const cats = ['All', 'Decor', 'Lighting', 'Kitchen', 'Plants', 'Saved'];
  const cart = {}; // id -> qty
  let cat = 'All';
  let find = '',
    sort = '';
  const saved = new Set();
  const left = (p) => p.st - (cart[p.id] || 0);

  cats.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill';
    b.textContent = c;
    b.setAttribute('aria-pressed', c === 'All');
    b.onclick = () => {
      cat = c;
      Array.from($('cats').children).forEach((x) => x.setAttribute('aria-pressed', x === b));
      drawGrid();
    };
    $('cats').appendChild(b);
  });

  function drawGrid() {
    const g = $('grid');
    g.innerHTML = '';
    const list = products.filter(
      (p) =>
        (cat === 'All' || (cat === 'Saved' ? saved.has(p.id) : p.c === cat)) &&
        (p.n + ' ' + p.d + ' ' + p.c).toLowerCase().includes(find),
    );
    if (sort === 'low') list.sort((a, b) => a.p - b.p);
    else if (sort === 'high') list.sort((a, b) => b.p - a.p);
    if (!list.length)
      g.innerHTML =
        '<p class="none">' +
        (cat === 'Saved' && !find ? 'Nothing saved yet. Tap a heart to keep a piece here.' : 'No products match.') +
        '</p>';
    list.forEach((p, i) => {
        const l = left(p),
          card = document.createElement('div');
        card.className = 'card prod';
        card.style.animationDelay = i * 0.05 + 's';
        const badge =
          l <= 0
            ? '<span class="badge low">Sold out</span>'
            : l <= 3
              ? '<span class="badge low">Only ' + l + ' left</span>'
              : p.b
                ? '<span class="badge">' + p.b + '</span>'
                : '';
        card.innerHTML =
          '<div class="pic" style="background:' +
          tint[p.id % tint.length] +
          '">' +
          badge +
          '<svg viewBox="0 0 100 100">' +
          art[p.art] +
          '</svg></div>' +
          '<div class="pbody"><h3>' +
          p.n +
          '</h3><p>' +
          p.d +
          '</p><div class="stock">' +
          (l > 0 ? l + ' in stock' : 'Back soon') +
          '</div>' +
          '<div class="pfoot"><span class="price">' +
          money(p.p) +
          (p.was ? '<s>' + money(p.was) + '</s>' : '') +
          '</span><button class="btn add" type="button"' +
          (l <= 0 ? ' disabled' : '') +
          '>' +
          (l <= 0 ? 'Sold out' : 'Add to cart') +
          '</button></div></div>';
        card.querySelector('.add').onclick = () => add(p);
        const pic = card.querySelector('.pic');
        pic.tabIndex = 0;
        pic.setAttribute('role', 'button');
        pic.setAttribute('aria-label', 'Quick view: ' + p.n);
        pic.onclick = () => peek(p);
        pic.onkeydown = (e) => e.target === pic && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), peek(p));
        const fav = document.createElement('button');
        fav.type = 'button';
        fav.className = 'fav';
        fav.textContent = '♥';
        fav.setAttribute('aria-label', 'Save ' + p.n);
        fav.setAttribute('aria-pressed', saved.has(p.id));
        fav.onclick = (e) => {
          e.stopPropagation();
          saved.has(p.id) ? saved.delete(p.id) : saved.add(p.id);
          drawGrid();
        };
        pic.appendChild(fav);
        g.appendChild(card);
      });
  }

  let peeked = null;
  function peek(p) {
    peeked = p;
    $('pv-art').style.background = tint[p.id % tint.length];
    $('pv-art').innerHTML = '<svg viewBox="0 0 100 100">' + art[p.art] + '</svg>';
    $('pv-name').textContent = p.n;
    $('pv-desc').textContent = p.d + ' · ' + money(p.p) + ' · ' + (left(p) > 0 ? left(p) + ' in stock' : 'Back soon');
    $('pv-add').disabled = left(p) <= 0;
    $('pv').showModal();
  }
  $('pv-add').onclick = () => {
    add(peeked);
    $('pv').close();
  };
  $('pv-x').onclick = () => $('pv').close();
  $('find').oninput = () => {
    find = $('find').value.trim().toLowerCase();
    drawGrid();
  };
  $('sort').onchange = () => {
    sort = $('sort').value;
    drawGrid();
  };

  function add(p) {
    if (left(p) <= 0) return;
    cart[p.id] = (cart[p.id] || 0) + 1;
    const b = $('open-cart');
    b.classList.remove('bump');
    void b.offsetWidth;
    b.classList.add('bump');
    window.toast(p.n + ' added to your cart');
    drawGrid();
    drawCart();
  }

  function drawCart() {
    const ids = Object.keys(cart).filter((k) => cart[k] > 0);
    const n = ids.reduce((t, k) => t + cart[k], 0);
    $('count').textContent = n;
    const sub = ids.reduce((t, k) => t + cart[k] * products.find((p) => p.id == k).p, 0);
    const shp = !n ? 0 : sub >= FREE ? 0 : SHIP;
    $('sub').textContent = money(sub);
    $('shp').textContent = !n ? '$0' : shp ? money(shp) : 'Free';
    $('tot').textContent = money(sub + shp);
    $('ship').innerHTML =
      sub >= FREE
        ? '🎉 You have <b style="font-weight:500">free shipping</b>!<div class="meter"><i style="width:100%"></i></div>'
        : 'Add <b style="font-weight:500">' +
          money(FREE - sub) +
          '</b> more for free shipping<div class="meter"><i style="width:' +
          Math.min(100, (sub / FREE) * 100) +
          '%"></i></div>';
    $('checkout').disabled = !n;
    const box = $('items');
    box.innerHTML = '';
    if (!n) {
      box.innerHTML = '<div class="empty">Your cart is empty.<br>Add something you like.</div>';
      return;
    }
    ids.forEach((k) => {
      const p = products.find((x) => x.id == k),
        q = cart[k],
        row = document.createElement('div');
      row.className = 'line';
      row.innerHTML =
        '<div class="th" style="background:' +
        tint[p.id % tint.length] +
        '"><svg viewBox="0 0 100 100">' +
        art[p.art] +
        '</svg></div>' +
        '<div><b>' +
        p.n +
        '</b><small>' +
        money(p.p) +
        ' each</small><div class="qty"><button type="button" aria-label="Fewer">−</button><span>' +
        q +
        '</span><button type="button" aria-label="More">+</button></div></div>' +
        '<div class="lp">' +
        money(p.p * q) +
        '<button class="rm" type="button">Remove</button></div>';
      const [minus, plus] = row.querySelectorAll('.qty button');
      minus.onclick = () => {
        cart[k]--;
        drawGrid();
        drawCart();
      };
      plus.onclick = () => {
        if (left(p) > 0) {
          cart[k]++;
          drawGrid();
          drawCart();
        } else window.toast('That is all we have in stock');
      };
      row.querySelector('.rm').onclick = () => {
        cart[k] = 0;
        drawGrid();
        drawCart();
      };
      box.appendChild(row);
    });
  }

  // drawer open / close
  const open = (on) => document.body.classList.toggle('cart-open', on);
  $('open-cart').onclick = () => open(true);
  $('close-cart').onclick = $('shade').onclick = () => open(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') open(false);
  });

  // checkout: stock is really reduced, like a real store
  $('checkout').onclick = () => {
    open(false);
    $('co-total').textContent = $('tot').textContent;
    $('co-err').textContent = '';
    $('co').showModal();
  };
  $('co-x').onclick = () => $('co').close();
  $('co-form').onsubmit = (e) => {
    e.preventDefault();
    const name = $('co-name').value.trim(),
      phone = $('co-phone').value.trim(),
      addr = $('co-addr').value.trim(),
      pay = $('co-pay').value;
    if (!name || !addr) return ($('co-err').textContent = 'Please add your name and address.');
    if (!/^[+0-9 ()\-]{6,25}$/.test(phone)) return ($('co-err').textContent = 'Please add a valid phone number.');
    $('co').close();
    open(true);
    const total = $('tot').textContent,
      n = $('count').textContent;
    Object.keys(cart).forEach((k) => {
      const p = products.find((x) => x.id == k);
      p.st -= cart[k];
      cart[k] = 0;
    });
    $('okline').textContent =
      n +
      (n == 1 ? ' item' : ' items') +
      ' for ' +
      total +
      '. ' + pay + '. This is a demo, so nothing is really sent. The stock is already updated.';
    $('co-form').reset();
    $('cartbody').style.display = 'none';
    $('ok').hidden = false;
    drawGrid();
    drawCart();
  };
  $('keep').onclick = () => {
    $('ok').hidden = true;
    $('cartbody').style.display = 'flex';
    open(false);
  };

  $('newsf').onsubmit = (e) => {
    e.preventDefault();
    $('em').value = '';
    window.toast('Welcome! Your 10% code is on its way.');
  };

  drawGrid();
  drawCart();
})();