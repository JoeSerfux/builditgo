/* Shared "pro" layer: card glow + tilt, live activity notices, night mode. Skipped inside homepage previews. */
(function () {
  'use strict';
  try {
    if (window.self !== window.top) return;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    var root = document.documentElement;

    /* night mode (saved on this device) */
    var bar = document.querySelector('.demo-bar .r');
    var already = getComputedStyle(root).colorScheme === 'dark';
    try { if (!already && localStorage.getItem('bi_night') === '1') root.classList.add('night'); } catch (e) {}
    if (bar && !already) {
      var m = document.createElement('button'); m.type = 'button'; m.className = 'pro-mode'; m.textContent = '◐';
      m.setAttribute('aria-label', 'Switch light and dark mode');
      m.onclick = function () { var on = root.classList.toggle('night'); try { localStorage.setItem('bi_night', on ? '1' : '0'); } catch (e) {} };
      bar.insertBefore(m, bar.firstChild);
    }

    /* glow follows the pointer, big cards tilt (mouse only) */
    if (fine && !reduce) {
      var SP = '.card,.prod,.home,.perk,.kpi,.panel,.box,.step', TL = '.card,.prod,.home,.perk,.kpi';
      var busy = false, ev = null;
      document.addEventListener('pointermove', function (e) {
        ev = e; if (busy) return; busy = true;
        requestAnimationFrame(function () {
          busy = false; var t = ev.target.closest && ev.target.closest(SP); if (!t) return;
          t.classList.add('pro-spot');
          var r = t.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
          t.style.setProperty('--mx', x + 'px'); t.style.setProperty('--my', y + 'px');
          if (t.matches(TL)) { t.classList.add('pro-tilt'); t.style.setProperty('--ry', (x / r.width - 0.5) * 8 + 'deg'); t.style.setProperty('--rx', (0.5 - y / r.height) * 8 + 'deg'); }
        });
      }, { passive: true });
    }

    /* small "someone just did this" notices */
    var p = location.pathname, pool = {
      dental: [['Mariam booked a cleaning', 'Tomorrow, 11:15 AM'], ['Omar booked a check-up', 'Today, 4:30 PM'], ['A reminder was sent', '98% of patients show up']],
      barbershop: [['Karim has a new booking', 'Haircut and beard, 5:00 PM'], ['Youssef confirmed a kids cut', 'Saturday, 1:00 PM'], ['Omar got a 5-star review', 'Beard trim']],
      store: [['Someone in Giza ordered the Arch vase', 'Just now'], ['Dome table lamp is almost gone', 'Only a few left'], ['New order placed', 'Cash on delivery']],
      real: [['A viewing was requested in Zamalek', 'Nile-view flat'], ['Someone saved the Family villa', 'Sheikh Zayed'], ['New homes added this week', 'In New Cairo']],
      logistics: [['RL-4823 reached Giza', 'Customer notified'], ['RL-4824 delayed by 25 min', 'Reroute suggested'], ['RL-4830 delivered', 'Photo proof saved']],
      discord: [['A member opened a ticket', 'Support, just now'], ['Spam link removed', 'Logged in #mod-log'], ['New member welcomed', 'Role added']]
    };
    var key = /dental/.test(p) ? 'dental' : /barber/.test(p) ? 'barbershop' : /store/.test(p) ? 'store' : /real/.test(p) ? 'real' : /logistics/.test(p) ? 'logistics' : /discord/.test(p) ? 'discord' : '';
    if (key && !reduce) {
      var list = pool[key], n = 0, box = document.createElement('div');
      box.className = 'pro-live'; box.setAttribute('role', 'status'); box.innerHTML = '<i></i><div><span></span><small></small></div>'; document.body.appendChild(box);
      var show = function () {
        if (document.hidden || document.querySelector('dialog[open]')) return;
        var it = list[n++ % list.length]; box.querySelector('span').textContent = it[0]; box.querySelector('small').textContent = it[1];
        box.classList.add('on'); setTimeout(function () { box.classList.remove('on'); }, 4500);
      };
      setTimeout(function () { show(); setInterval(show, 14000); }, 7000);
    }
  } catch (e) { /* optional: never break a demo */ }
})();
