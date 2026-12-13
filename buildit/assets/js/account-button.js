/* logged in? show an account button instead of Log in / Create account */
(function () {
  try {
    var C = window.BUILDIT_CONFIG;
    if (!C || !C.SUPABASE_URL) return;
    var ref = new URL(C.SUPABASE_URL).hostname.split('.')[0];
    var raw = localStorage.getItem('sb-' + ref + '-auth-token');
    if (!raw) return;
    var sess = JSON.parse(raw);
    if (!sess || !sess.user || !sess.refresh_token) return;
    var admin = sess.user.email === C.ADMIN_EMAIL;
    var href = admin ? 'admin-portal.html' : 'account.html',
      label = admin ? 'Admin' : 'My account';
    var top = document.querySelector('.navlogin');
    if (top) {
      top.href = href;
      top.setAttribute('aria-label', label + ' (' + sess.user.email + ')');
      top.title = label;
      top.innerHTML =
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:7px"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>' +
        label;
    }
    var menu = document.getElementById('menu'),
      cta = menu.querySelector('a.btn');
    var out = document.createElement('a');
    out.className = 'acct';
    out.href = '#';
    out.textContent = 'Sign out';
    out.addEventListener('click', function (e) {
      e.preventDefault();
      try {
        fetch(C.SUPABASE_URL + '/auth/v1/logout?scope=local', {
          method: 'POST',
          headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + sess.access_token },
        }).catch(function () {});
      } catch (x) {}
      localStorage.removeItem('sb-' + ref + '-auth-token');
      setTimeout(function () {
        location.reload();
      }, 150);
    });
    menu.insertBefore(out, cta);
    var acct = document.querySelectorAll('#menu a.acct');
    if (acct.length) {
      acct[0].href = href;
      acct[0].textContent = label + ' & settings';
      for (var i = 1; i < acct.length; i++) acct[i].remove();
    }
  } catch (e) {
    /* never break the site */
  }
})();
