/* PLACE ORDER button.
   Logged in      -> "Place order" opens the checkout page (checkout.html).
   Not logged in  -> "Log in to order": sign in first, then the checkout opens. */
(function () {
  var btn = document.getElementById('order-plan');
  if (!btn) return;
  var logged = false;
  try {
    var C = window.BUILDIT_CONFIG,
      ref = new URL(C.SUPABASE_URL).hostname.split('.')[0];
    var s = JSON.parse(localStorage.getItem('sb-' + ref + '-auth-token') || 'null');
    logged = !!(s && s.user && s.refresh_token);
  } catch (e) {}
  btn.textContent = logged ? 'Place order' : 'Log in to order';
  var hint = document.getElementById('order-hint');
  if (hint)
    hint.textContent = logged
      ? 'Next: choose how to pay.'
      : 'You need a free account to order. It takes a minute.';
  btn.addEventListener('click', function () {
    var pl = window.biPlan && window.biPlan();
    if (!pl || !pl.items.length) return;
    try {
      pl.t = Date.now();
      localStorage.setItem('bi_checkout', JSON.stringify(pl));
      if (!logged) localStorage.setItem('bi_after_login', 'checkout');
    } catch (e) {}
    location.href = logged ? 'checkout.html' : 'account.html';
  });
})();
