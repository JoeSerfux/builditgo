(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const msg = (id, t, c) => {
    const m = $(id);
    m.textContent = t || '';
    m.className = 'msg' + (c ? ' ' + c : '');
  };
  if (!window.supabase || !window.BUILDIT_CONFIG) {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<p style="text-align:center;margin:12vh 20px">Could not load. Check your internet connection and refresh the page.</p>',
    );
    return;
  }
  if (location.protocol === 'file:')
    msg(
      'askMsg',
      'Open this page from your real website address, not from a file on your computer, or the email link will not work.',
      'err',
    );
  const sb = window.supabase.createClient(
    window.BUILDIT_CONFIG.SUPABASE_URL,
    window.BUILDIT_CONFIG.SUPABASE_ANON_KEY,
  );
  const RESET_URL = new URL('reset-password.html', location.href).href;
  const params = new URLSearchParams(location.search);
  if (params.get('email')) $('fEmail').value = params.get('email');
  let email = '',
    timer = null;

  function cooldown(s) {
    const b = $('resendBtn');
    clearInterval(timer);
    b.disabled = true;
    const tick = () => {
      if (s <= 0) {
        clearInterval(timer);
        b.disabled = false;
        b.textContent = 'Send again';
      } else b.textContent = 'Send again in ' + s-- + 's';
    };
    tick();
    timer = setInterval(tick, 1000);
  }
  async function send(target) {
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: RESET_URL });
    if (!error) return null;
    const t = (error.message || '').toLowerCase();
    if (error.status === 429 || t.includes('rate limit') || t.includes('security purposes'))
      return 'Too many tries. Wait a minute and try again.';
    if (t.includes('error sending') || error.status >= 500)
      return 'We could not send the email right now. Please try again later or contact us.';
    return 'Something went wrong. Please try again.';
  }
  $('askForm').onsubmit = async (e) => {
    e.preventDefault();
    msg('askMsg', '');
    email = $('fEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      return msg('askMsg', 'Please enter a valid email.', 'err');
    $('askBtn').disabled = true;
    $('askBtn').textContent = 'Sending…';
    const err = await send();
    $('askBtn').disabled = false;
    $('askBtn').textContent = 'Send reset link';
    if (err) return msg('askMsg', err, 'err');
    $('sentTo').textContent = email;
    $('askView').hidden = true;
    $('sentView').hidden = false;
    cooldown(60);
  };
  $('resendBtn').onclick = async () => {
    msg('sentMsg', '');
    $('resendBtn').disabled = true;
    const err = await send();
    if (err) {
      msg('sentMsg', err, 'err');
      cooldown(30);
      return;
    }
    msg('sentMsg', 'Sent again.', 'ok');
    cooldown(60);
  };
})();
