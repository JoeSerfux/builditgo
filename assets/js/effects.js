/* ===== buildIt EXTRA EFFECTS script ===== */
(function () {
  'use strict';
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

    /* split the hero title into words that fly in */
    const h1 = $('.hero h1');
    if (h1) {
      let i = 0;
      Array.from(h1.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) frag.append(t);
            else {
              const w = document.createElement('em');
              w.className = 'w';
              w.textContent = t;
              w.style.setProperty('--i', i++);
              frag.append(w);
            }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          n.style.setProperty('--i', i++);
        }
      });
    }

    /* background layers */
    const bar = document.createElement('div');
    bar.id = 'fx-bar';
    const aur = document.createElement('div');
    aur.className = 'aurora';
    aur.innerHTML = '<i></i><i></i><i></i>';
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.prepend(bar, aur, glow);

    /* scroll reveal with stagger */
    const targets = $$(
      'section h2, section .lead, .grid > .card, .steps > .step, .faq details, .conf .opts, .conf .sum, .final > div',
    );
    targets.forEach((el) => {
      const sibs = Array.from(el.parentNode.children);
      el.style.setProperty('--rd', Math.min(sibs.indexOf(el), 6) * 0.09 + 's');
      el.classList.add('rv');
    });
    const show = (el) => el.classList.add('in');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              show(e.target);
              io.unobserve(e.target);
            }
          }),
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      );
      targets.forEach((el) => io.observe(el));
    } else targets.forEach(show);
    setTimeout(() => targets.forEach(show), 6000); // safety net

    /* tilt + spotlight cards, magnetic buttons, hero parallax (mouse only) */
    if (fine) {
      $$('#services .card, #work .card, #pricing .card, .step').forEach((c) => {
        c.classList.add('tilt');
        if (!c.classList.contains('hl')) c.classList.add('spot');
        c.addEventListener('pointermove', (e) => {
          const r = c.getBoundingClientRect(),
            x = e.clientX - r.left,
            y = e.clientY - r.top;
          c.style.setProperty('--mx', x + 'px');
          c.style.setProperty('--my', y + 'px');
          c.style.setProperty('--ry', (x / r.width - 0.5) * 9 + 'deg');
          c.style.setProperty('--rx', (0.5 - y / r.height) * 9 + 'deg');
        });
        c.addEventListener('pointerleave', () => {
          c.style.setProperty('--rx', '0deg');
          c.style.setProperty('--ry', '0deg');
          c.style.setProperty('--my', '-60%');
        });
      });
      $$('.btn').forEach((b) => {
        b.addEventListener('pointermove', (e) => {
          const r = b.getBoundingClientRect();
          b.style.translate =
            (e.clientX - r.left - r.width / 2) * 0.22 +
            'px ' +
            (e.clientY - r.top - r.height / 2) * 0.32 +
            'px';
        });
        b.addEventListener('pointerleave', () => {
          b.style.translate = '';
        });
      });
      const hero = $('.hero');
      let mx = innerWidth / 2,
        my = innerHeight / 2,
        tick = false;
      addEventListener(
        'pointermove',
        (e) => {
          mx = e.clientX;
          my = e.clientY;
          glow.classList.add('on');
          if (tick) return;
          tick = true;
          requestAnimationFrame(() => {
            tick = false;
            glow.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
            if (hero) {
              const r = hero.getBoundingClientRect();
              if (r.bottom > 0 && r.top < innerHeight) {
                const nx = mx / innerWidth - 0.5,
                  ny = my / innerHeight - 0.5;
                hero.style.setProperty('--sy', nx * 8 + 'deg');
                hero.style.setProperty('--sx', -ny * 6 + 'deg');
                hero.style.setProperty('--tx', nx * -22 + 'px');
                hero.style.setProperty('--ty2', ny * -14 + 'px');
              }
            }
          });
        },
        { passive: true },
      );
    }

    /* scroll: progress bar, nav shadow, active link, aurora parallax */
    const nav = $('.nav'),
      links = $$('.nav nav a[href^="#"]:not(.btn)');
    const secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
    let st = false;
    const onScroll = () => {
      st = false;
      const max = document.documentElement.scrollHeight - innerHeight,
        y = scrollY;
      // set on the bar only: a variable on <html> restyles the whole page on every frame
      bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      if (nav) nav.classList.toggle('scrolled', y > 10);
      let cur = null;
      secs.forEach((s) => {
        if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id;
      });
      links.forEach((a) => a.classList.toggle('act', a.getAttribute('href') === '#' + cur));
    };
    addEventListener(
      'scroll',
      () => {
        if (!st) {
          st = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true },
    );
    onScroll();

    /* pause looping animations while they are off screen */
    if ('IntersectionObserver' in window) {
      const idle = new IntersectionObserver((es) =>
        es.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)),
      );
      $$('.stage, .mq, #plan, .final').forEach((el) => idle.observe(el));
    }

    /* calculator price pops when it changes */
    const price = document.getElementById('price');
    if (price)
      new MutationObserver(() => {
        price.classList.remove('bump');
        void price.offsetWidth;
        price.classList.add('bump');
      }).observe(price, { childList: true, characterData: true, subtree: true });
  } catch (e) {
    /* effects are optional: never break the site */
  }
})();