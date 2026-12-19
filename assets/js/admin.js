(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const CFG = window.BUILDIT_CONFIG;
  const TABLE = 'buildit_requests';
  const STATUSES = ['new', 'contacted', 'won', 'lost'];
  const META = [
    { key: 'budget', label: 'Budget' },
    { key: 'plan', label: 'Plan' },
    { key: 'phone', label: 'Phone' },
  ];
  const REPLY_SUBJECT = 'Your buildIt request';
  if (!CFG || CFG.SUPABASE_URL.includes('YOUR-PROJECT')) {
    document.body.innerHTML =
      '<p style="padding:24px;font-family:sans-serif;color:#eefcf8">Open <b>supabase-config.js</b> and paste your Supabase URL and anon key first.</p>';
    return;
  }
  const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  let lastShown = [],
    requests = [],
    filter = 'all',
    openId = null;

  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    Object.assign(e, props || {});
    kids.flat().forEach((k) => e.append(k));
    return e;
  }
  const svg = (cls, d) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    n.setAttribute('viewBox', '0 0 24 24');
    n.setAttribute('aria-hidden', 'true');
    if (cls) n.setAttribute('class', cls);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    n.append(p);
    return n;
  };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const formatDate = (s) =>
    new Date(s).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  function ago(s) {
    const m = Math.round((Date.now() - new Date(s)) / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return m + ' min ago';
    const h = Math.round(m / 60);
    if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    const d = Math.round(h / 24);
    if (d < 7) return d + (d === 1 ? ' day ago' : ' days ago');
    return new Date(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  let tt;
  function toast(msg, bad, action) {
    const t = $('toast');
    t.replaceChildren(document.createTextNode(msg));
    if (action) {
      const b = el('button', { className: 'undo', type: 'button', textContent: action.label });
      b.onclick = () => {
        clearTimeout(tt);
        t.classList.remove('show');
        action.fn();
      };
      t.append(b);
    }
    t.classList.toggle('bad', !!bad);
    t.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('show'), action ? 6000 : 2800);
  }
  const copy = (text) =>
    navigator.clipboard.writeText(text).then(
      () => toast('Copied'),
      () => toast('Could not copy', true),
    );
  async function setStatus(r, s) {
    const { data, error } = await sb.from(TABLE).update({ status: s }).eq('id', r.id).select().single();
    if (error) return toast(error.message, true);
    Object.assign(r, data);
    draw();
    toast('Marked as ' + s);
  }

  function showLogin() {
    $('app').hidden = true;
    $('login-page').hidden = false;
  }

  $('login-go').onclick = async () => {
    $('login-error').textContent = '';
    const btn = $('login-go');
    btn.disabled = true;
    btn.textContent = 'Logging in…';
    const { error } = await sb.auth.signInWithPassword({
      email: $('em').value.trim(),
      password: $('pw').value,
    });
    btn.disabled = false;
    btn.textContent = 'Log in';
    if (error) {
      $('login-error').textContent = error.message;
      return;
    }
    try {
      localStorage.setItem('bi_admin_em', $('em').value.trim());
    } catch (_) {}
    $('pw').value = '';
    load();
  };
  try {
    $('em').value = localStorage.getItem('bi_admin_em') || '';
  } catch (_) {}
  $('pw').onkeydown = (e) => {
    if (e.key === 'Enter') $('login-go').click();
  };
  $('em').onkeydown = (e) => {
    if (e.key === 'Enter') $('pw').focus();
  };
  $('logout').onclick = async () => {
    await sb.auth.signOut();
    requests = [];
    showLogin();
  };
  $('search').oninput = draw;
  $('sort').oninput = draw;
  $('export').onclick = exportCsv;

  async function load() {
    const { data: s } = await sb.auth.getSession();
    if (!s.session) return showLogin();
    if (s.session.user.email !== CFG.ADMIN_EMAIL) {
      $('login-error').textContent = 'This account is not the admin.';
      return showLogin();
    }
    const { data, error } = await sb.from(TABLE).select('*').order('created_at', { ascending: false });
    if (error) {
      toast(error.message, true);
      return showLogin();
    }
    requests = data;
    $('login-page').hidden = true;
    $('app').hidden = false;
    const n = requests.filter((r) => r.status === 'new').length;
    document.title = (n ? '(' + n + ') ' : '') + 'buildIt admin – requests';
    draw();
  }

  function draw() {
    const count = (s) => requests.filter((r) => r.status === s).length;

    const stats = $('stats');
    stats.replaceChildren();
    [
      ['Total', requests.length, ''],
      ...STATUSES.map((s) => [cap(s), count(s), 's-' + s]),
      ['This week', requests.filter((r) => Date.now() - new Date(r.created_at) < 6048e5).length, 's-week'],
    ].forEach(
      ([label, n, cls]) =>
        stats.append(
          el(
            'div',
            { className: 'stat ' + cls },
            el('strong', { textContent: n }),
            el('span', { textContent: label }),
          ),
        ),
    );

    const tabs = $('tabs');
    tabs.replaceChildren();
    ['all', ...STATUSES].forEach((t) => {
      const b = el(
        'button',
        { className: 'tab' },
        cap(t),
        el('i', { textContent: t === 'all' ? requests.length : count(t) }),
      );
      b.setAttribute('aria-pressed', filter === t);
      b.onclick = () => {
        filter = t;
        draw();
      };
      tabs.append(b);
    });

    const q = $('search').value.toLowerCase().trim();
    const shown = requests.filter(
      (r) =>
        (filter === 'all' || r.status === filter) &&
        (!q || [r.name, r.email, r.phone, r.message, r.plan].join(' ').toLowerCase().includes(q)),
    );

    const by = $('sort').value;
    shown.sort(
      by === 'old'
        ? (a, b) => new Date(a.created_at) - new Date(b.created_at)
        : by === 'name'
          ? (a, b) => String(a.name).localeCompare(String(b.name))
          : (a, b) => new Date(b.created_at) - new Date(a.created_at),
    );
    lastShown = shown;
    const list = $('list');
    list.replaceChildren();
    if (!shown.length) {
      list.append(
        el(
          'div',
          { className: 'empty' },
          el('b', { textContent: requests.length ? 'No requests match' : 'No requests yet' }),
          requests.length
            ? 'Try another tab or clear the search.'
            : 'They will appear here as soon as someone uses the contact form.',
        ),
      );
      return;
    }
    shown.forEach((r) => list.append(card(r)));
  }

  function card(r) {
    const open = openId === r.id;
    const item = el('div', {
      className: 'item' + (open ? ' open' : '') + (r.status === 'new' ? ' is-new' : ''),
    });
    const row = el(
      'button',
      { className: 'row' },
      el('div', { className: 'avatar', textContent: (r.name || '?').trim().charAt(0).toUpperCase() }),
      el(
        'div',
        {},
        el('strong', { textContent: r.name }),
        el('small', { textContent: ago(r.created_at), title: formatDate(r.created_at) }),
      ),
      el(
        'div',
        { className: 'c-contact' },
        el('span', { className: 'em', textContent: r.email }),
        el('small', { textContent: r.phone || 'No phone' }),
      ),
      el('div', { className: 'bud', textContent: r.budget || 'No budget' }),
      el('span', { className: 'pill ' + r.status, textContent: cap(r.status) }),
      svg('chev', 'M6 9l6 6 6-6'),
    );
    row.setAttribute('aria-expanded', open);
    row.onclick = () => {
      openId = open ? null : r.id;
      draw();
    };

    const status = el('select');
    status.setAttribute('aria-label', 'Status');
    STATUSES.forEach((s) =>
      status.append(el('option', { value: s, textContent: cap(s), selected: s === r.status })),
    );
    const note = el('textarea', {
      rows: 3,
      value: r.note || '',
      placeholder: 'Private note (only you see this)',
    });
    note.setAttribute('aria-label', 'Private note');

    const save = el('button', { className: 'btn', textContent: 'Save changes' });
    save.onclick = async () => {
      save.disabled = true;
      const { data, error } = await sb
        .from(TABLE)
        .update({ status: status.value, note: note.value })
        .eq('id', r.id)
        .select()
        .single();
      if (error) {
        save.disabled = false;
        return toast(error.message, true);
      }
      Object.assign(r, data);
      draw();
      toast('Saved');
    };
    const del = el('button', { className: 'btn danger', textContent: 'Delete' });
    del.onclick = () => {
      const keep = requests;
      requests = requests.filter((x) => x.id !== r.id);
      openId = null;
      draw();
      let undone = false;
      toast('Request deleted', false, {
        label: 'Undo',
        fn: () => {
          undone = true;
          requests = keep;
          draw();
        },
      });
      setTimeout(async () => {
        if (undone) return;
        const { error } = await sb.from(TABLE).delete().eq('id', r.id);
        if (error) {
          requests = keep;
          draw();
          toast(error.message, true);
        }
      }, 6200);
    };

    const reply = el('a', {
      className: 'btn ghost',
      textContent: 'Reply by email',
      href:
        'mailto:' +
        encodeURIComponent(r.email).replace('%40', '@') +
        '?subject=' +
        encodeURIComponent(REPLY_SUBJECT),
    });
    const actions = el('div', { className: 'acts' }, status, save, reply);
    let digits = (r.phone || '').replace(/[^0-9]/g, '');
    if (/^01\d{9}$/.test(digits)) digits = '2' + digits; // Egyptian mobile: add the country code
    if (digits)
      actions.append(
        el('a', {
          className: 'btn ghost',
          textContent: 'WhatsApp',
          href: 'https://wa.me/' + digits,
          target: '_blank',
          rel: 'noopener',
        }),
        el('a', { className: 'btn ghost', textContent: 'Call', href: 'tel:+' + digits }),
      );
    actions.append(
      el('button', { className: 'btn ghost', type: 'button', textContent: 'Copy email', onclick: () => copy(r.email) }),
    );
    if (r.phone)
      actions.append(
        el('button', { className: 'btn ghost', type: 'button', textContent: 'Copy phone', onclick: () => copy(r.phone) }),
      );
    actions.append(del);
    const quick = el(
      'div',
      { className: 'quick' },
      el('span', { textContent: 'Mark as' }),
      STATUSES.filter((x) => x !== r.status).map((x) => {
        const b = el('button', { className: 'chip ' + x, type: 'button', textContent: cap(x) });
        b.onclick = () => setStatus(r, x);
        return b;
      }),
    );

    const metaRows = [
      { label: 'Received', value: formatDate(r.created_at) },
      ...META.map((f) => ({ label: f.label, value: r[f.key] || 'Not given' })),
    ];
    const meta = el(
      'dl',
      { className: 'meta' },
      metaRows.map((f) =>
        el('div', {}, el('dt', { textContent: f.label }), el('dd', { textContent: f.value })),
      ),
    );

    item.append(
      row,
      el(
        'div',
        { className: 'detail' },
        el(
          'div',
          { className: 'detail-grid' },
          el(
            'div',
            {},
            el('h3', { textContent: 'Message' }),
            el('p', { className: 'msg', textContent: r.message }),
          ),
          el(
            'div',
            {},
            el('h3', { textContent: 'Details' }),
            meta,
            el('div', { className: 'note' }, el('h3', { textContent: 'Note' }), note),
          ),
        ),
        quick,
        actions,
      ),
    );
    return item;
  }

  function exportCsv() {
    const cols = ['created_at', 'status', 'name', 'email', 'phone', 'budget', 'plan', 'message', 'note'];
    const cell = (v) => {
      v = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    };
    const csv =
      '\ufeff' + [cols.join(','), ...lastShown.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n');
    const a = el('a', {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'buildit-requests.csv',
    });
    a.click();
    URL.revokeObjectURL(a.href);
    toast('CSV downloaded (' + lastShown.length + ')');
  }

  // live updates + load on open (skipped while you are typing a note, so nothing is lost)
  sb.channel('req')
    .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, () => {
      const a = document.activeElement;
      if (a && a.tagName === 'TEXTAREA' && $('list').contains(a)) return;
      load();
    })
    .subscribe();
  load();
})();
