(function () {
  'use strict';
  const LIVE_ORDERS = true;
  const { DEPOSIT, PAY, EGP_RATE } = window.BUILDIT_CONFIG || {};
  const SERVICES = [
    'Website',
    'Own your code',
    'Online store',
    'Booking system',
    'Discord bot',
    'Desktop program',
    'Custom system',
  ];
  const $ = (id) => document.getElementById(id);
  const money = (n) => '$' + Number(n).toLocaleString('en-US');
  const show = (id) => ['loading', 'empty', 'view', 'pay', 'done'].forEach((x) => ($(x).hidden = x !== id));
  const row = (tb, a, b, cls) => {
    const r = document.createElement('tr');
    if (cls) r.className = cls;
    const x = document.createElement('td'),
      y = document.createElement('td');
    x.textContent = a;
    y.textContent = b;
    r.append(x, y);
    tb.append(r);
  };

  if (!window.supabase || !window.BUILDIT_CONFIG) {
    $('loading').innerHTML =
      '<p class="sub">Could not load. Check your internet connection and refresh the page.</p>';
    return;
  }
  const sb = window.supabase.createClient(
    window.BUILDIT_CONFIG.SUPABASE_URL,
    window.BUILDIT_CONFIG.SUPABASE_ANON_KEY,
  );

  let order = null;
  try {
    order = JSON.parse(localStorage.getItem('bi_checkout') || 'null');
  } catch (e) {}
  if (order && (!order.t || Date.now() - order.t > 864e5)) order = null; // plans older than a day are dropped

  // ---- step 2: send the deposit and upload the screenshot ----
  async function prep(file) {
    // shrink big phone screenshots so they upload fast
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
      if (blob) return blob;
    } catch (e) {}
    return file;
  }
  async function payStep(user, id, pref) {
    show('loading');
    const [o, p] = await Promise.all([
      sb.from('buildit_orders').select('id,service,status,plan_total').eq('id', id).maybeSingle(),
      sb
        .from('buildit_payments')
        .select('id,status,reject_reason')
        .eq('order_id', id)
        .order('created_at', { ascending: false }),
    ]);
    const ord = o.data,
      pays = p.data || [];
    const info = (title, msg) => {
      $('doneTitle').textContent = title;
      $('doneMsg').textContent = msg;
      show('done');
      scrollTo(0, 0);
    };
    if (!ord) return show('empty');
    if (ord.status === 'cancelled') return info('Order cancelled', 'This order was cancelled.');
    if (ord.status !== 'pending')
      return info(
        'Payment confirmed',
        'Your payment is confirmed and your order has started. Follow it on your account page.',
      );
    if (pays[0] && pays[0].status === 'pending')
      return info(
        'Payment under review',
        'We received your screenshot. We check it by hand and start work once it is confirmed. You will see the status on your account page.',
      );

    const deposit = ord.plan_total != null ? Math.round((Number(ord.plan_total) * DEPOSIT) / 100) : null;
    $('payAmt').textContent =
      deposit != null ? money(deposit) + ' (' + DEPOSIT + '%)' : 'the ' + DEPOSIT + '% deposit';
    $('payEgp').textContent =
      deposit != null && EGP_RATE > 0
        ? 'That is about ' +
          Math.round(deposit * EGP_RATE).toLocaleString('en-US') +
          ' EGP. Send exactly this amount.'
        : 'Prices are in US dollars. Send the same value in Egyptian pounds at today’s rate. Not sure of the amount? Write to support@buildit.indevs.in first.';
    const rej = $('payRej');
    if (pays[0] && pays[0].status === 'rejected') {
      rej.hidden = false;
      rej.textContent =
        'Your last payment was not accepted' +
        (pays[0].reject_reason ? ': ' + pays[0].reject_reason : '.') +
        ' Please send a new screenshot.';
    } else rej.hidden = true;

    const radios = document.querySelectorAll('input[name=pm2]');
    radios.forEach((r) => {
      r.checked = r.value === pref;
    });
    if (![...radios].some((r) => r.checked)) radios[0].checked = true;
    const line = (lab, val) => {
      const r = document.createElement('div');
      r.className = 'r';
      const l = document.createElement('div'),
        sm = document.createElement('small'),
        b = document.createElement('b');
      sm.textContent = lab;
      b.textContent = val;
      l.append(sm, b);
      r.append(l);
      if (lab === 'Send to') {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'cp';
        c.textContent = 'Copy';
        c.onclick = () => {
          try {
            navigator.clipboard.writeText(val);
            c.textContent = 'Copied';
            setTimeout(() => (c.textContent = 'Copy'), 1500);
          } catch (e) {}
        };
        r.append(c);
      }
      return r;
    };
    const drawTo = () => {
      const m = document.querySelector('input[name=pm2]:checked').value,
        d = PAY[m],
        box = $('payTo');
      box.replaceChildren();
      if (/^PUT-/.test(d.to)) {
        box.textContent =
          'Payment details are not set yet. Please email support@buildit.indevs.in and we will send them.';
        return;
      }
      box.append(line('Send to', d.to), line('Account name', d.name));
      const h = document.createElement('small');
      h.style.color = 'var(--muted)';
      h.textContent = 'Before you send, check that the name your app shows matches the name above.';
      box.append(h);
    };
    radios.forEach((r) => (r.onchange = drawTo));
    drawTo();

    $('pFile').onchange = () => {
      const f = $('pFile').files[0],
        img = $('pPrev');
      if (f) {
        img.src = URL.createObjectURL(f);
        img.hidden = false;
      } else img.hidden = true;
    };
    $('pSend').onclick = async () => {
      const err = (t) => {
        $('pErr').textContent = t;
      };
      err('');
      const sender = $('pSender').value.trim(),
        file = $('pFile').files[0];
      if (sender.length < 2) return err('Enter the number or name you sent from.');
      if (!file) return err('Choose the screenshot of your transfer.');
      if (!/^image\/(jpeg|png|webp)$/.test(file.type))
        return err('Please use a JPG, PNG or WebP screenshot.');
      $('pSend').disabled = true;
      const lab = $('pSend').textContent;
      $('pSend').textContent = 'Uploading…';
      try {
        const blob = await prep(file);
        if (blob.size > 5 * 1024 * 1024) throw new Error('big');
        const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
        const path = user.id + '/' + id + '-' + Date.now() + '.' + ext;
        const up = await sb.storage
          .from('payment-proofs')
          .upload(path, blob, { contentType: blob.type || 'image/jpeg' });
        if (up.error) throw up.error;
        const { error } = await sb.rpc('submit_payment', {
          p_order: id,
          p_method: document.querySelector('input[name=pm2]:checked').value,
          p_sender: sender,
          p_path: path,
        });
        if (error) throw error;
      } catch (e) {
        $('pSend').disabled = false;
        $('pSend').textContent = lab;
        const t = String((e && e.message) || '');
        return err(
          t === 'big'
            ? 'That image is too big. Use a smaller screenshot.'
            : /already sent/i.test(t)
              ? 'We already have a payment for this order.'
              : /too many/i.test(t)
                ? 'Too many tries. Please wait a while.'
                : 'Could not send it. Please try again.',
        );
      }
      info(
        'Payment sent',
        'Thank you. We check each payment by hand and start work once it is confirmed. You will see the status on your account page.',
      );
    };
    show('pay');
  }

  (async function start() {
    const { data } = await sb.auth.getSession();
    const user = data.session && data.session.user;
    if (!user) {
      // not logged in: sign in, then come straight back here
      try {
        if (order) localStorage.setItem('bi_after_login', 'checkout');
      } catch (e) {}
      location.replace('account.html');
      return;
    }
    const wanted = new URLSearchParams(location.search).get('order');
    if (wanted && /^[0-9a-f-]{36}$/i.test(wanted)) return payStep(user, wanted, 'Mobile wallet');
    if (!order || !Array.isArray(order.items) || !order.items.length) {
      try {
        localStorage.removeItem('bi_after_login');
      } catch (e) {}
      return show('empty');
    }

    // prices are re-added here from the items so the numbers on screen always agree
    const items = order.items.map((x) => ({
      name: String(x.name),
      base: +x.base || 0,
      note: String(x.note || ''),
      answers: (x.answers || [])
        .slice(0, 12)
        .map((w) => ({ q: String(w.q).slice(0, 60), a: String(w.a).slice(0, 300) })),
      extras: (x.extras || []).map((e) => ({
        label: String(e.label),
        qty: +e.qty || 1,
        price: +e.price || 0,
      })),
    }));
    items.forEach((x) => {
      x.price = x.base + x.extras.reduce((t, e) => t + e.price, 0);
    });
    const total = items.reduce((t, x) => t + x.price, 0),
      deposit = Math.round((total * DEPOSIT) / 100),
      rest = total - deposit,
      CARE = 10;

    const sum = $('sum');
    items.forEach((x) => {
      row(sum, x.name, money(x.base), 'g');
      x.extras.forEach((e) =>
        row(sum, '+ ' + e.label + (e.qty > 1 ? ' x' + e.qty : ''), money(e.price), 'sb'),
      );
      x.answers.forEach((w) => row(sum, w.q + ': ' + w.a, '', 'sb'));
      if (x.note) row(sum, 'Your request: ' + x.note, '', 'sb');
    });
    $('care').checked = !!order.care;
    const due = $('due');
    function drawDue() {
      due.replaceChildren();
      row(due, 'Project total', money(total));
      row(due, 'Pay when we deliver', money(rest));
      if ($('care').checked) row(due, 'Care plan, after launch', money(CARE) + '/month');
      row(due, 'Pay now (' + DEPOSIT + '%)', money(deposit), 'big');
    }
    $('care').onchange = drawDue;
    drawDue();
    $('agreeDep').textContent = money(deposit) + ' (' + DEPOSIT + '%)';
    $('payBtn').textContent = (LIVE_ORDERS ? 'Continue to payment · ' : 'Place order for ') + money(deposit);
    $('tplNote').hidden = LIVE_ORDERS;

    const notes = {
      'Mobile wallet': 'Next you will see our wallet number. Send the deposit, then upload a screenshot.',
      InstaPay: 'Next you will see our InstaPay address. Send the deposit, then upload a screenshot.',
    };
    const pm = () => document.querySelector('input[name=pm]:checked').value;
    const drawNote = () => {
      $('pmNote').textContent = notes[pm()];
    };
    document.querySelectorAll('input[name=pm]').forEach((r) => (r.onchange = drawNote));
    drawNote();

    $('cEmail').textContent = user.email || '';
    $('cName').value = (user.user_metadata && user.user_metadata.full_name) || '';
    $('cPhone').value = (user.user_metadata && user.user_metadata.phone) || '';
    try {
      const p = await sb.from('profiles').select('full_name,phone').eq('id', user.id).maybeSingle();
      if (p.data) {
        if (p.data.full_name) $('cName').value = p.data.full_name;
        if (p.data.phone) $('cPhone').value = p.data.phone;
      }
    } catch (e) {}
    show('view');

    $('payBtn').onclick = async () => {
      const err = (t) => {
        $('err').textContent = t;
      };
      err('');
      const name = $('cName').value.trim(),
        phone = $('cPhone').value.trim();
      if (!name) return err('Enter your name.');
      if (phone && !/^[+0-9 ()\-]{6,25}$/.test(phone)) return err('Enter a valid phone number.');
      if (!$('agree').checked) return err('Please tick the box to confirm the payment terms.');
      $('payBtn').disabled = true;
      const label = $('payBtn').textContent;
      $('payBtn').textContent = 'Processing…';

      const lines = items.map(
        (x) =>
          x.name +
          ' ' +
          money(x.base) +
          (x.extras.length
            ? ' + ' +
              x.extras.map((e) => e.label + (e.qty > 1 ? ' x' + e.qty : '') + ' ' + money(e.price)).join(', ')
            : '') +
          (x.answers.length ? ' | ' + x.answers.map((w) => w.q + ': ' + w.a).join('; ') : '') +
          (x.note ? ' | Request: ' + x.note : ''),
      );
      const details = [
        lines.join('\n'),
        'Total: ' + money(total) + ' | Deposit ' + DEPOSIT + '%: ' + money(deposit),
        $('care').checked ? 'Care plan: ' + money(CARE) + '/month' : '',
        'Pay with: ' + pm(),
        'Name: ' + name,
        'Contact: ' + user.email + (phone ? ' / ' + phone : ''),
        $('cNotes').value.trim() ? 'Notes: ' + $('cNotes').value.trim() : '',
      ]
        .filter(Boolean)
        .join('\n');

      let placedId = null;
      try {
        if (LIVE_ORDERS) {
          const first = items.find((x) => SERVICES.indexOf(x.name) > -1);
          const { data: newId, error } = await sb.rpc('place_order', {
            p_service: first ? first.name : 'Something else',
            p_details: details.slice(0, 2000),
            p_budget: money(total),
            p_total: total,
          });
          if (error) throw error;
          placedId = newId;
        } else {
          await new Promise((r) => setTimeout(r, 700));
          console.log('Order (template mode, not saved):\n' + details);
        }
      } catch (e) {
        $('payBtn').disabled = false;
        $('payBtn').textContent = label;
        return err(
          /too many/i.test(e.message || '')
            ? 'Too many orders in a short time. Try again later.'
            : 'Could not place the order. Please try again.',
        );
      }
      try {
        localStorage.removeItem('bi_checkout');
        localStorage.removeItem('bi_after_login');
      } catch (e) {}
      if (LIVE_ORDERS && placedId) {
        try {
          history.replaceState(null, '', 'checkout.html?order=' + placedId);
        } catch (e) {}
        return payStep(user, placedId, pm());
      }
      $('doneMsg').textContent = LIVE_ORDERS
        ? 'Thank you, ' + name + '. We will confirm your payment and email you the next step.'
        : 'Thank you, ' + name + '. This was a test, so nothing was saved or charged.';
      show('done');
      scrollTo(0, 0);
    };
  })();
})();
