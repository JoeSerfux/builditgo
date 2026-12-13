(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const msg = (id, t, c) => {
    const m = $(id);
    m.textContent = t || '';
    m.className = 'msg' + (c ? ' ' + c : '');
  };
  const view = (v) => ['waitView', 'formView', 'doneView', 'badView'].forEach((x) => ($(x).hidden = x !== v));
  if (!window.supabase || !window.BUILDIT_CONFIG) {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<p style="text-align:center;margin:12vh 20px">Could not load. Check your internet connection and refresh the page.</p>',
    );
    return;
  }
  const sb = window.supabase.createClient(
    window.BUILDIT_CONFIG.SUPABASE_URL,
    window.BUILDIT_CONFIG.SUPABASE_ANON_KEY,
  );

  const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(location.search);
  const linkError =
    hash.get('error_description') ||
    query.get('error_description') ||
    hash.get('error') ||
    query.get('error');
  let ready = false;

  function bad(why) {
    if (ready) return;
    view('badView');
    if (why) $('badWhy').textContent = why;
  }
  function good() {
    ready = true;
    view('formView');
    $('p1').focus();
  }

  if (linkError) {
    const code = hash.get('error_code') || query.get('error_code') || '';
    bad(
      code === 'otp_expired'
        ? 'This reset link has expired or was already used. Some email apps open links automatically, which uses them up. Request a new one and open it right away.'
        : null,
    );
  } else {
    // Supabase reads the token from the link and fires PASSWORD_RECOVERY
    sb.auth.onAuthStateChange((ev, session) => {
      if (
        ev === 'PASSWORD_RECOVERY' ||
        (ev === 'SIGNED_IN' && session && /type=recovery/.test(location.hash + location.search))
      )
        setTimeout(good, 0);
    });
    // fallback: if no event arrives, check for a session or give up
    setTimeout(async () => {
      if (ready) return;
      const { data } = await sb.auth.getSession();
      if (data.session && /type=recovery/.test(location.hash)) good();
      else bad();
    }, 3500);
  }

  document.querySelectorAll('.pw button').forEach(
    (b) =>
      (b.onclick = () => {
        const i = $(b.dataset.for),
          show = i.type === 'password';
        i.type = show ? 'text' : 'password';
        b.textContent = show ? 'Hide' : 'Show';
      }),
  );
  $('p1').oninput = () => {
    const v = $('p1').value;
    let s = 0;
    if (v.length >= 8) s++;
    if (v.length >= 12) s++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++;
    if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++;
    document.querySelectorAll('.bars i').forEach((x, i) => x.classList.toggle('on', i < s));
  };

  $('resetForm').onsubmit = async (e) => {
    e.preventDefault();
    msg('resetMsg', '');
    const a = $('p1').value,
      b = $('p2').value;
    if (a.length < 8) return msg('resetMsg', 'Password needs at least 8 characters.', 'err');
    if (a !== b) return msg('resetMsg', 'The two passwords do not match.', 'err');
    $('saveBtn').disabled = true;
    $('saveBtn').textContent = 'Saving…';
    const { error } = await sb.auth.updateUser({ password: a });
    $('saveBtn').disabled = false;
    $('saveBtn').textContent = 'Save password';
    if (error) {
      const t = (error.message || '').toLowerCase();
      if (t.includes('same'))
        return msg('resetMsg', 'Your new password must be different from the old one.', 'err');
      if (t.includes('session') || t.includes('jwt') || error.status === 401)
        return bad('Your reset session ended. Request a new link.');
      if (t.includes('weak') || t.includes('password'))
        return msg('resetMsg', 'That password is too weak. Try a longer one.', 'err');
      return msg('resetMsg', 'Something went wrong. Please try again.', 'err');
    }
    history.replaceState(null, '', location.pathname);
    await sb.auth.signOut();
    view('doneView');
  };
})();
