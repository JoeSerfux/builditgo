(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const CFG = window.BUILDIT_CONFIG;
  const ADMIN = CFG.ADMIN_EMAIL;
  if (!window.supabase) {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<p style="text-align:center;margin:12vh 20px">Could not load. Check your internet connection and refresh the page.</p>',
    );
    return;
  }
  const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  let pays = [],
    files = [];
  let profile = {},
    mode = 'in',
    user = null,
    channel = null,
    recovering = /type=recovery/.test(location.hash);

  const money = (n) => (n == null ? 'To be quoted' : '$' + Number(n).toLocaleString('en-US'));
  const day = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const label = (s) =>
    ({
      planning: 'Planning',
      building: 'Building',
      review: 'In review',
      delivered: 'Delivered',
      pending: 'Waiting for us',
      accepted: 'Accepted',
      in_progress: 'In progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
    })[s] || s;
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  let tt;
  function toast(m) {
    const t = $('toast');
    t.textContent = m;
    t.style.display = 'block';
    clearTimeout(tt);
    tt = setTimeout(() => (t.style.display = 'none'), 3000);
  }
  function show(v) {
    ['authView', 'resetView', 'appView'].forEach((x) => ($(x).hidden = x !== v));
  }
  function msg(id, text, cls) {
    const m = $(id);
    m.textContent = text || '';
    m.className = 'msg' + (cls ? ' ' + cls : '');
  }
  const nice = (e) => {
    const t = ((e && e.message) || '').toLowerCase();
    if (t.includes('invalid login')) return 'Wrong email or password.';
    if (t.includes('already registered')) return 'This email already has an account. Try signing in.';
    if (t.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox.';
    if (t.includes('rate limit')) return 'Too many tries. Wait a minute and try again.';
    if (t.includes('password')) return 'Password needs at least 8 characters.';
    return 'Something went wrong. Please try again.';
  };

  /* ---------- sign in / up ---------- */
  function setMode(m) {
    mode = m;
    const up = m === 'up';
    $('tabIn').setAttribute('aria-selected', !up);
    $('tabUp').setAttribute('aria-selected', up);
    $('upOnly').hidden = !up;
    $('consent').hidden = !up;
    $('forgotRow').hidden = up;
    $('authTitle').textContent = up ? 'Create your account' : 'Welcome back';
    $('authSub').textContent = up
      ? 'Track your projects and place orders in one place.'
      : 'Sign in to see your projects and orders.';
    $('authBtn').textContent = up ? 'Create account' : 'Sign in';
    $('fPass').autocomplete = up ? 'new-password' : 'current-password';
    msg('authMsg', '');
  }
  $('tabIn').onclick = () => setMode('in');
  $('tabUp').onclick = () => setMode('up');

  $('authForm').onsubmit = async (e) => {
    e.preventDefault();
    msg('authMsg', '');
    const email = $('fEmail').value.trim(),
      password = $('fPass').value,
      name = $('fName').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      return msg('authMsg', 'Please enter a valid email.', 'err');
    if (password.length < 8) return msg('authMsg', 'Password needs at least 8 characters.', 'err');
    if (mode === 'up' && !name) return msg('authMsg', 'Please add your name.', 'err');
    $('authBtn').disabled = true;
    try {
      if (mode === 'in') {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name, phone: $('fPhone').value.trim() },
            emailRedirectTo: location.origin + location.pathname,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setMode('in');
          msg(
            'authMsg',
            'Account created. Check your email and click the link to confirm, then sign in.',
            'ok',
          );
        }
      }
    } catch (err) {
      msg('authMsg', nice(err), 'err');
    }
    $('authBtn').disabled = false;
  };
  $('forgot').onclick = () => {
    const e = $('fEmail').value.trim();
    if (e) $('forgot').href = 'forgot-password.html?email=' + encodeURIComponent(e);
  };
  $('resetForm').onsubmit = async (e) => {
    e.preventDefault();
    if ($('rPass').value.length < 8) return msg('resetMsg', 'Password needs at least 8 characters.', 'err');
    const { error } = await sb.auth.updateUser({ password: $('rPass').value });
    if (error) return msg('resetMsg', nice(error), 'err');
    recovering = false;
    toast('Password saved');
    history.replaceState(null, '', location.pathname);
    sb.auth.getSession().then((r) => enter(r.data.session));
  };

  /* ---------- dashboard ---------- */
  const STEPS = [
    ['planning', 'Planning'],
    ['building', 'Building'],
    ['review', 'In review'],
    ['delivered', 'Delivered'],
  ];
  function projectCard(p) {
    const c = el('div', 'item'),
      r = el('div', 'row'),
      l = el('div');
    l.append(el('h3', '', p.title));
    l.append(el('small', '', (p.service ? p.service + ' · ' : '') + 'started ' + day(p.created_at)));
    r.append(l, el('span', 'pill ' + p.status, label(p.status)));
    c.append(r);
    const idx = STEPS.findIndex((x) => x[0] === p.status),
      ol = el('ol', 'steps');
    STEPS.forEach((x, i) =>
      ol.append(el('li', i < idx || p.status === 'delivered' ? 'done' : i === idx ? 'cur' : '', x[1])),
    );
    c.append(ol);
    const b = el('div', 'bar');
    b.setAttribute('role', 'progressbar');
    b.setAttribute('aria-label', 'Progress');
    b.setAttribute('aria-valuenow', p.progress);
    b.setAttribute('aria-valuemin', 0);
    b.setAttribute('aria-valuemax', 100);
    const i = el('i');
    i.style.width = p.progress + '%';
    b.append(i);
    c.append(b);
    const m = el('div', 'meta');
    let due = p.due_date ? day(p.due_date) : 'Not set';
    if (p.due_date && p.status !== 'delivered') {
      const d = Math.ceil((new Date(p.due_date) - new Date()) / 864e5);
      due += d > 0 ? ' (' + d + ' days left)' : d === 0 ? ' (today)' : ' (late)';
    }
    [
      ['Progress', p.progress + '%'],
      ['Due', due],
    ].forEach(([k, v]) => {
      const sp = el('span', '', k + ' ');
      sp.append(el('b', '', v));
      m.append(sp);
    });
    c.append(m);
    if (p.price != null) {
      const pb = el('div', 'paybar'),
        pi = el('i');
      pi.style.width = (p.price > 0 ? Math.min(100, (p.paid / p.price) * 100) : 0) + '%';
      pb.append(pi);
      c.append(pb);
      c.append(
        el(
          'small',
          '',
          'Paid ' +
            money(p.paid) +
            ' of ' +
            money(p.price) +
            ' · ' +
            money(Math.max(0, p.price - p.paid)) +
            ' left',
        ),
      );
    } else c.append(el('small', '', 'Price: to be quoted'));
    if (p.client_note) c.append(el('div', 'note', p.client_note));
    if (p.status === 'delivered') {
      if (p.delivery_summary) {
        const s = el('div', 'note');
        s.append(el('b', '', 'Summary'));
        s.append(el('div', '', p.delivery_summary));
        c.append(s);
      }
      const full = p.price != null && Number(p.paid) >= Number(p.price);
      const mine = files.filter((f) => f.project_id === p.id);
      const box = el('div', 'note');
      box.append(el('b', '', 'Your files'));
      if (!full)
        box.append(
          el(
            'div',
            '',
            p.price == null
              ? 'Your files unlock once the project is paid in full.'
              : 'Pay the remaining ' +
                  money(Math.max(0, p.price - p.paid)) +
                  ' to unlock your files. Email support@buildit.indevs.in to arrange it.',
          ),
        );
      else if (!mine.length) box.append(el('div', '', 'Paid in full. Your files will appear here shortly.'));
      else
        mine.forEach((f) => {
          const row = el('div', 'row');
          row.style.marginTop = '8px';
          row.style.alignItems = 'center';
          const kb = Number(f.size),
            sz =
              kb >= 1048576 ? (kb / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(kb / 1024)) + ' KB';
          row.append(el('span', '', (f.label ? f.label + ' · ' : '') + f.file_name + ' (' + sz + ')'));
          const d = el('button', 'btn sm', 'Download');
          d.type = 'button';
          d.onclick = async () => {
            d.disabled = true;
            const { data, error } = await sb.storage
              .from('deliveries')
              .createSignedUrl(f.file_path, 120, { download: f.file_name });
            d.disabled = false;
            if (error || !data) return toast('Could not start the download. Try again.');
            location.href = data.signedUrl;
          };
          row.append(d);
          box.append(row);
        });
      c.append(box);
    }
    return c;
  }
  function drawProjects(rows) {
    const box = $('projects');
    box.replaceChildren();
    if (!rows.length) {
      box.append(
        el(
          'div',
          'empty',
          'No projects yet. Place an order and your project will appear here once we start.',
        ),
      );
      return;
    }
    rows.forEach((p) => box.append(projectCard(p)));
  }
  function drawOverview(pr, or) {
    const priced = pr.filter((p) => p.price != null),
      total = priced.reduce((a, p) => a + Number(p.price), 0),
      paid = pr.reduce((a, p) => a + Number(p.paid || 0), 0);
    $('payTotal').textContent = money(total);
    $('payPaid').textContent = money(paid);
    $('payLeft').textContent = money(Math.max(0, total - paid));
    $('payBar').style.width = (total > 0 ? Math.min(100, (paid / total) * 100) : 0) + '%';
    $('payNote').textContent = priced.length
      ? 'Across ' + priced.length + ' priced project' + (priced.length > 1 ? 's' : '') + '.'
      : 'No priced projects yet.';
    const cur = pr.find((p) => p.status !== 'delivered') || pr[0],
      f = $('featured');
    f.replaceChildren();
    f.append(cur ? projectCard(cur) : el('div', 'empty', 'Nothing in progress yet. Start with a new order.'));
    const lo = $('latestOrder');
    lo.replaceChildren();
    if (or[0]) {
      const t = $('orders');
      drawOrders([or[0]], lo);
    } else lo.append(el('div', 'empty', 'No orders yet.'));
  }
  function drawOrders(rows, target) {
    const box = target || $('orders');
    box.replaceChildren();
    if (!rows.length) {
      box.append(el('div', 'empty', 'You have not placed an order yet. Click New order to start.'));
      return;
    }
    rows.forEach((o) => {
      const c = el('div', 'item'),
        r = el('div', 'row'),
        l = el('div');
      l.append(el('h3', '', o.service));
      l.append(el('small', '', 'Ordered ' + day(o.created_at)));
      const pay = pays.find((x) => x.order_id === o.id); // newest first
      let stText = label(o.status);
      if (o.status === 'pending') {
        if (pay && pay.status === 'pending') stText = 'Payment under review';
        else if (pay && pay.status === 'rejected') stText = 'Payment not accepted';
        else if (o.plan_total != null) stText = 'Waiting for your payment';
      }
      r.append(l, el('span', 'pill ' + o.status, stText));
      c.append(r);
      const m = el('div', 'meta');
      const q = el('span', '', 'Quote ');
      q.append(el('b', '', money(o.price)));
      m.append(q);
      if (o.budget) {
        const bb = el('span', '', 'Your budget ');
        bb.append(el('b', '', o.budget));
        m.append(bb);
      }
      if (o.plan_total != null && o.status === 'pending') {
        const dd = el('span', '', 'Deposit due ');
        dd.append(el('b', '', money(Math.round(Number(o.plan_total) / 2))));
        m.append(dd);
      }
      c.append(m);
      if (pay && pay.status === 'rejected' && o.status === 'pending')
        c.append(
          el(
            'div',
            'note',
            'Your payment was not accepted' +
              (pay.reject_reason ? ': ' + pay.reject_reason : '.') +
              ' Please send a new screenshot.',
          ),
        );
      if (pay && pay.status === 'pending' && o.status === 'pending')
        c.append(
          el(
            'div',
            'note',
            'We received your screenshot and are checking it. Work starts once it is confirmed.',
          ),
        );
      if (o.details) c.append(el('div', 'note', o.details));
      if (o.status === 'pending') {
        const a = el('div', 'acts');
        a.style.justifyContent = 'flex-start';
        const x = el('button', 'btn ghost sm', 'Cancel order');
        x.type = 'button';
        x.onclick = async () => {
          if (!confirm('Cancel this order?')) return;
          const { error } = await sb.rpc('cancel_order', { p_id: o.id });
          if (error) toast('Could not cancel. Try again.');
          else {
            toast('Order cancelled');
            load();
          }
        };
        const waiting = pay && pay.status === 'pending';
        if (o.plan_total != null && !waiting) {
          const g = el('a', 'btn sm', pay ? 'Send a new screenshot' : 'Pay now');
          g.href = 'checkout.html?order=' + o.id;
          a.append(g);
        }
        if (!waiting) a.append(x);
        if (a.childNodes.length) c.append(a);
      }
      box.append(c);
    });
  }
  async function load() {
    const [pr, or, pf, py] = await Promise.all([
      sb
        .from('buildit_projects')
        .select('*')
        .eq('client_id', user.id)
        .order('created_at', { ascending: false }),
      sb
        .from('buildit_orders')
        .select('*')
        .eq('client_id', user.id)
        .order('created_at', { ascending: false }),
      sb.from('profiles').select('full_name,phone').eq('id', user.id).maybeSingle(),
      sb
        .from('buildit_payments')
        .select('*')
        .eq('client_id', user.id)
        .order('created_at', { ascending: false }),
    ]);
    pays = py.error ? [] : py.data || [];
    const fl = await sb.from('buildit_deliveries').select('*').eq('client_id', user.id).order('created_at');
    files = fl.error ? [] : fl.data || []; // the database only returns files for projects that are delivered and paid in full
    if (pr.error || or.error) {
      toast('Could not load your data. Refresh the page.');
      return;
    }
    profile = pf.data || {};
    const name = profile.full_name || (user.user_metadata && user.user_metadata.full_name) || '';
    $('hi').textContent = name ? 'Hello, ' + name.split(' ')[0] : 'Hello';
    $('sProj').textContent = pr.data.length;
    $('sActive').textContent = pr.data.filter((p) => p.status !== 'delivered').length;
    $('sOrd').textContent = or.data.length;
    if (document.activeElement !== $('setName')) {
      $('setName').value = name;
      $('setPhone').value = profile.phone || '';
    }
    $('setEmail').value = user.email || '';
    drawProjects(pr.data);
    drawOrders(or.data);
    drawOverview(pr.data, or.data);
  }
  function listen() {
    if (channel) sb.removeChannel(channel);
    channel = sb
      .channel('mine-' + user.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buildit_projects' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buildit_orders' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buildit_payments' }, load)
      .subscribe();
  }

  /* ---------- new order ---------- */
  $('newOrder').onclick = () => {
    $('oMsg').textContent = '';
    $('orderDlg').showModal();
  };
  $('oCancel').onclick = () => $('orderDlg').close();
  $('orderForm').onsubmit = async (e) => {
    e.preventDefault();
    const details = $('oDetails').value.trim();
    if (details.length < 5) {
      $('oMsg').textContent = 'Please describe what you need in a few words.';
      return;
    }
    $('oSend').disabled = true;
    const { error } = await sb.rpc('place_order', {
      p_service: $('oService').value,
      p_details: details,
      p_budget: $('oBudget').value.trim(),
    });
    $('oSend').disabled = false;
    if (error) {
      $('oMsg').textContent = /too many/i.test(error.message)
        ? 'Too many orders in a short time. Try again later.'
        : 'Could not send your order. Please try again.';
      return;
    }
    $('orderDlg').close();
    $('oDetails').value = '';
    $('oBudget').value = '';
    toast('Order sent. We will reply with a quote.');
    load();
  };

  /* ---------- session ---------- */
  function enter(session) {
    if (!session) {
      user = null;
      if (channel) sb.removeChannel(channel);
      channel = null;
      $('topnav').replaceChildren(Object.assign(el('a', 'l', 'Back to website'), { href: 'index.html' }));
      show('authView');
      return;
    }
    user = session.user;
    if (user.email === ADMIN) {
      location.replace('admin-portal.html');
      return;
    }
    try {
      // Only jump to checkout if the person was just sent here from checkout (flag is used once, and the saved plan must be under 30 minutes old)
      const flag = localStorage.getItem('bi_after_login') === 'checkout';
      localStorage.removeItem('bi_after_login');
      if (flag) {
        const pl = JSON.parse(localStorage.getItem('bi_checkout') || 'null');
        if (pl && Date.now() - (pl.t || 0) < 30 * 60 * 1000) {
          location.replace('checkout.html');
          return;
        }
        localStorage.removeItem('bi_checkout');
      }
    } catch (e) {}
    const nav = $('topnav');
    nav.replaceChildren();
    const w = el('a', 'l', 'Website');
    w.href = 'index.html';
    nav.append(w);
    const out = el('button', 'btn ghost sm', 'Sign out');
    out.type = 'button';
    out.onclick = () => sb.auth.signOut();
    nav.append(out);
    show('appView');
    load();
    listen();
  }
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') {
      recovering = true;
      show('resetView');
      return;
    }
    if (recovering && ev !== 'SIGNED_OUT') return;
    if (ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN' || ev === 'SIGNED_OUT')
      setTimeout(() => enter(session), 0);
  });

  /* ---------- tabs, settings, accent color ---------- */
  document.querySelectorAll('.tabbar button').forEach(
    (b) =>
      (b.onclick = () => {
        document.querySelectorAll('.tabbar button').forEach((x) => x.setAttribute('aria-selected', x === b));
        document.querySelectorAll('.pane').forEach((x) => (x.hidden = x.id !== 't-' + b.dataset.t));
      }),
  );
  $('qaOrder').onclick = () => $('newOrder').click();
  $('profileForm').onsubmit = async (e) => {
    e.preventDefault();
    msg('profMsg', '');
    const { error } = await sb
      .from('profiles')
      .update({ full_name: $('setName').value.trim(), phone: $('setPhone').value.trim() })
      .eq('id', user.id);
    msg('profMsg', error ? 'Could not save. Check the phone number.' : 'Saved.', error ? 'err' : 'ok');
    if (!error) load();
  };
  $('passForm').onsubmit = async (e) => {
    e.preventDefault();
    if ($('newPass').value.length < 8) return msg('passMsg', 'Password needs at least 8 characters.', 'err');
    const { error } = await sb.auth.updateUser({ password: $('newPass').value });
    msg('passMsg', error ? nice(error) : 'Password changed.', error ? 'err' : 'ok');
    if (!error) $('newPass').value = '';
  };
  $('outBtn').onclick = () => sb.auth.signOut();
  const COLORS = [
    ['Teal', '#35d0c0'],
    ['Sky', '#5b9dff'],
    ['Violet', '#a78bfa'],
    ['Sunset', '#ffb36b'],
    ['Pink', '#ff7eb6'],
    ['Lime', '#b4e04a'],
  ];
  function accent(c, save) {
    document.documentElement.style.setProperty('--blue', c);
    document.querySelectorAll('.sw').forEach((x) => x.setAttribute('aria-checked', x.dataset.c === c));
    if (save)
      try {
        localStorage.setItem('bi-accent', c);
      } catch (e) {}
  }
  COLORS.forEach(([n, c]) => {
    const b = el('button', 'sw');
    b.type = 'button';
    b.dataset.c = c;
    b.style.background = c;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', n);
    b.onclick = () => accent(c, true);
    $('swatches').append(b);
  });
  try {
    accent(localStorage.getItem('bi-accent') || COLORS[0][1]);
  } catch (e) {
    accent(COLORS[0][1]);
  }
  setMode(location.hash === '#signup' ? 'up' : 'in');
  addEventListener('hashchange', () => {
    if (!user) setMode(location.hash === '#signup' ? 'up' : 'in');
  });
})();
