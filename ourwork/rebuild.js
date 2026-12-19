/* buildIt sample projects: injects new sections into each demo (skipped inside homepage previews) */
(function () {
  'use strict';
  if (window.self !== window.top) return;
  const demo = document.documentElement.dataset.demo;
  const S = (c, i) => `<section class="rb ${c || ''}"><div class="rb-in">${i}</div></section>`;
  const H = (t, l) => `<h2>${t}</h2>${l ? `<p class="rb-lead">${l}</p>` : ''}`;
  const cards = (a) => `<div class="rb-grid">${a.map(([t, p, g]) => `<div class="rb-c"><h3>${t}</h3><p>${p}</p>${g ? `<span class="rb-tag">${g}</span>` : ''}</div>`).join('')}</div>`;
  const steps = (a) => `<ol class="rb-steps">${a.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>`;
  const menu = (a) => `<ul class="rb-menu">${a.map(([n, p, t]) => `<li><b>${n}</b>${t ? `<small>${t}</small>` : ''}<i></i><span>${p}</span></li>`).join('')}</ul>`;
  const quotes = (a) => `<div class="rb-grid rb-qs">${a.map(([q, n, w]) => `<figure class="rb-q"><blockquote>“${q}”</blockquote><figcaption><b>${n}</b> ${w}</figcaption></figure>`).join('')}</div>`;
  const team = (a) => `<div class="rb-grid">${a.map(([n, r, b]) => `<div class="rb-p"><div class="rb-av">${n.split(' ').map((w) => w[0]).join('')}</div><h3>${n}</h3><b class="rb-tag" style="margin:0 0 8px">${r}</b><p>${b}</p></div>`).join('')}</div>`;
  const stats = (a) => `<div class="rb-stats">${a.map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join('')}</div>`;
  const band = (a) => `<div class="rb-band" aria-hidden="true"><div>${a.concat(a).map((w) => `<span>${w}</span>`).join('')}</div></div>`;
  const plans = (a) => `<div class="rb-grid">${a.map(([n, p, l, hot]) => `<div class="rb-plan${hot ? ' hot' : ''}"><h3>${n}</h3><strong>${p}</strong><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const term = (lines) => `<div class="rb-term">${lines.join('<br>')}</div>`;

  const C = {
    dental: [
      ['before', '#book', S('', H('Your first visit, step by step', 'No surprises. Here is what happens from the moment you arrive.') + steps([['Welcome', 'Check in on your phone. No clipboard, no forms.'], ['Look and listen', 'We examine, take X-rays only if needed, and ask what bothers you.'], ['A clear plan', 'You get options and prices in writing before any treatment.'], ['Treat and go', 'Most visits finish in under an hour, with a reminder for the next one.']])) +
        S('', H('Meet the team') + team([['Dr. Salma Reda', 'Lead dentist', 'Fifteen years in family and cosmetic care. Known for calm hands.'], ['Dr. Omar Nabil', 'Orthodontist', 'Braces and clear aligners, with plans that fit a student budget.'], ['Mona Fathy', 'Hygienist', 'Gentle cleanings, plus honest brushing advice that works.']]))],
      ['before', '#faq', S('', H('What patients say') + quotes([['I was scared for ten years. They explained every step and I did not feel a thing.', 'Hana M.', 'Check-up and filling'], ['Booked at midnight, reminded the next morning, in and out in 40 minutes.', 'Karim A.', 'Cleaning'], ['My son asked when he can go back. I never thought I would hear that.', 'Dina S.', 'Kids visit']])) +
        S('', H('Pay your way', 'Clear prices up front, and no pressure.') + cards([['Pay at the clinic', 'Cash or card after your visit. Nothing is charged online.', 'Always free'], ['Insurance', 'We bill most major providers directly and handle the paperwork.', 'Ask at booking'], ['Braces plans', 'Spread the cost over 6 to 24 months with no interest.', 'From $50 a month']]))],
    ],
    barber: [
      ['before', '#book', band(['Fades', 'Beard trims', 'Hot towel shaves', 'Kids cuts', 'Line-ups']) +
        S('', H('The price list', 'Every price is the price. Tips are yours to decide.') + menu([['Classic cut', '$18', '30 min'], ['Skin fade', '$22', '40 min'], ['Beard trim and line', '$12', '20 min'], ['Hot towel shave', '$20', '30 min'], ['Cut and beard', '$28', '55 min'], ['Kids under 12', '$14', '25 min']])) +
        S('', H('Your barbers') + team([['Adam Nour', 'Fades and tapers', 'Twelve years on the chair. If you can picture it, he can cut it.'], ['Yousef Ali', 'Beards and shaves', 'Straight razor, hot towel, no rush.'], ['Marwan Said', 'Kids and classics', 'Patient with the small ones and quick with the scissors.']]))],
      ['before', 'footer', S('', H('Straight from the chair') + quotes([['Best fade in the city. I book the same chair every two weeks.', 'Tarek H.', 'Regular since 2022'], ['The booking page showed me the exact free slot. No texting back and forth.', 'Ali R.', 'First visit'], ['Hot towel shave is worth the trip alone.', 'Samir B.', 'Weekend visit']])) +
        S('', H('Find the shop') + stats([['9–9', 'Open daily'], ['Fri', 'Late, until 11 PM'], ['0', 'Minutes of waiting with a booking']]))],
    ],
    home: [
      ['after', '#shop', S('', H('Shop by room', 'Start with the space you are working on.') + cards([['Living room', 'Throws, lamps and cushions that make a sofa feel lived in.', '42 pieces'], ['Kitchen', 'Stoneware, linen and tools you will reach for daily.', '36 pieces'], ['Bedroom', 'Washed cotton, soft light and quiet colors.', '28 pieces'], ['Entryway', 'Hooks, trays and baskets for the things that pile up.', '19 pieces']])) +
        S('', H('Made to be kept', 'We pick a few materials and do them well.') + steps([['Choose the material', 'Linen, stoneware, oak and wool. Nothing that peels or fades.'], ['Meet the maker', 'Each piece carries the name of the workshop that made it.'], ['Pack with care', 'Paper, not plastic. Ships in two days.'], ['Live with it', 'Thirty days to return it, no questions.']]))],
      ['before', '#news', S('', H('From our customers') + quotes([['The linen bedding is somehow softer after every wash.', 'Laila K.', 'Bedroom set'], ['Arrived wrapped in paper, not plastic. Small thing, big difference.', 'Nour E.', 'Kitchen order'], ['I returned one lamp and the refund took one day.', 'Hassan G.', 'Living room']])) + band(['Free delivery over $60', '30-day returns', 'Made by small workshops', 'Paper packaging'])],
    ],
    game: [
      ['after', '#shop', band(['Instant delivery', 'Auto-updated', 'Undetected status live', '24/7 support', 'Refund guarantee']) +
        S('', H('From payment to play in four steps') + steps([['Pick your product', 'Choose the game and the plan that suits you.'], ['Pay', 'Card, crypto or wallet. Your key appears right after.'], ['Download', 'One loader, one click, no setup guide to read.'], ['Play', 'Updates install on their own when the game patches.']])) +
        S('', H('Why players stay') + stats([['38k+', 'Keys delivered'], ['99.2%', 'Uptime this year'], ['< 5 min', 'Median support reply'], ['4.8/5', 'Average review']]))],
      ['before', '#sellers', S('', H('Pay with what you have', 'Every method delivers instantly.') + cards([['Cards', 'Visa and Mastercard, processed securely.', 'Instant'], ['Crypto', 'BTC, ETH and USDT with fast confirmation.', 'A few minutes'], ['Wallets', 'Apple Pay and Google Pay for one-tap checkout.', 'Instant']]))],
    ],
    logistics: [
      ['append', 'main', S('', H('Where your trucks run', 'Live coverage across the Nile Delta, Cairo and Upper Egypt.') + stats([['27', 'Cities covered'], ['1,240', 'Vehicles tracked'], ['96%', 'On-time deliveries'], ['11 s', 'Location refresh']])) +
        S('', H('Connects to the tools you already use') + cards([['Your store', 'Orders flow in from Shopify, WooCommerce or a spreadsheet.', 'Orders'], ['Your drivers', 'A simple phone app for proof of delivery with a photo and signature.', 'Drivers'], ['Your customers', 'SMS and WhatsApp updates with a live tracking link.', 'Customers'], ['Your accounts', 'Daily export of deliveries, fuel and driver time.', 'Reports']])) +
        S('', H('How one client cut late deliveries', 'A regional food distributor, six months after switching.') + quotes([['We stopped getting “where is my order” calls. Customers see the truck themselves.', 'Operations manager', 'Food distributor, Giza'], ['Route planning went from two hours each morning to ten minutes.', 'Fleet lead', 'Retail chain, Alexandria']])) +
        S('', H('Plans for every fleet') + plans([['Starter', '$49', ['Up to 10 vehicles', 'Live map', 'Email support']], ['Fleet', '$149', ['Up to 100 vehicles', 'Route planning', 'Customer tracking links', 'Priority support'], 1], ['Enterprise', 'Custom', ['Unlimited vehicles', 'API access', 'Dedicated manager']]]))],
    ],
    discord: [
      ['before', 'footer', S('', H('Commands your members will use', 'Everything runs with slash commands. No setup guide needed.') + term(['<b>/ticket</b> open <em>reason: Billing question</em>', '<em>→ Ticket #214 created. A staff member will reply here soon.</em>', '', '<b>/ban</b> user:@spammer <em>reason: Raid links</em>', '<em>→ Banned and logged to #mod-log.</em>', '', '<b>/rank</b> <em>→ You are level 18 with 4,210 XP. Next level in 190.</em>'])) +
        S('', H('What the bot handles for you') + cards([['Support tickets', 'Private channels per request, with transcripts saved when closed.', 'Tickets'], ['Moderation', 'Warns, mutes, bans and auto-blocks for spam and raid links.', 'Mod tools'], ['Levels and roles', 'XP for chatting and roles that unlock as members grow.', 'Engagement'], ['Welcome flow', 'Greets new members and sends them to the right channels.', 'Onboarding']]))],
      ['before', 'footer', S('', H('Simple pricing', 'Pay once for the build. Hosting is optional.') + plans([['Starter', '$25', ['Tickets or moderation', 'Up to 5 commands', 'Setup in your server']], ['Community', '$60', ['Tickets, moderation and levels', 'Custom welcome flow', 'Dashboard for settings'], 1], ['Custom', 'Ask', ['Anything you can describe', 'Database and API links', 'Support after launch']]]))],
    ],
    admin: [
      ['before', 'footer', S('', H('Everything a store owner needs', 'No code, no developer, no waiting.') + cards([['Unlimited products', 'Add photos, prices and sizes. Change them any time.', 'Catalog'], ['Orders in one list', 'See what is new, packed and delivered at a glance.', 'Orders'], ['Sales you can read', 'Daily and monthly totals with no spreadsheets.', 'Insights'], ['Staff roles', 'Give your team access to only what they need.', 'Team']]))],
      ['before', 'footer', S('', H('Control who sees what') + steps([['Owner', 'Everything, including payments and staff.'], ['Manager', 'Products and orders, no payment details.'], ['Packer', 'Only the orders waiting to be shipped.']])) +
        S('', H('Built for stores of any size') + plans([['Start', '$0', ['Up to 20 products', 'One admin']], ['Grow', '$19', ['Unlimited products', 'Three staff accounts', 'Sales reports'], 1], ['Scale', '$49', ['Unlimited staff', 'Roles and permissions', 'Priority support']]]))],
    ],
    estate: [
      ['append', 'main', S('', H('Check your monthly payment', 'Move the sliders. The result updates as you go.') + `<div class="rb-calc" id="rb-calc"><div><label>Price <b id="c1v"></b><input id="c1" type="range" min="50000" max="600000" step="10000" value="180000"></label><label>Down payment <b id="c2v"></b><input id="c2" type="range" min="10" max="70" step="5" value="20"></label><label>Years <b id="c3v"></b><input id="c3" type="range" min="1" max="20" value="10"></label></div><div><small>Estimated monthly payment</small><output id="cout"></output><small>At 12% yearly interest. This is an estimate, not an offer.</small></div></div>`) +
        S('', H('Buying a home, step by step') + steps([['Tell us what you need', 'Area, size and budget. Two minutes.'], ['View in person', 'We book viewings that suit your day.'], ['Agree the price', 'We handle the offer and the paperwork.'], ['Get the keys', 'Most sales close in four to six weeks.']])) +
        S('', H('Your agents') + team([['Nadine Farouk', 'New Cairo and Heliopolis', 'Helps first-time buyers compare without pressure.'], ['Khaled Younes', 'Zamalek and Maadi', 'Twelve years selling Nile-side apartments.'], ['Rana Salah', 'Sheikh Zayed and October', 'Villas, gardens and compound living.']])) +
        S('', H('Buyers say') + quotes([['I saw the monthly payment before I called anyone. That made the whole decision easier.', 'Mostafa A.', 'Bought in Maadi'], ['They answered every message the same day, even on Fridays.', 'Heba T.', 'Bought in New Cairo']]))],
    ],
  };

  const place = (sel) => {
    let el = document.querySelector(sel);
    if (!el) return null;
    if (sel === 'footer') {
      const p = el.parentElement;
      if (p && p.tagName === 'DIV' && p.classList.contains('wrap')) el = p;
    }
    return el;
  };
  (C[demo] || []).forEach(([pos, sel, html]) => {
    const el = place(sel);
    if (!el) return;
    el.insertAdjacentHTML(pos === 'before' ? 'beforebegin' : pos === 'after' ? 'afterend' : 'beforeend', html);
  });

  // working mortgage calculator (real estate)
  const c1 = document.getElementById('c1');
  if (c1) {
    const $ = (i) => document.getElementById(i);
    const run = () => {
      const price = +c1.value, dp = +$('c2').value / 100, yrs = +$('c3').value, r = 0.12 / 12, n = yrs * 12;
      const loan = price * (1 - dp);
      const pay = (loan * r) / (1 - Math.pow(1 + r, -n));
      $('c1v').textContent = '$' + price.toLocaleString('en-US');
      $('c2v').textContent = Math.round(dp * 100) + '%';
      $('c3v').textContent = yrs + ' yrs';
      $('cout').textContent = '$' + Math.round(pay).toLocaleString('en-US') + ' / mo';
    };
    ['c1', 'c2', 'c3'].forEach((i) => $(i).addEventListener('input', run));
    run();
  }
})();

// scroll-in motion for the new sections
(function () {
  if (window.self !== window.top || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const secs = document.querySelectorAll('section.rb');
  if (!secs.length) return;
  document.documentElement.classList.add('rb-anim');
  secs.forEach((s) => s.querySelectorAll('.rb-c,.rb-q,.rb-p,.rb-plan,.rb-steps li,.rb-menu li,.rb-stats div,.rb-calc>div').forEach((e, i) => e.style.setProperty('--i', i % 6)));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  secs.forEach((s) => io.observe(s));
})();
