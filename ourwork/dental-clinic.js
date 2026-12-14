(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const services = [
    { n: 'Check-up', t: '30 min', p: 40 },
    { n: 'Cleaning', t: '45 min', p: 55 },
    { n: 'Whitening', t: '60 min', p: 120 },
    { n: 'Filling', t: '45 min', p: 60 },
    { n: 'Braces consult', t: '30 min', p: 30 },
    { n: 'Kids visit', t: '30 min', p: 35 },
  ];
  const times = [
    '9:00 AM',
    '9:45 AM',
    '10:30 AM',
    '11:15 AM',
    '12:00 PM',
    '1:30 PM',
    '2:15 PM',
    '3:00 PM',
    '3:45 PM',
    '4:30 PM',
    '5:15 PM',
    '6:00 PM',
  ];
  const st = { svc: null, day: null, time: null };

  // next 7 days (Friday is closed)
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  const dn = (d) => d.toLocaleDateString('en-US', { weekday: 'short' });
  const dl = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  // the same date always shows the same taken slots
  const taken = (d, ti) => {
    const s = d.getDate() * 31 + d.getMonth() * 7 + ti * 13;
    return ((s * 2654435761) >>> 0) % 100 < 34;
  };

  services.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = s.n + '<small>' + s.t + ' · from $' + s.p + '</small>';
    b.onclick = () => {
      st.svc = i;
      Array.from($('svc').children).forEach((c, k) => c.setAttribute('aria-pressed', k === i));
      update();
    };
    $('svc').appendChild(b);
  });
  days.forEach((d, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt day';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<small>' + dn(d) + '</small><b>' + d.getDate() + '</b>';
    if (d.getDay() === 5) {
      b.disabled = true;
      b.title = 'Closed on Fridays';
    }
    b.onclick = () => {
      st.day = i;
      st.time = null;
      Array.from($('days').children).forEach((c, k) => c.setAttribute('aria-pressed', k === i));
      drawSlots();
      update();
    };
    $('days').appendChild(b);
  });
  function drawSlots() {
    const box = $('slots');
    box.innerHTML = '';
    if (st.day === null) {
      box.innerHTML = '<span class="empty">Pick a day to see free times.</span>';
      return;
    }
    times.forEach((t, ti) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt slot';
      b.textContent = t;
      b.setAttribute('aria-pressed', 'false');
      if (taken(days[st.day], ti) || window.atTime(days[st.day], t) < new Date()) {
        b.disabled = true;
        b.title = 'Not available';
      }
      b.onclick = () => {
        st.time = t;
        Array.from(box.children).forEach((c) => c.setAttribute('aria-pressed', c === b));
        update();
      };
      box.appendChild(b);
    });
  }
  function update() {
    $('r-svc').textContent = st.svc === null ? 'Not chosen' : services[st.svc].n;
    $('r-day').textContent = st.day === null ? 'Not chosen' : dl(days[st.day]);
    $('r-time').textContent = st.time || 'Not chosen';
    $('r-price').textContent = st.svc === null ? '$0' : 'from $' + services[st.svc].p;
    $('s1').className = st.svc !== null ? 'on' : '';
    $('s2').className = st.day !== null ? 'on' : '';
    $('s3').className = st.time ? 'on' : '';
    $('s1').className = 'on'; // first bar always lit as a start marker
    $('err').textContent = '';
  }
  let booked = null;
  $('confirm').onclick = () => {
    const name = $('nm').value.trim(),
      phone = $('ph').value.trim();
    if (st.svc === null || st.day === null || !st.time)
      return ($('err').textContent = 'Please choose a treatment, a day, and a time.');
    if (!name) return ($('err').textContent = 'Please add your name.');
    if (!/^[+0-9 ()\-]{6,25}$/.test(phone))
      return ($('err').textContent = 'Please add a valid phone number.');
    $('d-line').textContent =
      name.split(' ')[0] +
      ', see you on ' +
      dl(days[st.day]) +
      ' at ' +
      st.time +
      ' for your ' +
      services[st.svc].n.toLowerCase() +
      '.';
    booked = { title: 'Dental: ' + services[st.svc].n, start: window.atTime(days[st.day], st.time), mins: parseInt(services[st.svc].t, 10) };
    $('sumbox').hidden = true;
    $('done').hidden = false;
    window.toast('Appointment confirmed ✓');
  };
  $('again').onclick = () => {
    st.svc = st.day = st.time = null;
    document
      .querySelectorAll('#svc .opt, #days .opt')
      .forEach((c) => c.setAttribute('aria-pressed', 'false'));
    $('nm').value = $('ph').value = '';
    drawSlots();
    update();
    $('done').hidden = true;
    $('sumbox').hidden = false;
  };
  $('cal').onclick = () => booked && window.addCal(booked.title, booked.start, booked.mins);

  // tap a treatment card to start booking it
  const map = [0, 1, 2, 4, 3, 5];
  document.querySelectorAll('#treatments .card').forEach((card, i) => {
    if (map[i] === undefined) return;
    card.dataset.pick = '';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    const pr = card.querySelector('.pr');
    if (pr) pr.textContent += map[i] === 4 ? ' · book a consult →' : ' · book →';
    const go = () => {
      $('svc').children[map[i]].click();
      $('book').scrollIntoView({ behavior: 'smooth' });
    };
    card.onclick = go;
    card.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go());
  });

  $('next').onclick = () => {
    for (let d = 0; d < days.length; d++) {
      if (days[d].getDay() === 5) continue;
      $('days').children[d].click();
      const free = [...$('slots').children].find((c) => !c.disabled);
      if (free) {
        free.click();
        window.toast('Earliest free: ' + dl(days[d]) + ', ' + free.textContent);
        return;
      }
    }
    window.toast('No free times this week.');
  };
  update();
})();