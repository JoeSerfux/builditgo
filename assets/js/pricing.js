/* Pricing page: builds the cards from the same data as the planner (assets/js/site-content.js).
   Change prices there and this page follows. */
(function () {
  var d = window.SITE_DATA && window.SITE_DATA.planner;
  if (!d) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var box = document.getElementById('cards');
  if (box) d.parts.forEach(function (p, i) {
    var c = el('article', 'pc'); c.style.animationDelay = (i * 70) + 'ms';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(NS, 'path'); path.setAttribute('d', p.icon || ''); svg.appendChild(path);
    c.appendChild(svg);
    c.appendChild(el('h3', '', p.name));
    c.appendChild(el('p', '', p.desc));
    if (p.weeks) c.appendChild(el('div', 'range', 'About ' + p.weeks + (p.weeks === 1 ? ' week' : ' weeks') + ' to build'));
    var from = el('div', 'from', 'Starting at'); from.appendChild(el('b', '', (d.currency || '$') + p.price)); c.appendChild(from);
    var ul = el('ul'); (p.includes || []).forEach(function (t) { ul.appendChild(el('li', '', t)); }); c.appendChild(ul);
    var a = el('a', 'btn', 'Plan this'); a.href = 'index.html#plan'; c.appendChild(a);
    box.appendChild(c);
  });
  var care = d.care, t = document.getElementById('careTitle'), x = document.getElementById('careText');
  if (care && t && x) { t.textContent = care.name + ', ' + (d.currency || '$') + care.price + ' a month'; x.textContent = care.desc; }
})();
