/* Pricing page: reads every price from site-content.js, so the two always agree. */
(function () {
  'use strict';
  var D = window.SITE_DATA.planner;
  var money = function (n) { return D.currency + Number(n).toLocaleString('en-US'); };
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  D.parts.forEach(function (p, i) {
    var c = el('article', 'pc');
    c.style.setProperty('--i', i);
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', p.icon);
    s.appendChild(path);
    c.append(s, el('h3', '', p.name), el('p', '', p.desc));
    var from = el('div', 'from', 'Starting at');
    from.appendChild(el('b', '', money(p.price)));
    c.appendChild(from);
    c.appendChild(el('div', 'range', 'Most projects: ' + money(p.min) + ' to ' + money(p.max) + ' · about ' + p.weeks + (p.weeks === 1 ? ' week' : ' weeks')));
    var ul = el('ul');
    p.includes.forEach(function (t) { ul.appendChild(el('li', '', t)); });
    c.appendChild(ul);
    var a = el('a', 'btn', 'Plan your ' + p.name.toLowerCase());
    a.href = 'index.html#plan';
    c.appendChild(a);
    document.getElementById('cards').appendChild(c);
  });
  document.getElementById('careTitle').textContent = D.care.name + ': ' + money(D.care.price) + ' a month';
  document.getElementById('careText').textContent = D.care.desc;
})();
