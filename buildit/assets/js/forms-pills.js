(function () {
  'use strict';
  const groups = Array.from(document.querySelectorAll('.pills[data-for]'));
  const opts = Array.from(document.querySelectorAll('#opts .svc-head'));
  const nameOf = (o) => o.dataset.name;
  const optByName = {};
  opts.forEach((o) => {
    optByName[nameOf(o)] = o;
  });

  const sync = (g) => {
    const hidden = document.querySelector('input[type="hidden"][data-field="' + g.dataset.for + '"]');
    hidden.value = Array.from(g.querySelectorAll('.pill'))
      .filter((p) => p.getAttribute('aria-pressed') === 'true')
      .map((p) => p.textContent)
      .join(', ');
  };

  groups.forEach((g) => {
    const pills = Array.from(g.querySelectorAll('.pill'));
    pills.forEach((p) =>
      p.addEventListener('click', () => {
        const on = p.getAttribute('aria-pressed') !== 'true';
        if (!g.dataset.multi) pills.forEach((o) => o.setAttribute('aria-pressed', 'false'));
        p.setAttribute('aria-pressed', on);
        sync(g);
        // pill -> planner: click the matching planner option if it is out of step
        const o = optByName[p.textContent];
        if (o && (o.getAttribute('aria-pressed') === 'true') !== on) o.click();
      }),
    );
    document.addEventListener('bi:reset', () => {
      pills.forEach((o) => o.setAttribute('aria-pressed', 'false'));
      sync(g);
    });
  });

  // planner -> pills: runs after the planner has updated itself
  const interest = document.querySelector('.pills[data-for="interest"]');
  const box = document.getElementById('opts');
  if (interest && box)
    box.addEventListener('click', () => {
      interest.querySelectorAll('.pill').forEach((p) => {
        const o = optByName[p.textContent];
        if (o) p.setAttribute('aria-pressed', o.getAttribute('aria-pressed'));
      });
      sync(interest);
    });
})();
