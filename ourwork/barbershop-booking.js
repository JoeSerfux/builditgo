(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const barbers = [
    ['Karim', 'Fades and classic cuts'],
    ['Omar', 'Beards and shaves'],
    ['Youssef', 'Kids and styling'],
  ];
  const svcs = [
    ['Haircut', '30 min', 12],
    ['Beard trim', '20 min', 8],
    ['Haircut and beard', '45 min', 18],
    ['Kids cut', '25 min', 9],
  ];
  const times = [];
  for (let m = 11 * 60; m <= 19 * 60 + 30; m += 30) {
    const h = Math.floor(m / 60),
      mm = m % 60;
    times.push((h > 12 ? h - 12 : h) + ':' + (mm ? '30' : '00') + (h >= 12 ? ' PM' : ' AM'));
  }
  const st = { b: null, s: null, d: null, t: null };
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  const fmt = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const taken = (d, b, i) => (((d.getDate() * 31 + b * 17 + i * 13) * 2654435761) >>> 0) % 100 < 38;
  const mk = (box, items, fn, html) =>
    items.forEach((x, i) => {
      const e = document.createElement('button');
      e.type = 'button';
      e.className = 'opt';
      e.setAttribute('aria-pressed', 'false');
      e.innerHTML = html(x, i);
      e.onclick = () => {
        fn(i);
        [...box.children].forEach((c, k) => c.setAttribute('aria-pressed', k === i));
      };
      box.appendChild(e);
    });
  mk(
    $('barber'),
    barbers,
    (i) => {
      st.b = i;
      st.t = null;
      slots();
      upd();
    },
    (x) =>
      '<span class="who"><span class="av">' +
      x[0][0] +
      '</span><span>' +
      x[0] +
      '<small>' +
      x[1] +
      '</small></span></span>',
  );
  mk(
    $('svc'),
    svcs,
    (i) => {
      st.s = i;
      upd();
    },
    (x) => x[0] + '<small>' + x[1] + ' · $' + x[2] + '</small>',
  );
  mk(
    $('days'),
    days,
    (i) => {
      st.d = i;
      st.t = null;
      slots();
      upd();
    },
    (d) =>
      '<small>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b>',
  );
  [...$('days').children].forEach((c, i) => {
    if (days[i].getDay() === 0) {
      c.disabled = true;
      c.title = 'Closed on Sunday';
    }
  });
  function slots() {
    const box = $('slots');
    box.innerHTML = '';
    if (st.b === null || st.d === null) {
      box.innerHTML = '<span class="empty">Pick a barber and a day to see free times.</span>';
      return;
    }
    times.forEach((t, i) => {
      const e = document.createElement('button');
      e.type = 'button';
      e.className = 'opt';
      e.textContent = t;
      e.setAttribute('aria-pressed', 'false');
      if (taken(days[st.d], st.b, i) || window.atTime(days[st.d], t) < new Date()) {
        e.disabled = true;
        e.title = 'Not available';
      }
      e.onclick = () => {
        st.t = t;
        [...box.children].forEach((c) => c.setAttribute('aria-pressed', c === e));
        upd();
      };
      box.appendChild(e);
    });
  }
  function upd() {
    $('r-b').textContent = st.b === null ? 'Not chosen' : barbers[st.b][0];
    $('r-s').textContent = st.s === null ? 'Not chosen' : svcs[st.s][0];
    $('r-t').textContent = st.d === null || !st.t ? 'Not chosen' : fmt(days[st.d]) + ', ' + st.t;
    $('r-p').textContent = '$' + (st.s === null ? 0 : svcs[st.s][2]);
    $('err').textContent = '';
  }
  let booked = null;
  $('go').onclick = () => {
    const n = $('nm').value.trim(),
      p = $('ph').value.trim();
    if (st.b === null || st.s === null || st.d === null || !st.t)
      return ($('err').textContent = 'Please choose a barber, a service, a day and a time.');
    if (!n) return ($('err').textContent = 'Please add your name.');
    if (!/^[+0-9 ()\-]{6,25}$/.test(p)) return ($('err').textContent = 'Please add a valid phone number.');
    $('d-line').textContent =
      n.split(' ')[0] +
      ', ' +
      barbers[st.b][0] +
      ' is expecting you on ' +
      fmt(days[st.d]) +
      ' at ' +
      st.t +
      '.';
    booked = { title: svcs[st.s][0] + ' with ' + barbers[st.b][0], start: window.atTime(days[st.d], st.t), mins: parseInt(svcs[st.s][1], 10) };
    $('box').hidden = true;
    $('done').hidden = false;
    window.toast('Booking confirmed ✓');
  };
  $('again').onclick = () => {
    st.b = st.s = st.d = st.t = null;
    document.querySelectorAll('.opt').forEach((c) => c.setAttribute('aria-pressed', 'false'));
    $('nm').value = $('ph').value = '';
    slots();
    upd();
    $('done').hidden = true;
    $('box').hidden = false;
  };
  $('cal').onclick = () => booked && window.addCal(booked.title, booked.start, booked.mins);

  // tap a price to start booking it
  document.querySelectorAll('.prices > div').forEach((row, i) => {
    if (i >= svcs.length) return;
    row.dataset.pick = '';
    row.tabIndex = 0;
    row.setAttribute('role', 'button');
    const go = () => {
      $('svc').children[i].click();
      $('book').scrollIntoView({ behavior: 'smooth' });
    };
    row.onclick = go;
    row.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go());
  });

  $('next').onclick = () => {
    if (st.b === null) $('barber').children[0].click();
    for (let d = 0; d < days.length; d++) {
      if (days[d].getDay() === 0) continue;
      $('days').children[d].click();
      const free = [...$('slots').children].find((c) => !c.disabled);
      if (free) {
        free.click();
        window.toast('Next free: ' + fmt(days[d]) + ', ' + free.textContent);
        return;
      }
    }
    window.toast('No free times this week. Try another barber.');
  };
  upd();
})();