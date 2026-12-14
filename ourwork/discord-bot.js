(function () {
  'use strict';
  const $ = (id) => document.getElementById(id),
    log = $('log');
  const COL = ['#5865f2', '#3ba55d', '#eb459e', '#faa61a', '#ed4245'];
  const now = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  let tickets = 1041,
    xp = 1240,
    cur = 'general';
  const rooms = {};

  function addRoom(name) {
    const box = el('div');
    box.style.display = 'contents';
    const tab = el('button', '', '# ' + name);
    tab.type = 'button';
    tab.onclick = () => go(name);
    $('chans').appendChild(tab);
    rooms[name] = { box, tab };
  }
  function go(name) {
    cur = name;
    log.replaceChildren(rooms[name].box);
    Object.keys(rooms).forEach((k) => rooms[k].tab.classList.toggle('on', k === name));
    rooms[name].tab.classList.remove('new');
    $('head').textContent = '# ' + name;
    log.scrollTop = log.scrollHeight;
  }
  function msg(room, name, text, opt) {
    opt = opt || {};
    if (!rooms[room]) return null;
    const m = el('div', 'm');
    const av = el('div', 'av', name[0]);
    av.style.background = opt.bot ? '#5865f2' : COL[name.charCodeAt(0) % COL.length];
    const b = el('div'),
      h = el('div');
    h.appendChild(el('b', '', name));
    if (opt.bot) h.appendChild(el('span', 'tag', 'BOT'));
    h.appendChild(el('time', '', now()));
    b.append(h, el('div', 't', text || ''));
    if (opt.card) {
      const c = el('div', 'card2');
      c.append(el('b', '', opt.card[0]), el('div', '', opt.card[1] || ''));
      if (opt.bar != null) {
        const bar = el('div', 'bar'),
          i = el('i');
        bar.appendChild(i);
        c.appendChild(bar);
        setTimeout(() => (i.style.width = opt.bar + '%'), 60);
      }
      if (opt.poll) c.appendChild(opt.poll);
      b.appendChild(c);
    }
    m.append(av, b);
    rooms[room].box.appendChild(m);
    if (room === cur) log.scrollTop = log.scrollHeight;
    else rooms[room].tab.classList.add('new');
    return m;
  }
  function bot(room, text, opt) {
    const ty = msg(room, 'Nova', 'typing…', { bot: true });
    if (!ty) return;
    ty.querySelector('.t').className = 'typing';
    setTimeout(() => {
      ty.remove();
      msg(room, 'Nova', text, Object.assign({ bot: true }, opt));
    }, 550);
  }
  const modlog = (text) => msg('mod-log', 'Nova', text, { bot: true });

  function poll(question) {
    const box = el('div', 'poll');
    const opts = ['Yes', 'No', 'Maybe'],
      votes = [4, 2, 1];
    let mine = -1;
    const draw = () => {
      const total = votes.reduce((a, b) => a + b, 0);
      box.replaceChildren();
      opts.forEach((o, i) => {
        const pct = Math.round((votes[i] / total) * 100);
        const b = el('button', '', (mine === i ? '✓ ' : '') + o + '  ' + pct + '% (' + votes[i] + ')');
        b.type = 'button';
        b.style.background = 'linear-gradient(90deg,#5865f2 ' + pct + '%,#404249 ' + pct + '%)';
        b.onclick = () => {
          if (mine > -1) votes[mine]--;
          mine = i;
          votes[i]++;
          draw();
        };
        box.appendChild(b);
      });
    };
    draw();
    return { card: ['📊 ' + question, 'Tap to vote'], poll: box };
  }

  const CMD = {
    '/help': (a, r) =>
      bot(r, 'Here is what I can do:', {
        card: ['Commands', '/ticket  open a support ticket\n/close  close the ticket\n/rank  see your level\n/poll question  start a poll\n/warn @name reason  warn a member\n/giveaway  start a giveaway'],
      }),
    '/ticket': (a, r) => {
      const name = 'ticket-' + ++tickets;
      addRoom(name);
      bot(r, 'Your ticket is open.', { card: ['Ticket #' + tickets, 'Open # ' + name + ' in the channel list.'] });
      bot(name, 'Hi! Tell us what you need help with. Type /close when you are done.');
      modlog('Ticket #' + tickets + ' opened.');
    },
    '/close': (a, r) => {
      if (r.indexOf('ticket-') !== 0) return bot(r, 'Use /close inside a ticket channel.');
      rooms[r].tab.remove();
      delete rooms[r];
      modlog(r + ' closed. Transcript saved.');
      go('general');
      window.toast('Ticket closed');
    },
    '/rank': (a, r) => {
      xp += 35;
      bot(r, '', {
        card: ['You, level 7', xp.toLocaleString('en-US') + ' XP · ' + Math.max(0, 1400 - xp) + ' XP to level 8'],
        bar: Math.min(100, Math.round((xp - 1000) / 4)),
      });
    },
    '/poll': (a, r) => bot(r, '', poll(a.join(' ') || 'Movie night on Friday?')),
    '/giveaway': (a, r) => bot(r, 'Giveaway started.', { card: ['Prize: 1 month of Nitro', 'Ends in 10 minutes. Members enter with one tap.'] }),
    '/warn': (a, r) => {
      const who = (a[0] || '').replace('@', '') || 'member';
      const line = who + ' was warned (' + (a.slice(1).join(' ') || 'no reason given') + ').';
      bot(r, '', { card: ['Warning issued', line + ' Logged in #mod-log.'] });
      modlog(line);
    },
  };
  function run(text) {
    text = text.trim();
    $('hints').replaceChildren();
    if (!text) return;
    const room = cur;
    msg(room, 'You', text);
    const p = text.split(/\s+/),
      c = p[0].toLowerCase();
    if (Object.prototype.hasOwnProperty.call(CMD, c)) CMD[c](p.slice(1), room);
    else if (c[0] === '/') bot(room, 'I do not know that command. Try /help.');
  }
  $('f').onsubmit = (e) => {
    e.preventDefault();
    run($('in').value);
    $('in').value = '';
  };
  $('in').oninput = () => {
    const v = $('in').value.toLowerCase();
    $('hints').replaceChildren();
    if (v[0] !== '/' || v.includes(' ')) return;
    Object.keys(CMD)
      .filter((c) => c.startsWith(v))
      .forEach((c) => {
        const b = el('button', '', c);
        b.type = 'button';
        b.onclick = () => {
          $('in').value = c + ' ';
          $('in').focus();
          $('hints').replaceChildren();
        };
        $('hints').appendChild(b);
      });
  };
  [
    ['/help', () => run('/help')],
    ['/ticket', () => run('/ticket')],
    ['/poll', () => run('/poll')],
    ['/rank', () => run('/rank')],
    [
      'Send a spam link',
      () => {
        const room = cur;
        const m = msg(room, 'Mark', 'FREE GIFTS!! click here http://free-gifts.example');
        setTimeout(() => {
          m.classList.add('gone');
          bot(room, '', { card: ['Message removed', 'Mark was muted for 10 minutes: links are not allowed here.'] });
          modlog('Removed a spam link from Mark.');
        }, 700);
      },
    ],
    [
      'Join as a new member',
      () => {
        go('welcome');
        msg('welcome', 'Sam', 'joined the server');
        bot('welcome', 'Welcome to Nova Community, Sam!', { card: ['Role added', 'You are now a Member. Say hi in #general and read #rules.'] });
      },
    ],
  ].forEach((x) => {
    const b = el('button', '', x[0]);
    b.type = 'button';
    b.onclick = x[1];
    $('chips').appendChild(b);
  });
  ['welcome', 'general', 'support', 'rules', 'mod-log'].forEach(addRoom);
  msg('rules', 'Nova', 'Be kind. No spam. No links from new members.', { bot: true });
  msg('support', 'Nova', 'Need help? Type /ticket to open a private channel.', { bot: true });
  go('general');
  msg('general', 'Nova', 'Hi everyone! Try a command like /help, or use the buttons under the chat.', { bot: true });
})();