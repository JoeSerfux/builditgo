/* Shows WhatsApp, Telegram and Discord links from BUILDIT_CONFIG.CONTACT (empty ones are hidden). */
(function () {
  'use strict';
  var c = (window.BUILDIT_CONFIG && window.BUILDIT_CONFIG.CONTACT) || {};
  var ar = document.documentElement.lang === 'ar';
  var list = [
    ['whatsapp', 'WhatsApp', c.whatsapp && 'https://wa.me/' + String(c.whatsapp).replace(/\D/g, ''), 'M12 3a9 9 0 00-7.7 13.6L3 21l4.5-1.2A9 9 0 1012 3zm-2.6 5.2c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.8 1.5 1.9 2.4 3.3 3l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.2.2.5-.2.9-1 1.5-2 1.4-3-.4-5.6-3-6-6-.1-1 .5-1.8 1-2z'],
    ['telegram', 'Telegram', c.telegram && 'https://t.me/' + String(c.telegram).replace(/^@/, ''), 'M21 4L3 11l5 2 2 6 3-4 5 4zM8 13l9-6-7 8'],
    ['discord', 'Discord', c.discord, 'M7 7c3-1.5 7-1.5 10 0 2 3 3 6 3 9-1.500 1.200-3 1.800-4.500 2l-1-2c-1 .3-2 .3-3 0l-1 2c-1.500-.2-3-.8-4.500-2 0-3 1-6 3-9zM9.500 12.500h.01M14.500 12.500h.01']
  ];
  document.querySelectorAll('[data-contact]').forEach(function (box) {
        box.innerHTML = list.map(function (x) {
      if (!x[2]) return '<span class="chan soon ' + x[0] + '" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + x[3] + '"/></svg>' + x[1] + '<small>' + (ar ? 'قريبًا' : 'Soon') + '</small></span>';
      return '<a class="chan ' + x[0] + '" href="' + x[2] + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + x[3] + '"/></svg>' + x[1] + '</a>';
    }).join('');
  });
})();
