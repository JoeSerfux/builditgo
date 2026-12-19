/* Shared "pro" layer: admin menu, shortcuts, password helpers, count-up, greetings.
   Pages opt in with <body data-pro="admin"> or <body data-pro="account">. */
(function () {
  'use strict';
  var body = document.body,
    kind = body && body.getAttribute('data-pro');
  if (!kind) return;
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var shown = function (n) { return n && n.offsetParent !== null; };
  function icon(d) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    d.split('|').forEach(function (x) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', x);
      s.appendChild(p);
    });
    return s;
  }

  /* ---- entrance animation, once ---- */
  if (!reduce) {
    body.classList.add('pro-first');
    var stagger = function () {
      $$('.pro-first .item, .pro-first .stat, .pro-first .pstat').slice(0, 14).forEach(function (n, i) { n.style.setProperty('--i', i); });
    };
    stagger();
    setTimeout(stagger, 400);
    setTimeout(function () { body.classList.remove('pro-first'); }, 2200);
  }

  /* ---- admin menu bar ---- */
  var file = location.pathname.split('/').pop() || 'index.html';
  if (kind === 'admin') {
    var LINKS = [
      ['admin.html', 'Requests', 'M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5'],
      ['admin-portal.html', 'Clients & orders', 'M16 20v-1a4 4 0 00-4-4H8a4 4 0 00-4 4v1|M10 11a3 3 0 100-6 3 3 0 000 6|M20 20v-1a3 3 0 00-2-2.8|M16 5.2a3 3 0 010 5.6'],
      ['admin-store.html', 'Store', 'M4 8l1-4h14l1 4M4 8v12h16V8M4 8h16M9 12h6'],
      ['index.html', 'Website', 'M12 21a9 9 0 100-18 9 9 0 000 18|M3 12h18|M12 3c3 3 3 15 0 18|M12 3c-3 3-3 15 0 18'],
    ];
    var nav = document.createElement('nav');
    nav.className = 'pro-nav';
    nav.setAttribute('aria-label', 'Admin');
    var inner = document.createElement('div');
    inner.className = 'in';
    LINKS.forEach(function (l) {
      var a = document.createElement('a');
      a.href = l[0];
      a.appendChild(icon(l[2]));
      var t = document.createElement('span');
      t.textContent = l[1];
      a.appendChild(t);
      if (l[0] === file) a.setAttribute('aria-current', 'page');
      inner.appendChild(a);
    });
    var hb = document.createElement('button');
    hb.type = 'button';
    hb.className = 'help';
    hb.textContent = '?';
    hb.setAttribute('aria-label', 'Keyboard shortcuts');
    hb.onclick = toggleHelp;
    inner.appendChild(hb);
    nav.appendChild(inner);
    body.insertBefore(nav, body.firstChild);
  }

  /* ---- toast for pages that have none ---- */
  var pt, pe;
  window.proToast = function (msg, bad) {
    if (!pe) {
      pe = document.createElement('div');
      pe.id = 'pro-toast';
      pe.setAttribute('role', 'status');
      body.appendChild(pe);
    }
    pe.textContent = msg;
    pe.classList.toggle('bad', !!bad);
    pe.classList.add('show');
    clearTimeout(pt);
    pt = setTimeout(function () { pe.classList.remove('show'); }, 2800);
  };

  /* ---- keyboard shortcuts ---- */
  var help;
  function row(k, t) {
    var dt = document.createElement('dt'), dd = document.createElement('dd');
    k.split(' ').forEach(function (x, i) {
      if (i) dt.appendChild(document.createTextNode(' then '));
      var b = document.createElement('kbd');
      b.textContent = x;
      dt.appendChild(b);
    });
    dd.textContent = t;
    return [dt, dd];
  }
  function toggleHelp() {
    if (!help) {
      help = document.createElement('div');
      help.className = 'pro-help';
      help.hidden = true;
      var card = document.createElement('div'), h = document.createElement('h2'), dl = document.createElement('dl');
      card.className = 'card';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-label', 'Keyboard shortcuts');
      h.textContent = 'Shortcuts';
      var rows = kind === 'admin'
        ? [['/', 'Search'], ['g r', 'Requests'], ['g c', 'Clients & orders'], ['g s', 'Store'], ['g w', 'Website'], ['n', 'New project'], ['1 2 3 4', 'Switch tabs'], ['Esc', 'Close or leave a field'], ['?', 'This list']]
        : [['1 2 3 4', 'Switch tabs'], ['n', 'New order'], ['Esc', 'Close'], ['?', 'This list']];
      rows.forEach(function (r) { row(r[0].replace('1 2 3 4', '1-4'), r[1]).forEach(function (n) { dl.appendChild(n); }); });
      card.appendChild(h);
      card.appendChild(dl);
      help.appendChild(card);
      help.onclick = function (e) { if (e.target === help) help.hidden = true; };
      body.appendChild(help);
    }
    help.hidden = !help.hidden;
  }
  var gAt = 0;
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (e.key === 'Escape') {
      if (help && !help.hidden) help.hidden = true;
      else if (typing && t.blur) t.blur();
      return;
    }
    if (typing || $('dialog[open]')) return;
    var k = e.key;
    if (kind === 'admin' && gAt && Date.now() - gAt < 1200) {
      var to = { r: 'admin.html', c: 'admin-portal.html', s: 'admin-store.html', w: 'index.html' }[k];
      gAt = 0;
      if (to) { e.preventDefault(); location.href = to; return; }
    }
    if (k === '?') { e.preventDefault(); toggleHelp(); }
    else if (k === '/') {
      var s = $('#search') || $('#pq') || $('#q');
      if (shown(s)) { e.preventDefault(); s.focus(); }
    } else if (k === 'g' && kind === 'admin') gAt = Date.now();
    else if (k === 'n') {
      var nb = ['#newProj', '#newOrder', '#qaOrder'].map(function (x) { return $(x); }).filter(shown)[0];
      if (nb) { e.preventDefault(); nb.click(); }
    } else if (/^[1-9]$/.test(k)) {
      var tabs = $$('.tabbar button, #tabs button, #app .tabs button').filter(shown);
      if (tabs[+k - 1]) { e.preventDefault(); tabs[+k - 1].click(); }
    }
  });

  /* ---- password fields: show/hide, caps lock, strength ---- */
  function score(v) {
    if (!v) return 0;
    var s = 0;
    if (v.length >= 8) s++;
    if (v.length >= 12) s++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
    if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++;
    return Math.max(1, s);
  }
  var places = [];
  function enhance(inp) {
    if (inp.dataset.proPw) return;
    inp.dataset.proPw = '1';
    var par = inp.parentNode;
    if (getComputedStyle(par).position === 'static') par.style.position = 'relative';
    inp.classList.add('pw-in');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pw-eye';
    b.setAttribute('aria-label', 'Show password');
    b.appendChild(icon('M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z|M12 15a3 3 0 100-6 3 3 0 000 6'));
    inp.insertAdjacentElement('afterend', b);
    var place = function () { b.style.top = inp.offsetTop + (inp.offsetHeight - 34) / 2 + 'px'; };
    place();
    places.push(place);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(place);
      ro.observe(inp);
      ro.observe(par);
    } else addEventListener('resize', place);
    inp.addEventListener('focus', place);
    b.onclick = function () {
      var on = inp.type === 'password';
      inp.type = on ? 'text' : 'password';
      b.classList.toggle('on', on);
      b.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
      inp.focus();
    };
    var caps = document.createElement('div');
    caps.className = 'pw-caps';
    caps.textContent = 'Caps Lock is on';
    caps.hidden = true;
    b.insertAdjacentElement('afterend', caps);
    var meter = document.createElement('div');
    meter.className = 'pw-meter';
    meter.hidden = true;
    meter.innerHTML = '<i></i><i></i><i></i><i></i><span></span>';
    caps.insertAdjacentElement('afterend', meter);
    var lab = ['', 'Weak', 'Okay', 'Good', 'Strong'];
    var up = function (e) { if (e && e.getModifierState) caps.hidden = !e.getModifierState('CapsLock'); };
    inp.addEventListener('keydown', up);
    inp.addEventListener('keyup', up);
    inp.addEventListener('blur', function () { caps.hidden = true; });
    inp.addEventListener('input', function () {
      var signup = inp.autocomplete === 'new-password' || (inp.id === 'fPass' && $('#upOnly') && !$('#upOnly').hidden);
      var s = signup ? score(inp.value) : 0;
      meter.hidden = !s;
      meter.dataset.s = s;
      meter.lastChild.textContent = lab[s];
    });
  }
  var queued = false;
  function scan() {
    queued = false;
    $$('input[type=password]').forEach(enhance);
    places.forEach(function (f) { f(); });
  }
  scan();

  /* ---- numbers count up the first time they show ---- */
  var seen = {}, S = '.stat b, .stat strong, .pstat strong';
  function countUp(n) {
    if (n.dataset.cu || !/^\d+$/.test(n.textContent.trim())) return;
    var lab = (n.nextElementSibling && n.nextElementSibling.textContent) || n.id || '?',
      to = parseInt(n.textContent, 10);
    if (!to || seen[lab]) return;
    seen[lab] = 1;
    if (reduce) return;
    n.dataset.cu = '1';
    var t0 = performance.now(), dur = 650;
    (function f(t) {
      var p = Math.min(1, (t - t0) / dur);
      n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
      else delete n.dataset.cu;
    })(t0);
  }

  /* ---- greeting on the account page ---- */
  var hi = document.getElementById('hi');
  var greet = function () { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
  function hello() {
    if (hi && /^Hello\b/.test(hi.textContent)) hi.textContent = hi.textContent.replace(/^Hello/, greet());
  }

  new MutationObserver(function (list) {
    if (!queued) { queued = true; requestAnimationFrame(scan); }
    list.forEach(function (m) {
      var t = m.target;
      if (t.nodeType === 1 && t.matches && t.matches(S)) countUp(t);
      Array.prototype.forEach.call(m.addedNodes, function (a) {
        if (a.nodeType !== 1) return;
        if (a.matches && a.matches(S)) countUp(a);
        $$(S, a).forEach(countUp);
      });
    });
    hello();
  }).observe(body, { childList: true, subtree: true });
  hello();

  /* ---- remember the open tab in the address (#projects, #orders ...) ---- */
  var TAB = '.tabbar button[data-t], #app .tabs[role=tablist] button[data-t]';
  function restore() {
    var h = location.hash.slice(1);
    var b = h && $$(TAB).filter(function (x) { return x.dataset.t === h; })[0];
    if (b) b.click();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(TAB);
    if (b) history.replaceState(null, '', '#' + b.dataset.t);
  });
  var app = document.getElementById('appView') || document.getElementById('app');
  if (app) {
    if (!app.hidden) restore();
    else new MutationObserver(function () { if (!app.hidden) { restore(); this.disconnect(); } }).observe(app, { attributes: true, attributeFilter: ['hidden'] });
  }
})();
