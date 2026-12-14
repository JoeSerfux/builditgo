/* ===== buildIt CHATBOT script =====
   Uses your Supabase function "chat" (AI) when it is deployed.
   If it is not there or fails, it answers from the built-in list below. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = $('cb');
  if (!root) return;
  const fab = $('cb-fab'),
    log = $('cb-log'),
    form = $('cb-form'),
    input = $('cb-input'),
    send = $('cb-send'),
    tip = $('cb-tip');
  let site = { planner: { parts: [], currency: '$' } };
  try {
    site = window.SITE_DATA;
  } catch (e) {}
  const parts = site.planner.parts,
    cur = site.planner.currency;
  const money = (n) => cur + Number(n).toLocaleString('en-US');

  /* ---- buttons the bot can show under a message ---- */
  const ACTS = {
    plan: ['Plan your build', '#plan'],
    contact: ['Start a project', '#contact'],
    work: ['See our work', '#work'],
    pricing: ['See pricing', '#plan'],
  };

  /* ---- built-in answers (used when the AI is not connected) ----
     Words starting with = must match a whole word. Edit freely. */
  const priceList = () =>
    parts
      .filter((p) => !p.monthly)
      .map((p) => p.name + ': ' + money(p.min) + ' – ' + money(p.max))
      .join('\n');
  const KB = [
    {
      k: ['=hi', '=hello', '=hey', 'good morning', 'good evening', 'سلام', 'مرحبا', 'اهلا', 'أهلا'],
      a: () => 'Hi! 👋 Ask me what we build, how a project works, or what it costs.',
    },
    {
      k: [
        'what are you',
        'who are you',
        'who is buildit',
        'what is buildit',
        'what do you do',
        'what do you build',
        'what you build',
        'what can you build',
        'services',
        'about',
        'offer',
        'بتعملوا',
        'انتو ايه',
      ],
      a: () =>
        'buildIt builds the digital side of your business: websites, online stores, booking systems, Discord bots, and Windows desktop programs.\n\nYou focus on growing your business. We design, build, and look after the tech. [[plan]]',
    },
    {
      k: [
        'how does it work',
        'how it works',
        'how do you work',
        'process',
        'steps',
        'how long',
        'timeline',
        'how fast',
        'weeks',
        'start a project',
        'get started',
      ],
      a: () =>
        'Here is how a project runs:\n1. Talk: a 30-minute call about your business (day 1)\n2. Plan: a written scope with a clear quote and timeline (within 3 days)\n3. Build: a demo every week, so you can steer early (1 to 3 weeks)\n4. Care: we host, update, and fix things afterwards\n\nYou get the quote before we write any code. [[contact]]',
    },
    {
      k: [
        'discount',
        'cheaper',
        'lower price',
        'negotiat',
        'too expensive',
        'over my budget',
        'higher than my budget',
        'above my budget',
        'cant afford',
        "can't afford",
        'less money',
        'خصم',
        'غالي',
      ],
      a: () =>
        'Prices follow what you need, so we can usually fit a smaller budget instead of just cutting the price: start with the essentials now and add more later, or remove features you do not need yet. Tell us your budget in the contact form and the team will suggest a plan that fits. [[contact]]',
    },
    {
      k: [
        'price',
        'cost',
        'how much',
        'budget',
        'expensive',
        'cheap',
        'quote',
        'afford',
        '$',
        'سعر',
        'كام',
        'تكلفة',
        'اسعار',
      ],
      a: () =>
        'Here are rough ranges (your real quote comes after a quick chat):\n' +
        priceList() +
        '\n\nCare plan (hosting and updates): $15/mo, optional. [[plan]]',
    },
    {
      k: [
        'new',
        'beginner',
        'no idea',
        'not sure',
        'dont know',
        "don't know",
        'where do i start',
        'where to start',
        'first time',
        'small business',
        'startup',
        'help me',
      ],
      a: () =>
        'No problem, most owners start without a plan. Tell us what slows your business down (bookings, orders, answering the same questions again and again) and we will suggest what to build first.\n\nYou can also use the planner to pick parts and see a rough price. [[plan]][[contact]]',
    },
    {
      k: ['discord', 'bot', 'telegram', 'ديسكورد', 'بوت'],
      a: () =>
        'Yes, we build Discord bots: moderation, tickets, welcome flows, custom commands, and more for your community or business. Usually about 1 week of work. [[plan]]',
    },
    {
      k: ['store', 'shop', 'ecommerce', 'e-commerce', 'sell online', 'selling', 'متجر', 'بيع'],
      a: () =>
        'We build online stores with products, payments, and orders that you can manage yourself, no developer needed. We work with Shopify, WordPress, or a fully custom store, plus local payments like Paymob and Fawry. [[pricing]]',
    },
    {
      k: ['website', 'web site', 'landing', 'site', 'موقع'],
      a: () =>
        'We build fast, clear company websites that explain what you do and make it easy for customers to contact you. They work well on every phone. [[work]][[pricing]]',
    },
    {
      k: ['booking', 'appointment', 'reservation', 'schedule', 'clinic', 'حجز', 'مواعيد'],
      a: () =>
        'We build booking systems with online appointments and automatic reminders, which cut missed visits. A dental clinic is one of our sample projects. [[work]]',
    },
    {
      k: ['desktop', 'windows', 'software', 'program', 'offline', 'without internet'],
      a: () =>
        'We build Windows desktop programs for billing, inventory, and team tools, including ones that work without internet.',
    },
    {
      k: ['mobile', 'android', 'ios', 'iphone', 'flutter', 'react native', 'تطبيق'],
      a: () =>
        'We don’t offer mobile apps right now. We can build a website that works well on phones. [[contact]]',
    },
    {
      k: [
        'own the code',
        'owns the code',
        'own my code',
        'own your code',
        '=own',
        'ownership',
        'my code',
        'source code',
      ],
      a: () =>
        'Yes, you own the code of anything you buy from us, at no extra cost. We can host it for you with the Care plan ($15/mo), or you can host it yourself: we hand you the full code once the project is paid. [[plan]]',
    },
    {
      k: [
        'who owns',
        'who is behind',
        'who made',
        'who created',
        'who founded',
        'founder',
        'owner of buildit',
        'the company',
        'your team',
        'who runs',
        'ceo',
      ],
      a: () =>
        'buildIt is a small, independent studio. I do not have details about the people behind it in this chat, but you can ask the team directly and they will reply fast. [[contact]]',
    },
    {
      k: ['pay', 'deposit', 'upfront', 'installment', 'milestone', 'fawry', 'paymob', 'stripe'],
      a: () =>
        'Usually 50 percent upfront, and the rest when we deliver. You see a demo every week, so you always know what you are paying for.',
    },
    {
      k: [
        'support',
        'maintenance',
        'maintain',
        'hosting',
        'host',
        'after launch',
        'care plan',
        'update',
        'fix',
      ],
      a: () =>
        'After launch we can host, back up, update, and fix everything with a Care plan ($15/mo), including small changes each month. It also works for sites we did not build. [[pricing]]',
    },
    {
      k: ['change', 'revision', 'midway', 'edit later'],
      a: () =>
        'Weekly demos make changes easy. Small changes fit in the plan, and bigger ones are priced before we start them.',
    },
    {
      k: ['tech', 'stack', 'language', 'react', 'node', 'python', 'wordpress', 'shopify', 'webflow'],
      a: () =>
        'We use modern tools like React, Next.js, Node.js, Python, PostgreSQL, WordPress, Shopify, and Webflow, and we pick the right ones for your company so you never have to. [[work]]',
    },
    {
      k: ['contact', 'email', 'phone', 'whatsapp', 'call', 'talk to', 'speak', 'human', 'reach', 'تواصل'],
      a: () =>
        'Send us a message with your idea and we will reply fast. You can use the form, or email support@buildit.indevs.in. [[contact]]',
    },
    {
      k: ['thanks', 'thank you', 'thx', 'bye', 'شكرا'],
      a: () =>
        'Happy to help! If you want to go further, the planner or the contact form is the easiest next step. [[plan]][[contact]]',
    },
  ];
  const FALLBACK =
    'I am not sure about that one, but our team will know. Send us a message and we will reply fast. You can also ask me what we build, how a project works, or what it costs. [[contact]]';
  const CHIPS = [
    'What do you build?',
    'How does it work?',
    'How much does it cost?',
    'I am new, where do I start?',
  ];

  function localReply(q) {
    const norm = ' ' + q.toLowerCase().replace(/[^\p{L}\p{N}$ ]+/gu, ' ') + ' ';
    const hit = (k) => (k[0] === '=' ? norm.indexOf(' ' + k.slice(1) + ' ') > -1 : norm.indexOf(k) > -1);
    let best = null,
      top = 0;
    KB.forEach((e) => {
      const n = e.k.filter(hit).length;
      if (n > top) {
        top = n;
        best = e;
      }
    });
    return best ? best.a() : FALLBACK;
  }

  /* ---- AI through your Supabase function (optional) ---- */
  const history = [];
  async function remoteReply() {
    const C = window.BUILDIT_CONFIG;
    if (!C || !C.SUPABASE_URL || C.SUPABASE_URL.indexOf('YOUR-PROJECT') > -1) return null;
    const base = C.SUPABASE_URL.trim()
      .replace(/\/+$/, '')
      .replace(/\/rest\/v1$/, '')
      .replace(/\/+$/, '');
    const ctl = new AbortController(),
      timer = setTimeout(() => ctl.abort(), 20000);
    try {
      const res = await fetch(base + '/functions/v1/chat', {
        method: 'POST',
        signal: ctl.signal,
        headers: Object.assign(
          { 'Content-Type': 'application/json', apikey: C.SUPABASE_ANON_KEY },
          C.SUPABASE_ANON_KEY.indexOf('eyJ') === 0 ? { Authorization: 'Bearer ' + C.SUPABASE_ANON_KEY } : {},
        ),
        body: JSON.stringify({ messages: history.slice(-10) }),
      });
      if (!res.ok) {
        console.info('buildIt chat: AI function answered ' + res.status + ', using built-in answers.');
        return null;
      }
      const d = await res.json();
      return d && typeof d.reply === 'string' && d.reply.trim() ? d.reply : null;
    } catch (e) {
      console.info('buildIt chat: AI function not reachable, using built-in answers.');
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---- drawing messages ---- */
  const toEnd = () => {
    log.scrollTop = log.scrollHeight;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function addUser(text) {
    const d = document.createElement('div');
    d.className = 'cb-m me';
    d.dir = 'auto';
    d.textContent = text;
    log.appendChild(d);
    toEnd();
  }
  function addBot(raw) {
    const tags = [];
    const text = raw
      .replace(/\[\[(plan|contact|work|pricing)\]\]/g, (m, t) => {
        if (tags.indexOf(t) < 0) tags.push(t);
        return '';
      })
      .trim();
    const d = document.createElement('div');
    d.className = 'cb-m bot';
    d.dir = 'auto';
    d.textContent = text;
    log.appendChild(d);
    if (tags.length) {
      const row = document.createElement('div');
      row.className = 'cb-acts';
      tags.slice(0, 2).forEach((t, i) => {
        const a = document.createElement('a');
        a.className = 'cb-act' + (i === 0 ? ' primary' : '');
        a.href = ACTS[t][1];
        a.textContent = ACTS[t][0];
        a.onclick = () => {
          if (innerWidth < 600) setOpen(false);
        };
        row.appendChild(a);
      });
      log.appendChild(row);
    }
    toEnd();
  }
  function typing() {
    const t = document.createElement('div');
    t.className = 'cb-typing';
    t.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(t);
    toEnd();
    return t;
  }

  /* ---- conversation ---- */
  let busy = false,
    asked = 0,
    chipRow = null;
  async function ask(q) {
    if (busy || !q) return;
    if (asked >= 30) {
      addBot(
        'We have chatted a lot! The best next step is to send us a message so a real person can help. [[contact]]',
      );
      return;
    }
    busy = true;
    asked++;
    send.disabled = true;
    if (chipRow) {
      chipRow.remove();
      chipRow = null;
    }
    addUser(q);
    history.push({ role: 'user', content: q });
    const t = typing(),
      started = Date.now();
    let reply = await remoteReply();
    if (!reply) reply = localReply(q);
    const wait = 700 - (Date.now() - started);
    if (wait > 0) await sleep(wait);
    t.remove();
    addBot(reply);
    history.push({
      role: 'assistant',
      content: reply.replace(/\[\[(plan|contact|work|pricing)\]\]/g, '').trim(),
    });
    busy = false;
    send.disabled = false;
    if (root.classList.contains('open')) input.focus();
  }

  function greet() {
    addBot(
      'Hi! 👋 I am the buildIt assistant. I can tell you what we build, how a project works, and roughly what it costs.\n\nWhat would you like to know?',
    );
    chipRow = document.createElement('div');
    chipRow.className = 'cb-chips';
    CHIPS.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cb-chip';
      b.textContent = c;
      b.onclick = () => ask(c);
      chipRow.appendChild(b);
    });
    log.appendChild(chipRow);
  }

  /* ---- open and close ---- */
  let greeted = false;
  function setOpen(on) {
    root.classList.toggle('open', on);
    root.classList.add('seen');
    fab.setAttribute('aria-expanded', on);
    fab.setAttribute('aria-label', on ? 'Close chat' : 'Open chat');
    tip.classList.remove('show');
    if (on) {
      if (!greeted) {
        greeted = true;
        greet();
      }
      setTimeout(() => input.focus({ preventScroll: true }), 250);
      toEnd();
    }
  }
  fab.onclick = () => setOpen(!root.classList.contains('open'));
  $('cb-close').onclick = () => setOpen(false);
  tip.onclick = () => setOpen(true);
  $('cb-tipx').onclick = (e) => {
    e.stopPropagation();
    tip.classList.remove('show');
    root.classList.add('seen');
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('open')) {
      setOpen(false);
      fab.focus();
    }
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    ask(q);
  };
  setTimeout(() => {
    if (!root.classList.contains('open') && !root.classList.contains('seen')) tip.classList.add('show');
  }, 6000);
})();

// hide the "New here?" bubble after 8 seconds
setTimeout(function () {
  var tip = document.getElementById('cb-tip');
  if (tip) tip.style.display = 'none';
}, 8000);
