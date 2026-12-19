(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const C = window.BUILDIT_CONFIG,
    ADMIN = C.ADMIN_EMAIL;
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  let clients = [],
    orders = [],
    projects = [],
    payments = [],
    editing = null,
    started = false;

  const el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  const day = (d) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const money = (n) => (n == null ? 'No price yet' : '$' + Number(n).toLocaleString('en-US'));
  const who = (id) => {
    const c = clients.find((x) => x.id === id);
    return c ? (c.full_name || c.email) + (c.full_name ? ' · ' + c.email : '') : 'Unknown client';
  };
  let tt;
  const toast = (m) => {
    const t = $('toast');
    t.textContent = m;
    t.style.display = 'block';
    clearTimeout(tt);
    tt = setTimeout(() => (t.style.display = 'none'), 2600);
  };
  const num = (v) => (v === '' || v == null ? null : Number(v));
  const match = (parts) => {
    const q = ($('pq') ? $('pq').value : '').toLowerCase().trim();
    return !q || parts.join(' ').toLowerCase().includes(q);
  };
  function drawStats() {
    const box = $('pStats');
    if (!box) return;
    const check = payments.filter((x) => x.status === 'pending').length,
      fresh = orders.filter((o) => o.status === 'pending').length,
      active = projects.filter((p) => p.status !== 'delivered').length,
      got = projects.reduce((a, p) => a + Number(p.paid || 0), 0),
      owed = projects
        .filter((p) => p.price != null)
        .reduce((a, p) => a + Math.max(0, Number(p.price) - Number(p.paid || 0)), 0);
    box.replaceChildren();
    [
      ['New orders', fresh, fresh ? 'hot' : ''],
      ['Payments to check', check, check ? 'hot' : ''],
      ['Active projects', active, ''],
      ['Collected', money(got), ''],
      ['Still owed', money(owed), ''],
    ].forEach(([l, v, c]) => {
      const d = el('div', 'pstat ' + c);
      d.append(el('strong', '', v), el('span', '', l));
      box.append(d);
    });
  }

  function gate(html, link) {
    const g = $('gate');
    g.hidden = false;
    $('app').hidden = true;
    g.replaceChildren(el('h2', '', html));
    if (link) {
      const a = el('a', 'btn', link[0]);
      a.href = link[1];
      a.style.marginTop = '18px';
      g.append(el('p'), a);
    }
  }
  function loginForm(note) {
    const g = $('gate');
    g.hidden = false;
    $('app').hidden = true;
    g.replaceChildren();
    g.append(
      el('h2', '', 'Admin sign in'),
      el('p', 'muted', note || 'Only the buildIt owner can open this page.'),
    );
    const f = el('form');
    f.noValidate = true;
    f.style.textAlign = 'left';
    const mk = (id, lab, type, ac) => {
      const l = el('label', '', lab);
      l.htmlFor = id;
      const i = el('input');
      i.id = id;
      i.type = type;
      i.autocomplete = ac;
      f.append(l, i);
      return i;
    };
    const em = mk('aEm', 'Email', 'email', 'username'),
      pw = mk('aPw', 'Password', 'password', 'current-password');
    const b = el('button', 'btn', 'Sign in');
    b.type = 'submit';
    b.style.cssText = 'width:100%;margin-top:18px;padding:12px';
    const er = el('div', '', '');
    er.style.cssText = 'color:var(--bad);min-height:1.4em;margin-top:10px;font-size:14px';
    er.setAttribute('role', 'alert');
    f.append(b, er);
    const fp = el('a', '', 'Forgot your password?');
    fp.href = 'forgot-password.html';
    fp.style.cssText = 'display:block;text-align:center;margin-top:14px;font-size:14px';
    f.append(fp);
    g.append(f);
    f.onsubmit = async (e) => {
      e.preventDefault();
      er.textContent = '';
      b.disabled = true;
      const { error } = await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value });
      b.disabled = false;
      if (error)
        er.textContent = /confirm/i.test(error.message)
          ? 'Confirm your email first, then sign in.'
          : 'Wrong email or password.';
    };
  }

  /* ---------- data ---------- */
  async function load() {
    const [c, o, p, py] = await Promise.all([
      sb.from('profiles').select('*').order('created_at', { ascending: false }),
      sb.from('buildit_orders').select('*').order('created_at', { ascending: false }),
      sb.from('buildit_projects').select('*').order('created_at', { ascending: false }),
      sb.from('buildit_payments').select('*').order('created_at', { ascending: false }),
    ]);
    if (c.error || o.error || p.error) {
      toast('Could not load. Did you run sql/client-portal.sql?');
      return;
    }
    clients = c.data;
    orders = o.data;
    projects = p.data;
    payments = py.error ? [] : py.data || [];
    drawStats();
    drawOrders();
    drawProjects();
    drawClients();
  }

  function sel(opts, val) {
    const s = document.createElement('select');
    opts.forEach(([v, t]) => {
      const o = el('option', '', t);
      o.value = v;
      if (v === val) o.selected = true;
      s.append(o);
    });
    return s;
  }

  function payBlock(o) {
    const wrap = el('div', '');
    if (o.plan_total != null)
      wrap.append(
        el(
          'small',
          'muted',
          'Customer plan total ' +
            money(o.plan_total) +
            ' · 50% deposit ' +
            money(Math.round(Number(o.plan_total) / 2)) +
            '. This number comes from the customer\u2019s browser, so check it against what you agreed.',
        ),
      );
    payments
      .filter((x) => x.order_id === o.id)
      .forEach((p) => {
        const b = el('div', 'details');
        const title =
          p.status === 'pending'
            ? 'Payment to check'
            : p.status === 'confirmed'
              ? 'Payment confirmed'
              : 'Payment rejected';
        b.append(el('b', '', title + ' · ' + p.method));
        b.append(
          el(
            'div',
            '',
            'Sent from: ' +
              p.sender +
              ' · ' +
              day(p.created_at) +
              (p.due != null ? ' · deposit asked ' + money(p.due) : ''),
          ),
        );
        if (p.status === 'confirmed' && p.confirmed_amount != null)
          b.append(el('div', '', 'Received ' + money(p.confirmed_amount)));
        if (p.status === 'rejected' && p.reject_reason) b.append(el('div', '', 'Reason: ' + p.reject_reason));
        const ctl = el('div', 'ctl');
        const sh = el('button', 'btn ghost sm', 'Show screenshot');
        sh.type = 'button';
        sh.onclick = async () => {
          sh.disabled = true;
          const { data, error } = await sb.storage.from('payment-proofs').createSignedUrl(p.proof_path, 600);
          sh.disabled = false;
          if (error || !data) return toast('Could not open the screenshot');
          let img = b.querySelector('img');
          if (!img) {
            img = document.createElement('img');
            img.alt = 'Payment screenshot';
            img.style.cssText =
              'display:block;max-width:100%;max-height:480px;margin-top:10px;border-radius:10px;border:1.5px solid var(--line)';
            b.append(img);
          }
          img.src = data.signedUrl;
        };
        ctl.append(sh);
        if (p.status === 'pending') {
          const amt = el('input');
          amt.type = 'number';
          amt.min = 0;
          amt.step = 'any';
          amt.value = ''; // never pre-filled: type the amount you really received amt.placeholder = 'Received $'; amt.setAttribute('aria-label', 'Amount received in dollars');
          const ok = el('button', 'btn sm', 'Confirm and start');
          ok.type = 'button';
          ok.onclick = async () => {
            if (amt.value === '') return toast('Enter the amount received in dollars');
            ok.disabled = true;
            const { error } = await sb.rpc('confirm_payment', {
              p_payment: p.id,
              p_amount: Number(amt.value),
            });
            if (error) {
              ok.disabled = false;
              return toast(
              /quote/i.test(error.message) ? 'Type the Quote $ below and press Save first' : 'Could not confirm',
            );
            }
            toast('Confirmed. The project was created.');
            load();
          };
          const no = el('button', 'btn ghost sm bad', 'Reject');
          no.type = 'button';
          no.onclick = async () => {
            const why = prompt('Why? The customer will see this (you can leave it empty).');
            if (why === null) return;
            const { error } = await sb.rpc('reject_payment', { p_payment: p.id, p_reason: why });
            toast(error ? 'Could not reject' : 'Rejected');
            load();
          };
          ctl.append(amt, ok, no);
        }
        b.append(ctl);
        wrap.append(b);
      });
    return wrap;
  }

  function drawOrders() {
    const box = $('lOrders');
    box.replaceChildren();
    const open = orders.filter((o) => o.status === 'pending').length;
    const toCheck = payments.filter((x) => x.status === 'pending').length;
    $('cO').textContent = toCheck
      ? '(' + toCheck + ' payment' + (toCheck > 1 ? 's' : '') + ' to check)'
      : open
        ? '(' + open + ' new)'
        : '';
    const rows = orders.filter((o) => match([o.service, o.details, o.status, o.budget, who(o.client_id)]));
    if (!rows.length)
      return box.append(
        el('div', 'empty', orders.length ? 'No orders match your search.' : 'No orders yet. When a client places one, it shows up here.'),
      );
    rows.forEach((o) => {
      const c = el('div', 'item'),
        r = el('div', 'row'),
        l = el('div');
      l.append(
        el('h3', '', o.service),
        el(
          'small',
          '',
          who(o.client_id) + ' · ' + day(o.created_at) + (o.budget ? ' · budget ' + o.budget : ''),
        ),
      );
      r.append(l, el('span', 'pill s-' + o.status, o.status.replace('_', ' ')));
      c.append(r);
      if (o.details) c.append(el('div', 'details', o.details));
      c.append(payBlock(o));
      const ctl = el('div', 'ctl');
      const st = sel(
        [
          ['pending', 'Pending'],
          ['accepted', 'Accepted'],
          ['in_progress', 'In progress'],
          ['completed', 'Completed'],
          ['cancelled', 'Cancelled'],
        ],
        o.status,
      );
      const pr = el('input');
      pr.type = 'number';
      pr.min = 0;
      pr.placeholder = 'Quote $';
      pr.value = o.price == null ? '' : o.price;
      pr.setAttribute('aria-label', 'Quote in dollars');
      const save = el('button', 'btn sm', 'Save');
      save.type = 'button';
      save.onclick = async () => {
        const { error } = await sb
          .from('buildit_orders')
          .update({ status: st.value, price: num(pr.value) })
          .eq('id', o.id);
        toast(error ? 'Could not save' : 'Saved');
      };
      ctl.append(st, pr, save);
      if (!o.project_id && o.status !== 'cancelled') {
        const mk = el('button', 'btn ghost sm', 'Create project');
        mk.type = 'button';
        mk.onclick = async () => {
          mk.disabled = true;
          const { data, error } = await sb
            .from('buildit_projects')
            .insert({
              client_id: o.client_id,
              title: o.service,
              service: o.service,
              price: num(pr.value) ?? o.price,
            })
            .select()
            .single();
          if (error) {
            mk.disabled = false;
            return toast('Could not create project');
          }
          await sb
            .from('buildit_orders')
            .update({
              project_id: data.id,
              status: o.status === 'pending' ? 'accepted' : o.status,
              price: num(pr.value) ?? o.price,
            })
            .eq('id', o.id);
          toast('Project created');
          load();
        };
        ctl.append(mk);
      } else if (o.project_id) ctl.append(el('span', 'pill', 'Has project'));
      c.append(ctl);
      box.append(c);
    });
  }

  function drawProjects() {
    const box = $('lProjects');
    box.replaceChildren();
    const rows = projects.filter((p) => match([p.title, p.service, p.status, who(p.client_id)]));
    if (!rows.length)
      return box.append(
        el('div', 'empty', projects.length ? 'No projects match your search.' : 'No projects yet. Create one from an order or with New project.'),
      );
    rows.forEach((p) => {
      const c = el('div', 'item'),
        r = el('div', 'row'),
        l = el('div');
      l.append(el('h3', '', p.title), el('small', '', who(p.client_id)));
      const e = el('button', 'btn ghost sm', 'Edit');
      e.type = 'button';
      e.onclick = () => openDlg(p);
      r.append(l, el('span', 'pill s-' + p.status, p.status), e);
      c.append(r);
      const b = el('div', 'bd');
      const i = el('i');
      i.style.width = p.progress + '%';
      b.append(i);
      c.append(b);
      c.append(
        el(
          'small',
          '',
          p.status +
            ' · ' +
            p.progress +
            '% · ' +
            money(p.price) +
            ' (paid ' +
            money(p.paid) +
            ')' +
            (p.due_date ? ' · due ' + day(p.due_date) : ''),
        ),
      );
      box.append(c);
    });
  }

  function drawClients() {
    const box = $('lClients');
    box.replaceChildren();
    const rows = clients.filter((c) => match([c.full_name, c.email, c.phone]));
    if (!rows.length) return box.append(el('div', 'empty', clients.length ? 'No clients match your search.' : 'No clients yet.'));
    rows.forEach((cl) => {
      const c = el('div', 'item'),
        r = el('div', 'row'),
        l = el('div');
      const np = projects.filter((p) => p.client_id === cl.id).length,
        no = orders.filter((o) => o.client_id === cl.id).length;
      l.append(
        el('h3', '', cl.full_name || '(no name)'),
        el(
          'small',
          '',
          cl.email +
            (cl.phone ? ' · ' + cl.phone : '') +
            ' · joined ' +
            day(cl.created_at) +
            ' · ' +
            np +
            ' projects, ' +
            no +
            ' orders',
        ),
      );
      const b = el('button', 'btn ghost sm', 'New project');
      b.type = 'button';
      b.onclick = () => openDlg(null, cl.id);
      r.append(l, b);
      c.append(r);
      box.append(c);
    });
  }

  /* ---------- project dialog ---------- */
  function openDlg(p, clientId) {
    editing = p;
    $('pErr').textContent = '';
    $('pfTitle').textContent = p ? 'Edit project' : 'New project';
    const cs = $('pClient');
    cs.replaceChildren();
    clients.forEach((c) => {
      const o = el('option', '', (c.full_name || '(no name)') + ' · ' + c.email);
      o.value = c.id;
      cs.append(o);
    });
    cs.value = p ? p.client_id : clientId || (clients[0] && clients[0].id) || '';
    cs.disabled = !!p;
    $('pTitle').value = p ? p.title : '';
    $('pService').value = p && p.service ? p.service : 'Website';
    $('pStatus').value = p ? p.status : 'planning';
    $('pProg').value = p ? p.progress : 0;
    $('pDue').value = p && p.due_date ? p.due_date : '';
    $('pPrice').value = p && p.price != null ? p.price : '';
    $('pPaid').value = p ? p.paid : 0;
    $('pNote').value = p ? p.client_note : '';
    $('pSummary').value = p ? p.delivery_summary || '' : '';
    $('pDel').hidden = !p;
    $('fileBox').hidden = !p;
    if (p) drawFiles(p);
    $('dlg').showModal();
  }
  $('newProj').onclick = () => (clients.length ? openDlg(null) : toast('No clients have signed up yet'));
  $('pClose').onclick = () => $('dlg').close();
  /* ---------- files for the client ---------- */
  const sizeText = (n) =>
    n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  async function drawFiles(p) {
    const box = $('fileList');
    box.replaceChildren();
    const paidFull = p.price != null && Number(p.paid) >= Number(p.price);
    $('fNote').textContent =
      p.status !== 'delivered'
        ? 'The client can download only after you set the status to Delivered and save.'
        : p.price == null
          ? 'Set a price. The client can download only when paid is at least the price.'
          : !paidFull
            ? 'Not unlocked yet: the client has paid ' + money(p.paid) + ' of ' + money(p.price) + '.'
            : 'Unlocked: the client can download these files on their account page.';
    const { data, error } = await sb
      .from('buildit_deliveries')
      .select('*')
      .eq('project_id', p.id)
      .order('created_at');
    if (error) {
      box.append(el('small', 'muted', 'Could not load files. Did you run sql/delivery.sql?'));
      return;
    }
    if (!data.length) box.append(el('small', 'muted', 'No files yet.'));
    data.forEach((f) => {
      const r = el('div', 'ctl');
      r.append(
        el('span', '', (f.label ? f.label + ' · ' : '') + f.file_name + ' (' + sizeText(f.size) + ')'),
      );
      const d = el('button', 'btn ghost sm bad', 'Remove');
      d.type = 'button';
      d.onclick = async () => {
        if (!confirm('Remove this file? The client will no longer see it.')) return;
        const rm = await sb.storage.from('deliveries').remove([f.file_path]);
        const { error: e2 } = await sb.from('buildit_deliveries').delete().eq('id', f.id);
        if (rm.error || e2) toast('Could not remove it');
        else toast('Removed');
        drawFiles(p);
      };
      r.append(d);
      box.append(r);
    });
  }
  $('fUp').onclick = async () => {
    if (!editing) return;
    const f = $('fFile').files[0];
    if (!f) return toast('Choose a file first');
    if (f.size > 50 * 1024 * 1024)
      return toast('Too big. The limit is 50 MB. Share bigger files with a download link in the summary.');
    $('fUp').disabled = true;
    $('fUp').textContent = 'Uploading…';
    const safe = f.name.replace(/[^\w.\-]+/g, '_').slice(-80);
    const path = editing.id + '/' + Date.now() + '-' + safe;
    const up = await sb.storage
      .from('deliveries')
      .upload(path, f, { contentType: f.type || 'application/octet-stream' });
    if (up.error) {
      $('fUp').disabled = false;
      $('fUp').textContent = 'Upload';
      return toast('Upload failed');
    }
    const { error } = await sb
      .from('buildit_deliveries')
      .insert({
        project_id: editing.id,
        client_id: editing.client_id,
        label: $('fLabel').value.trim().slice(0, 80),
        file_name: f.name.slice(0, 150),
        file_path: path,
        size: f.size,
      });
    $('fUp').disabled = false;
    $('fUp').textContent = 'Upload';
    if (error) {
      await sb.storage.from('deliveries').remove([path]);
      return toast('Could not save the file');
    }
    $('fFile').value = '';
    $('fLabel').value = '';
    toast('Uploaded');
    drawFiles(editing);
  };

  $('pf').onsubmit = async (e) => {
    e.preventDefault();
    const title = $('pTitle').value.trim(),
      prog = Math.round(Number($('pProg').value));
    if (!title) {
      $('pErr').textContent = 'Add a project title.';
      return;
    }
    if (!(prog >= 0 && prog <= 100)) {
      $('pErr').textContent = 'Progress must be 0 to 100.';
      return;
    }
    const row = {
      title,
      service: $('pService').value,
      status: $('pStatus').value,
      progress: prog,
      due_date: $('pDue').value || null,
      price: num($('pPrice').value),
      paid: num($('pPaid').value) || 0,
      client_note: $('pNote').value.trim(),
      delivery_summary: $('pSummary').value.trim(),
    };
    $('pSave').disabled = true;
    const q = editing
      ? sb.from('buildit_projects').update(row).eq('id', editing.id)
      : sb.from('buildit_projects').insert({ ...row, client_id: $('pClient').value });
    const { error } = await q;
    $('pSave').disabled = false;
    if (error) {
      $('pErr').textContent = 'Could not save. Check the numbers and try again.';
      return;
    }
    $('dlg').close();
    toast('Saved');
    load();
  };
  $('pDel').onclick = async () => {
    if (!editing || !confirm('Delete this project? The client will no longer see it.')) return;
    const { error } = await sb.from('buildit_projects').delete().eq('id', editing.id);
    if (error) return toast('Could not delete');
    $('dlg').close();
    toast('Deleted');
    load();
  };

  /* ---------- tabs ---------- */
  document.querySelectorAll('.tabs button').forEach(
    (b) =>
      (b.onclick = () => {
        document.querySelectorAll('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
        ['orders', 'projects', 'clients'].forEach((t) => ($('v-' + t).hidden = t !== b.dataset.t));
      }),
  );

  /* ---------- start ---------- */
  function start(session) {
    if (!session) {
      started = false;
      return loginForm();
    }
    if (session.user.email !== ADMIN) {
      started = false;
      loginForm('You are signed in as a customer. Sign in with the admin email instead.');
      const o = el('button', 'btn ghost sm', 'Sign out of ' + session.user.email);
      o.type = 'button';
      o.style.marginTop = '14px';
      o.onclick = () => sb.auth.signOut();
      $('gate').append(o);
      return;
    }
    $('out').hidden = false;
    if (started) return;
    started = true;
    $('gate').hidden = true;
    $('app').hidden = false;
    load();
    sb.channel('admin-portal')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buildit_orders' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buildit_projects' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buildit_payments' }, load)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'profiles' }, load)
      .subscribe();
  }
  $('out').onclick = () => sb.auth.signOut();
  $('pq').oninput = () => {
    drawOrders();
    drawProjects();
    drawClients();
  };
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'SIGNED_OUT') {
      location.reload();
      return;
    }
    if (ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN') setTimeout(() => start(session), 0);
  });
})();
