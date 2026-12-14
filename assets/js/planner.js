try {
  localStorage.getItem('x');
} catch (e) {
  window.localStorage = { getItem: () => null, setItem: () => {} };
}
/* Planner and contact form.
   Words and prices are in site-content.js.
   1. the "Plan your build" price calculator
   2. sending the contact form to the Supabase "submit-request" function */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const data = window.SITE_DATA;
  const planner = data.planner,
    form = data.form;

  /* ---------- 1. Price calculator ---------- */
  const parts = planner.parts;
  const chosen = new Set();
  // st[i] = what the customer picked for service i
  const st = parts.map((p) => {
    const s = { pick: {}, on: {}, qty: {}, ans: {}, note: '' };
    p.groups.forEach((g) => {
      if (g.kind === 'choice') s.pick[g.id] = 0;
    });
    return s;
  });
  const money = (n) => planner.currency + Number(n).toLocaleString('en-US');
  const field = (name) => document.querySelector('[data-field="' + name + '"]');
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const K = (g, o) => g.id + '.' + o.id;
  const refs = [];

  // priced lines for one service (choices that cost something, switched-on add-ons, quantities)
  function extrasOf(i) {
    const p = parts[i],
      s = st[i],
      out = [];
    p.groups.forEach((g) => {
      if (g.kind === 'choice') {
        const o = g.options[s.pick[g.id]];
        if (o && o.price > 0) out.push({ label: g.title + ': ' + o.label, qty: 1, price: o.price });
      } else if (g.kind === 'toggle')
        g.options.forEach((o) => {
          if (s.on[K(g, o)]) out.push({ label: o.label, qty: 1, price: o.price });
        });
      else
        g.options.forEach((o) => {
          const q = s.qty[K(g, o)] || 0;
          if (q) out.push({ label: o.label, qty: q, price: o.price * q });
        });
    });
    return out;
  }
  // unpriced details: included choices and the answers to the questions
  function answersOf(i) {
    const p = parts[i],
      s = st[i],
      out = [];
    p.groups.forEach((g) => {
      if (g.kind === 'choice') {
        const o = g.options[s.pick[g.id]];
        if (o && !o.price) out.push({ q: g.title, a: o.label });
      }
    });
    p.questions.forEach((q) => {
      const v = (s.ans[q.id] || '').trim();
      if (v) out.push({ q: q.short, a: v });
    });
    return out;
  }
  const partPrice = (i) => parts[i].price + extrasOf(i).reduce((t, e) => t + e.price, 0);

  // Everything the checkout needs: exact prices, deposit, optional Care plan
  function plan() {
    const items = parts
      .map((p, i) => i)
      .filter((i) => chosen.has(i))
      .map((i) => ({
        name: parts[i].name,
        base: parts[i].price,
        price: partPrice(i),
        weeks: parts[i].weeks,
        note: (st[i].note || '').trim(),
        extras: extrasOf(i),
        answers: answersOf(i),
      }));
    const total = items.reduce((t, x) => t + x.price, 0);
    const deposit = Math.round((total * planner.deposit) / 100);
    return {
      items,
      total,
      deposit,
      rest: total - deposit,
      care: $('care').checked,
      carePrice: planner.care.price,
      depositPercent: planner.deposit,
      weeks: items.reduce((t, x) => t + x.weeks, 0),
    };
  }
  window.biPlan = plan;

  function row(cls, l, r) {
    const d = el('div', cls);
    d.append(el('span', '', l), el('span', '', r));
    return d;
  }

  function draw() {
    const pl = plan(),
      box = $('rcpt');
    box.replaceChildren();
    if (!pl.items.length) box.appendChild(el('div', 'empty', planner.emptyStack));
    pl.items.forEach((x) => {
      const it = el('div', 'ri');
      const h = el('div', 'rl');
      h.append(el('span', '', x.name), el('b', '', money(x.price)));
      it.appendChild(h);
      it.appendChild(row('rx', 'Base price', money(x.base)));
      x.extras.forEach((e) =>
        it.appendChild(row('rx', e.label + (e.qty > 1 ? ' x' + e.qty : ''), '+' + money(e.price))),
      );
      box.appendChild(it);
    });
    $('count').textContent = pl.items.length;
    $('price').textContent = money(pl.total);
    const has = pl.items.length > 0;
    $('rowNow').hidden = !has;
    $('rowRest').hidden = !has;
    $('rowCare').hidden = !pl.care;
    $('nowLbl').textContent = 'Pay now (' + pl.depositPercent + '%)';
    $('nowAmt').textContent = money(pl.deposit);
    $('restAmt').textContent = money(pl.rest);
    $('weeks').textContent = !has
      ? planner.chooseFirst
      : pl.weeks > 0
        ? planner.weeksText.replace('{weeks}', pl.weeks)
        : '';
    $('order-plan').disabled = !has;
    refs.forEach((r, i) => {
      r.lbl.textContent = chosen.has(i) ? 'your price' : 'from';
      r.amt.textContent = money(chosen.has(i) ? partPrice(i) : parts[i].price);
    });
  }

  const SVGNS = 'http://www.w3.org/2000/svg';
  function icon(path) {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', path);
    s.appendChild(p);
    return s;
  }
  const priceTag = (o) => (o.price ? '+' + money(o.price) : 'Included');

  function buildGroup(i, g) {
    const s = st[i],
      box = el('div', 'grp');
    box.appendChild(el('h4', '', g.title));
    if (g.hint) box.appendChild(el('p', 'gh', g.hint));
    if (g.kind === 'choice') {
      const seg = el('div', 'seg');
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-label', g.title);
      g.options.forEach((o, k) => {
        const b = el('button', 'segb');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(k === s.pick[g.id]));
        b.append(el('b', '', o.label), el('small', '', o.note ? priceTag(o) + '. ' + o.note : priceTag(o)));
        b.onclick = () => {
          s.pick[g.id] = k;
          seg.querySelectorAll('.segb').forEach((x, n) => x.setAttribute('aria-checked', String(n === k)));
          draw();
        };
        seg.appendChild(b);
      });
      box.appendChild(seg);
    } else if (g.kind === 'toggle') {
      const list = el('div', 'rows');
      g.options.forEach((o) => {
        const b = el('button', 'trow');
        b.type = 'button';
        b.setAttribute('role', 'switch');
        b.setAttribute('aria-checked', 'false');
        const t = el('span', 'tt');
        t.appendChild(el('b', '', o.label));
        if (o.note) t.appendChild(el('small', '', o.note));
        b.append(t, el('span', 'tp', '+' + money(o.price)), el('span', 'sw'));
        b.lastChild.setAttribute('aria-hidden', 'true');
        b.onclick = () => {
          const on = !s.on[K(g, o)];
          s.on[K(g, o)] = on;
          b.setAttribute('aria-checked', String(on));
          draw();
        };
        list.appendChild(b);
      });
      box.appendChild(list);
    } else {
      const list = el('div', 'rows');
      g.options.forEach((o) => {
        const r = el('div', 'trow qrow');
        const t = el('span', 'tt');
        t.appendChild(el('b', '', o.label));
        if (o.note) t.appendChild(el('small', '', o.note));
        const q = el('span', 'qty'),
          out = el('output', '', '0');
        const minus = el('button', '', '−'),
          plus = el('button', '', '+');
        minus.type = plus.type = 'button';
        minus.setAttribute('aria-label', 'Fewer: ' + o.label);
        plus.setAttribute('aria-label', 'More: ' + o.label);
        const set = (n) => {
          n = Math.max(0, Math.min(20, n));
          s.qty[K(g, o)] = n;
          out.textContent = n;
          minus.disabled = n === 0;
          plus.disabled = n === 20;
          draw();
        };
        minus.onclick = () => set((s.qty[K(g, o)] || 0) - 1);
        plus.onclick = () => set((s.qty[K(g, o)] || 0) + 1);
        minus.disabled = true;
        q.append(minus, out, plus);
        r.append(t, el('span', 'tp', '+' + money(o.price) + ' each'), q);
        list.appendChild(r);
      });
      box.appendChild(list);
    }
    return box;
  }

  function buildQuestions(i) {
    const p = parts[i],
      s = st[i],
      box = el('div', 'grp');
    box.appendChild(el('h4', '', 'Tell us about it'));
    box.appendChild(el('p', 'gh', 'These do not change the price. They help us start with the right plan.'));
    const grid = el('div', 'qs');
    p.questions.forEach((q) => {
      const l = el('label', q.type === 'area' ? 'wide' : '');
      l.appendChild(el('span', '', q.label));
      let c;
      if (q.type === 'select') {
        c = el('select');
        const d = el('option', '', 'Choose one');
        d.value = '';
        c.appendChild(d);
        q.choices.forEach((v) => {
          const o = el('option', '', v);
          o.value = v;
          c.appendChild(o);
        });
        c.onchange = () => {
          s.ans[q.id] = c.value;
        };
      } else {
        c = q.type === 'area' ? el('textarea') : el('input');
        if (q.type === 'area') c.rows = 3;
        else c.type = 'text';
        c.maxLength = q.type === 'area' ? 300 : 120;
        c.placeholder = q.ph || '';
        c.oninput = () => {
          s.ans[q.id] = c.value;
        };
      }
      l.appendChild(c);
      grid.appendChild(l);
    });
    const n = el('label', 'wide');
    n.appendChild(el('span', '', 'Anything else we should know?'));
    const ta = el('textarea');
    ta.rows = 2;
    ta.maxLength = 400;
    ta.placeholder = p.ask;
    ta.oninput = () => {
      s.note = ta.value;
    };
    n.appendChild(ta);
    grid.appendChild(n);
    box.appendChild(grid);
    return box;
  }

  parts.forEach((p, i) => {
    const card = el('div', 'svc');
    const head = el('button', 'svc-head');
    head.type = 'button';
    head.dataset.name = p.name;
    head.setAttribute('aria-pressed', 'false');
    head.setAttribute('aria-controls', 'svc-body-' + i);
    const ico = el('span', 'svc-ico');
    ico.appendChild(icon(p.icon));
    const tx = el('span', 'svc-tx');
    tx.append(el('span', 'svc-name', p.name), el('span', 'svc-desc', p.desc));
    const pr = el('span', 'svc-pr'),
      lbl = el('small', '', 'from'),
      amt = el('b', '', money(p.price));
    pr.append(lbl, amt);
    const sw = el('span', 'sw');
    sw.setAttribute('aria-hidden', 'true');
    head.append(ico, tx, pr, sw);
    refs[i] = { lbl, amt };

    const body = el('div', 'svc-body');
    body.id = 'svc-body-' + i;
    body.inert = true;
    const inner = el('div', 'svc-in'),
      pad = el('div', 'svc-pad');
    const inc = el('div', 'inc');
    inc.appendChild(el('h4', '', 'Included in the base price'));
    const ul = el('ul');
    p.includes.forEach((t) => ul.appendChild(el('li', '', t)));
    inc.appendChild(ul);
    pad.appendChild(inc);
    p.groups.forEach((g) => pad.appendChild(buildGroup(i, g)));
    pad.appendChild(buildQuestions(i));
    inner.appendChild(pad);
    body.appendChild(inner);

    head.onclick = () => {
      const on = !chosen.has(i);
      on ? chosen.add(i) : chosen.delete(i);
      card.classList.toggle('on', on);
      head.setAttribute('aria-pressed', String(on));
      body.inert = !on;
      draw();
    };
    card.append(head, body);
    $('opts').appendChild(card);
  });
  $('care').onchange = draw;
  draw();

  // "Talk to us first" fills the contact form's message box with the plan and the details.
  $('send-plan').onclick = () => {
    const names = plan()
      .items.map((x) => {
        const bits = x.extras
          .map((e) => e.label + (e.qty > 1 ? ' x' + e.qty : ''))
          .concat(x.answers.map((a) => a.q + ': ' + a.a));
        return x.name + (bits.length ? ' (' + bits.join(', ') + ')' : '') + (x.note ? ' - ' + x.note : '');
      })
      .join('; ');
    const box = field('message');
    if (box)
      box.value = (names ? planner.messageTemplate.replace('{parts}', names) : planner.messageIfNone).slice(
        0,
        3900,
      );
  };

  /* ---------- 2. Contact form ---------- */
  const status = $('form-status'),
    button = $('send-form');
  const say = (text, isError) => {
    status.className = isError ? 'fs err' : 'fs';
    status.textContent = text;
  };

  button.onclick = async () => {
    const payload = {};
    document.querySelectorAll('[data-field]').forEach((el) => {
      payload[el.dataset.field] = el.value.trim();
    });
    const planNames = plan().items.map((x) => x.name);
    (payload.interest || '')
      .split(', ')
      .filter(Boolean)
      .forEach((n) => {
        if (!planNames.includes(n)) planNames.push(n);
      });
    payload.plan = planNames.join(', ');

    say('', false);
    if (form.required.some((name) => !payload[name])) return say(form.missingText, true);

    button.disabled = true;
    button.textContent = form.sendingText;
    try {
      const last = Number(localStorage.getItem('bi_last') || 0);
      if (Date.now() - last < 30000) throw new Error('Please wait a few seconds before sending again.');
      if (payload.website) {
        say(form.successText, false);
        button.disabled = false;
        button.textContent = form.button;
        return;
      }
      const C = window.BUILDIT_CONFIG;
      if (!C || C.SUPABASE_URL.indexOf('YOUR-PROJECT') > -1)
        throw new Error('The form is not connected yet.');
      const email = payload.email || '',
        phone = payload.phone || '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Please enter a valid email.');
      if (phone && !/^[+0-9 ()\-]{6,25}$/.test(phone)) throw new Error('Please enter a valid phone number.');
      if ((payload.message || '').length < 5) throw new Error('Please write a short message.');
      const row = {
        name: payload.name.slice(0, 100),
        email: email.slice(0, 200),
        phone: phone.slice(0, 25),
        budget: (payload.budget || '').slice(0, 60),
        plan: (payload.plan || '').slice(0, 500),
        message: payload.message.slice(0, 4000),
      };
      const base = C.SUPABASE_URL.trim()
        .replace(/\/+$/, '')
        .replace(/\/rest\/v1$/, '')
        .replace(/\/+$/, '');
      const res = await fetch(base + '/functions/v1/submit-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: C.SUPABASE_ANON_KEY },
        body: JSON.stringify(Object.assign({ website: payload.website }, row)),
      });
      if (!res.ok) {
        let message = '';
        try {
          const data = await res.json();
          message = data.error || (res.status === 404 ? 'The form service is not deployed yet.' : '');
        } catch (e) {}
        throw new Error(message || 'Could not save your request. Please try again.');
      }
      localStorage.setItem('bi_last', String(Date.now()));
      say(form.successText, false);
      document.querySelectorAll('input[data-field], textarea[data-field]').forEach((el) => {
        el.value = '';
      });
      document.dispatchEvent(new Event('bi:reset'));
    } catch (e) {
      say(e.message + form.errorSuffix, true);
    }
    button.disabled = false;
    button.textContent = form.button;
  };
})();
