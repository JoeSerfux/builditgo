(async function () {
  'use strict';
  const $ = (i) => document.getElementById(i), C = window.BUILDIT_CONFIG;
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  const el = (t, x, p) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (p) p.append(e); return e; };
  const { data: ok } = await sb.rpc('is_buildit_admin');
  if (!ok) return ($('msg').textContent = 'Log in as admin on admin-portal first.');
  let tab = 'Products', D = {};
  const tables = { Products: 'buildit_products', Keys: 'buildit_keys', Reviews: 'buildit_reviews', Users: 'profiles' };
  async function run(query) { const { error } = await query; if (error) window.proToast ? proToast(error.message, true) : alert(error.message); await load(); }
  async function load() {
    for (const [name, t] of Object.entries(tables)) {
      const { data, error } = await sb.from(t).select('*').limit(1000);
      $('msg').textContent = error ? 'Error: ' + error.message + ' (did you run store.sql?)' : '';
      D[name] = data || [];
    }
    $('app').hidden = false; draw();
  }
  const free = (id) => D.Keys.filter((k) => k.product_id === id && !k.sold_to).length;
  const pname = (id) => (D.Products.find((p) => p.id === id) || {}).name || '?';
  function field(tag, hint) { const e = el(tag, null, $('form')); e.placeholder = hint; return e; }
  function button(text, parent, fn) { el('button', text, parent).onclick = fn; }
  function form() {
    $('form').textContent = '';
    if (tab === 'Products') {
      const n = field('input', 'Product name'), p = field('input', 'Price $'); p.type = 'number';
      button('Add product', $('form'), () => n.value.trim() && run(sb.from('buildit_products').insert({ name: n.value.trim(), price: +p.value || 0 })));
    }
    if (tab === 'Keys') {
      const s = el('select', null, $('form'));
      D.Products.forEach((p) => (el('option', p.name, s).value = p.id));
      const t = field('textarea', 'Paste keys, one per line');
      button('Add to stock', $('form'), () => {
        const rows = [...new Set(t.value.split('\n').map((x) => x.trim()).filter(Boolean))].map((code) => ({ product_id: s.value, code }));
        if (s.value && rows.length) run(sb.from('buildit_keys').upsert(rows, { onConflict: 'product_id,code', ignoreDuplicates: true }));
      });
    }
  }
  function draw() {
    const stats = $('stats'); stats.textContent = '';
    [['Products', D.Products.length], ['Keys in stock', D.Keys.filter((k) => !k.sold_to).length], ['Low stock (under 5)', D.Products.filter((p) => free(p.id) < 5).length],
     ['Reviews waiting', D.Reviews.filter((r) => !r.approved).length], ['Users', D.Users.length]].forEach(([a, b]) => (el('div', a + ': ' + b, stats).className = 'stat'));
    $('tabs').textContent = '';
    Object.keys(tables).forEach((n) => { const b = el('button', n, $('tabs')); if (n === tab) b.className = 'on'; b.onclick = () => { tab = n; $('q').value = ''; form(); draw(); }; });
    if (!$('form').dataset.tab || $('form').dataset.tab !== tab) { form(); $('form').dataset.tab = tab; }
    list();
  }
  function list() {
    const box = $('list'), q = $('q').value.toLowerCase(); box.textContent = '';
    D[tab].forEach((r) => {
      const text = {
        Products: () => `${r.name} · $${r.price} · stock ${free(r.id)}${r.active ? '' : ' · hidden'}`,
        Keys: () => `${pname(r.product_id)} · ${r.code} · ${r.sold_to ? 'sold to ' + r.sold_to : 'available'}`,
        Reviews: () => `${'★'.repeat(r.stars)} ${r.name}: ${r.body} ${r.approved ? '(approved)' : '(waiting)'}`,
        Users: () => `${r.full_name || 'No name'} · ${r.email}`,
      }[tab]();
      if (!text.toLowerCase().includes(q)) return;
      const row = el('div', null, box); row.className = 'row'; el('span', text + ' ', row);
      const t = sb.from(tables[tab]);
      if (tab === 'Products') {
        button('Price', row, () => { const v = prompt('New price', r.price); if (v !== null && v !== '') run(t.update({ price: +v }).eq('id', r.id)); });
        button(r.active ? 'Hide' : 'Show', row, () => run(t.update({ active: !r.active }).eq('id', r.id)));
      }
      if (tab === 'Keys') button(r.sold_to ? 'Return to stock' : 'Mark sold', row, () => {
        const who = r.sold_to ? null : prompt('Sold to (email or name)');
        if (r.sold_to || who) run(t.update({ sold_to: who }).eq('id', r.id));
      });
      if (tab === 'Reviews') button(r.approved ? 'Unapprove' : 'Approve', row, () => run(t.update({ approved: !r.approved }).eq('id', r.id)));
      if (tab !== 'Users') button('Delete', row, () => confirm('Delete this?') && run(sb.from(tables[tab]).delete().eq('id', r.id)));
    });
  }
  $('q').oninput = list;
  load();
})();
