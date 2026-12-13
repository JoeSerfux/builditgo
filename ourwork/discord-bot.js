(function () {
  'use strict';
  const $ = (id) => document.getElementById(id),
    log = $('log');
  const COL = ['#5865f2', '#3ba55d', '#eb459e', '#faa61a', '#ed4245'];
  const now = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  let tickets = 1041,
    xp = 1240;
  function msg(name, text, opt) {
    opt = opt || {};
    const m = document.createElement('div');
    m.className = 'm';
    const av = document.createElement('div');
    av.className = 'av';
    av.style.background = opt.bot ? '#5865f2' : COL[(name.charCodeAt(0) || 0) % COL.length];
    av.textContent = name[0];
    const b = document.createElement('div');
    const h = document.createElement('div');
    const n = document.createElement('b');
    n.textContent = name;
    h.appendChild(n);
    if (opt.bot) {
      const t = document.createElement('span');
      t.className = 'tag';
      t.textContent = 'BOT';
      h.appendChild(t);
    }
    const tm = document.createElement('time');
    tm.textContent = now();
    h.appendChild(tm);
    const t = document.createElement('div');
    t.className = 't';
    t.textContent = text || '';
    b.append(h, t);
    if (opt.card) {
      const c = document.createElement('div');
      c.className = 'card2';
      const ct = document.createElement('b');
      ct.textContent = opt.card[0];
      const cd = document.createElement('div');
      cd.textContent = opt.card[1];
      c.append(ct, cd);
      if (opt.bar != null) {
        const bar = document.createElement('div');
        bar.className = 'bar';
        const i = document.createElement('i');
        bar.appendChild(i);
        c.appendChild(bar);
        setTimeout(() => (i.style.width = opt.bar + '%'), 60);
      }
      b.appendChild(c);
    }
    m.append(av, b);
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function bot(text, card, bar, delay) {
    const ty = msg('Nova', '', { bot: true });
    const tt = ty.querySelector('.t');
    tt.className = 'typing';
    tt.textContent = 'typing…';
    setTimeout(() => {
      ty.remove();
      msg('Nova', text, { bot: true, card: card, bar: bar });
    }, delay || 550);
  }
  const CMD = {
    '/help': () =>
      bot('Here is what I can do:', [
        'Commands',
        '/ticket  open a support ticket\n/rank  see your level\n/warn @name reason  warn a member\n/giveaway  start a giveaway',
      ]),
    '/ticket': () => {
      tickets++;
      bot('Your ticket is open.', [
        'Ticket #' + tickets,
        'A private channel was created. A staff member will join soon.',
      ]);
    },
    '/rank': () => {
      xp += 35;
      bot(
        '',
        ['You, level 7', xp.toLocaleString('en-US') + ' XP · ' + Math.max(0, 1400 - xp) + ' XP to level 8'],
        Math.min(100, Math.round((xp - 1000) / 4)),
      );
    },
    '/giveaway': () =>
      bot('Giveaway started.', [
        'Prize: 1 month of Nitro',
        'Ends in 10 minutes. Members enter with one tap.',
      ]),
    '/warn': (a) => {
      const who = (a[0] || '').replace('@', '') || 'member';
      bot('', [
        'Warning issued',
        who + ' was warned (' + (a.slice(1).join(' ') || 'no reason given') + '). Logged in #mod-log.',
      ]);
    },
  };
  function run(text) {
    text = text.trim();
    if (!text) return;
    msg('You', text);
    const p = text.split(/\s+/),
      c = p[0].toLowerCase();
    if (CMD[c]) CMD[c](p.slice(1));
    else if (c[0] === '/') bot('I do not know that command. Try /help.');
  }
  $('f').onsubmit = (e) => {
    e.preventDefault();
    run($('in').value);
    $('in').value = '';
  };
  [
    ['/help', () => run('/help')],
    ['/ticket', () => run('/ticket')],
    ['/rank', () => run('/rank')],
    ['/giveaway', () => run('/giveaway')],
    [
      'Send a spam link',
      () => {
        const m = msg('Mark', 'FREE GIFTS!! click here http://free-gifts.example');
        setTimeout(() => {
          m.classList.add('gone');
          bot('', ['Message removed', 'Mark was muted for 10 minutes: links are not allowed here.']);
        }, 700);
      },
    ],
    [
      'Join as a new member',
      () => {
        msg('Sam', 'joined the server');
        bot('Welcome to Nova Community, Sam!', [
          'Role added',
          'You are now a Member. Say hi in #general and read #rules.',
        ]);
      },
    ],
  ].forEach((x) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = x[0];
    b.onclick = x[1];
    $('chips').appendChild(b);
  });
  msg('Nova', 'Hi everyone! Try a command like /help, or use the buttons under the chat.', { bot: true });
})();
