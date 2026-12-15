/* Shared layer: typefaces and night mode. Skipped inside homepage previews. */
(function () {
  'use strict';
  try {
    if (window.self !== window.top) return;
    var root = document.documentElement;
    /* each project gets its own typeface */
    var faces = { 'game-store': 'Chakra Petch', 'home-goods-store': 'Fraunces', 'dental-clinic': 'Figtree', 'barbershop-booking': 'Oswald', 'real-estate': 'Libre Caslon Text', 'logistics-dashboard': 'IBM Plex Sans', 'discord-bot': 'Space Grotesk', 'admin-demo': 'Public Sans' };
    var face = faces[location.pathname.split('/').pop().replace('.html', '')];
    if (face) {
      var f = document.createElement('link'); f.rel = 'stylesheet';
      f.href = 'https://fonts.googleapis.com/css2?family=' + face.replace(/ /g, '+') + ':wght@400;700&display=swap';
      document.head.appendChild(f);
      root.style.setProperty('--fh', "'" + face + "', system-ui, sans-serif");
    }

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

      } catch (e) { /* optional: never break a demo */ }
})();
