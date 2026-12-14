(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const label = { transit: 'In transit', late: 'Delayed', done: 'Delivered', wait: 'Waiting' };
  const ship = [
    { id: 'RL-4821', c: 'Nile Pharma', a: 'Main hub', b: 'Alexandria', d: 'Omar K.', p: 72, s: 'transit' },
    { id: 'RL-4822', c: 'Delta Foods', a: 'Main hub', b: 'Suez', d: 'Hany S.', p: 45, s: 'transit' },
    { id: 'RL-4823', c: 'Cairo Textiles', a: 'Cairo East', b: 'Giza', d: 'Salma R.', p: 88, s: 'transit' },
    { id: 'RL-4824', c: 'Orbit Retail', a: 'Port', b: 'Giza', d: 'Youssef A.', p: 30, s: 'late' },
    { id: 'RL-4825', c: 'Sunrise Hotels', a: 'Main hub', b: 'Cairo East', d: 'Mona T.', p: 100, s: 'done' },
    { id: 'RL-4826', c: 'Alex Electronics', a: 'Alexandria', b: 'Suez', d: 'Karim F.', p: 100, s: 'done' },
    { id: 'RL-4827', c: 'Green Grocers', a: 'Giza', b: 'Main hub', d: 'Nour E.', p: 0, s: 'wait' },
    { id: 'RL-4828', c: 'Pharaoh Furniture', a: 'Main hub', b: 'Giza', d: 'Omar K.', p: 58, s: 'late' },
    {
      id: 'RL-4829',
      c: 'Bluewave Café',
      a: 'Cairo East',
      b: 'Alexandria',
      d: 'Hany S.',
      p: 64,
      s: 'transit',
    },
    { id: 'RL-4830', c: 'Studio Nine', a: 'Suez', b: 'Port', d: 'Salma R.', p: 100, s: 'done' },
    { id: 'RL-4831', c: 'Tahrir Books', a: 'Main hub', b: 'Cairo East', d: 'Mona T.', p: 0, s: 'wait' },
    { id: 'RL-4832', c: 'Oasis Cosmetics', a: 'Giza', b: 'Suez', d: 'Karim F.', p: 22, s: 'transit' },
  ];
  const drivers = [
    ['Omar K.', 'OK', 'On route to Alexandria'],
    ['Hany S.', 'HS', 'On route to Suez'],
    ['Salma R.', 'SR', 'Delivering in Giza'],
    ['Youssef A.', 'YA', 'Delayed: traffic at Port'],
    ['Mona T.', 'MT', 'Back at hub'],
  ];

  // ----- map trucks: follow the route paths using SVG animateMotion -----
  const NS = 'http://www.w3.org/2000/svg';
  [
    ['r1', 16, 0, false],
    ['r2', 22, -6, false],
    ['r3', 10, -3, false],
    ['r4', 12, -8, true],
    ['r5', 11, -2, false],
    ['r1', 19, -11, false],
  ].forEach(([r, dur, begin, late]) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', 9);
    c.setAttribute('class', 'truck' + (late ? ' late' : ''));
    const m = document.createElementNS(NS, 'animateMotion');
    m.setAttribute('dur', dur + 's');
    m.setAttribute('begin', begin + 's');
    m.setAttribute('repeatCount', 'indefinite');
    const mp = document.createElementNS(NS, 'mpath');
    mp.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#' + r);
    mp.setAttribute('href', '#' + r);
    m.appendChild(mp);
    c.appendChild(m);
    $('trucks').appendChild(c);
  });

  // ----- KPIs -----
  function kpis() {
    const n = (s) => ship.filter((x) => x.s === s).length;
    $('k-active').textContent = n('transit') + n('late') + 37;
    $('k-done').textContent = n('done') + 41;
    $('k-late').textContent = n('late');
    $('k-late-n').textContent = n('late') ? 'Needs attention' : 'All on time';
    $('k-drv').textContent = 9;
  }

  // ----- weekly bars + ring -----
  const week = [
    ['Sat', 58],
    ['Sun', 64],
    ['Mon', 72],
    ['Tue', 69],
    ['Wed', 81],
    ['Thu', 77],
    ['Fri', 49],
  ];
  const max = Math.max(...week.map((w) => w[1]));
  week.forEach((w, i) => {
    const d = document.createElement('div');
    if (i === 4) d.className = 'today';
    d.innerHTML = '<i data-h="' + Math.round((w[1] / max) * 100) + '"><b>' + w[1] + '</b></i>' + w[0];
    $('bars').appendChild(d);
  });
  requestAnimationFrame(() =>
    setTimeout(() => {
      document.querySelectorAll('.bars i').forEach((i) => {
        i.style.height = i.dataset.h * 0.78 + '%';
      });
      let v = 0;
      const t = setInterval(() => {
        v += 2;
        $('ring').style.setProperty('--v', v);
        $('ringv').textContent = v + '%';
        if (v >= 94) clearInterval(t);
      }, 20);
    }, 400),
  );

  // ----- shipments table -----
  let filter = 'all',
    query = '',
    selected = null,
    order = '';
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function drawTable() {
    const rows = ship.filter(
      (s) =>
        (filter === 'all' || s.s === filter) && (s.id + s.c + s.a + s.b + s.d).toLowerCase().includes(query),
    );
    if (order) rows.sort((a, b) => (order === 'p' ? b.p - a.p : a[order].localeCompare(b[order])));
    else rows.sort((a, b) => b.id.localeCompare(a.id));
    const tb = $('tb');
    tb.innerHTML = '';
    if (!rows.length) {
      tb.innerHTML = '<tr><td colspan="5" class="none">No shipments match.</td></tr>';
      return;
    }
    rows.forEach((s, i) => {
      const tr = document.createElement('tr');
      tr.style.animationDelay = i * 0.04 + 's';
      if (selected === s.id) tr.className = 'sel';
      tr.innerHTML =
        '<td><b>' +
        s.id +
        '</b><small>' +
        esc(s.c) +
        '</small></td><td>' +
        s.a +
        ' → ' +
        s.b +
        '</td><td>' +
        s.d +
        '</td><td><div class="prog"><i style="width:' +
        s.p +
        '%"></i></div></td><td><span class="st ' +
        s.s +
        '">' +
        label[s.s] +
        '</span></td>';
      tr.onclick = () => {
        selected = selected === s.id ? null : s.id;
        drawTable();
        drawDetail();
      };
      tb.appendChild(tr);
    });
  }
  function drawDetail() {
    const box = $('detail');
    box.innerHTML = '';
    const s = ship.find((x) => x.id === selected);
    if (!s) return;
    const stage = s.s === 'done' ? 4 : s.s === 'wait' ? 1 : s.p > 60 ? 3 : 2;
    const names = ['Order placed', 'Picked up', 'On the road', 'Delivered'];
    const d = document.createElement('div');
    d.className = 'detail';
    d.innerHTML =
      '<h4>' +
      s.id +
      ' · ' +
      esc(s.c) +
      '</h4><div class="track">' +
      names.map((n, i) => '<div class="' + (i < stage ? 'on' : '') + '">' + n + '</div>').join('') +
      '</div>' +
      '<p style="margin:14px 0 0;color:var(--muted);font-size:15px">' +
      s.a +
      ' → ' +
      s.b +
      ' · Driver ' +
      s.d +
      ' · ' +
      s.p +
      '% of the route done' +
      (s.s === 'late'
        ? ' · <b style="color:#d6454a;font-weight:500">Delayed, customer has been notified</b>'
        : '') +
      '</p>';
    if (s.s !== 'done') {
      const done = document.createElement('button');
      done.type = 'button';
      done.className = 'btn';
      done.style.marginTop = '14px';
      done.textContent = 'Mark as delivered';
      done.onclick = () => {
        s.p = 100;
        s.s = 'done';
        kpis();
        drawTable();
        drawDetail();
        window.toast(s.id + ' marked as delivered ✓');
      };
      d.appendChild(done);
    }
    box.appendChild(d);
  }
  $('order').onchange = () => {
    order = $('order').value;
    drawTable();
  };
  $('csv').onclick = () => {
    const cell = (v) => {
      v = String(v);
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    };
    const lines = [['ID', 'Customer', 'From', 'To', 'Driver', 'Progress %', 'Status']]
      .concat(ship.map((s) => [s.id, s.c, s.a, s.b, s.d, s.p, label[s.s]]))
      .map((r) => r.map(cell).join(','));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }));
    a.download = 'shipments.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.toast('CSV downloaded');
  };
  let nextId = 4833;
  $('new').onclick = () => {
    $('ns-err').textContent = '';
    $('ns').showModal();
  };
  $('ns-x').onclick = () => $('ns').close();
  $('ns-form').onsubmit = (e) => {
    e.preventDefault();
    const c = $('ns-c').value.trim();
    if (!c) return ($('ns-err').textContent = 'Please add the customer name.');
    if ($('ns-a').value === $('ns-b').value) return ($('ns-err').textContent = 'Pick two different places.');
    const s = { id: 'RL-' + nextId++, c, a: $('ns-a').value, b: $('ns-b').value, d: $('ns-d').value, p: 0, s: 'wait' };
    ship.push(s);
    $('ns').close();
    $('ns-form').reset();
    kpis();
    drawTable();
    window.toast(s.id + ' created');
    setTimeout(() => {
      if (s.s !== 'wait') return;
      s.s = 'transit';
      s.p = 3;
      kpis();
      drawTable();
      drawDetail();
      window.toast(s.id + ' picked up by ' + s.d);
    }, 5000);
  };
  $('q').oninput = (e) => {
    query = e.target.value.trim().toLowerCase();
    drawTable();
  };
  document.querySelectorAll('.pill[data-f]').forEach(
    (p) =>
      (p.onclick = () => {
        filter = p.dataset.f;
        document.querySelectorAll('.pill[data-f]').forEach((o) => o.setAttribute('aria-pressed', o === p));
        drawTable();
      }),
  );

  // ----- drivers -----
  drivers.forEach((d) => {
    const e = document.createElement('div');
    e.className = 'drv';
    e.innerHTML =
      '<i>' +
      d[1] +
      '</i><div>' +
      d[0] +
      '<small>' +
      d[2] +
      '</small></div><span class="st ' +
      (d[2].startsWith('Delayed') ? 'late' : d[2].startsWith('Back') ? 'wait' : 'transit') +
      '">' +
      (d[2].startsWith('Delayed') ? 'Delayed' : d[2].startsWith('Back') ? 'Idle' : 'Driving') +
      '</span>';
    $('drv').appendChild(e);
  });

  // ----- live activity feed -----
  const events = [
    ['ok', 'RL-4823 reached Giza', 'Omar K. · customer notified'],
    ['warn', 'RL-4824 delayed by 25 min', 'Traffic near the port · customer notified'],
    ['ok', 'RL-4825 delivered', 'Signed by reception'],
    ['', 'RL-4827 assigned to Nour E.', 'Pickup at 2:30 PM'],
    ['ok', 'RL-4830 delivered', 'Photo proof saved'],
    ['', 'New order RL-4833 received', 'Auto-assigned to the nearest driver'],
    ['warn', 'RL-4828 running late', 'Reroute suggested, dispatcher alerted'],
    ['ok', 'Invoice for RL-4826 sent', 'Sent automatically'],
  ];
  let ei = 0;
  function pushEvent() {
    const e = events[ei++ % events.length],
      li = document.createElement('li');
    if (e[0]) li.className = e[0];
    li.innerHTML = '<i></i><div>' + e[1] + '<small>' + e[2] + ' · just now</small></div>';
    const f = $('feed');
    f.insertBefore(li, f.firstChild);
    while (f.children.length > 5) f.removeChild(f.lastChild);
  }
  for (let i = 0; i < 4; i++) pushEvent();
  if (!window.isPreview) setInterval(pushEvent, 4500);

  // ----- small live changes: progress creeps forward, clock ticks -----
  if (!window.isPreview) setInterval(() => {
    ship.forEach((s) => {
      if (s.s === 'transit' || s.s === 'late') {
        s.p = Math.min(100, s.p + 1);
        if (s.p === 100) s.s = 'done';
      }
    });
    kpis();
    drawTable();
    drawDetail();
  }, 6000);
  const tick = () => {
    $('clock').textContent =
      'Live · ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 15000);

  if (window.isPreview) $('trucks').ownerSVGElement.pauseAnimations();
  kpis();
  drawTable();
  document.querySelectorAll('.kpi strong').forEach((el) => {
    const to = +el.textContent;
    el.dataset.count = to;
    el.textContent = '0';
  });
})();