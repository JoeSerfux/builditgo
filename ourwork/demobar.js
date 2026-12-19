/* Top bar on every sample project: way back to buildIt + a way to order one. Not shown inside the homepage slider. */
(function () {
  'use strict';
  if (self !== top) return;
  var css = '#dbar{position:fixed;top:0;left:0;right:0;height:42px;z-index:200;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 max(14px,3vw);background:rgba(6,8,20,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid rgba(169,139,255,.35);font:500 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#e9e6ff}' +
    '#dbar a{color:inherit;text-decoration:none;white-space:nowrap}' +
    '#dbar .b{display:inline-flex;align-items:center;gap:8px;font-weight:600;padding:7px 12px;border-radius:99px;background:rgba(169,139,255,.16);transition:background .2s}' +
    '#dbar .b:hover{background:rgba(169,139,255,.32)}' +
    '#dbar .b b{color:#c4a8ff}' +
    '#dbar .m{opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;flex:1;min-width:0}' +
    '#dbar .g{font-weight:700;padding:7px 14px;border-radius:99px;background:linear-gradient(135deg,#8b5cff,#a98bff);color:#0a0620}' +
    '#dbar .g:hover{filter:brightness(1.1)}' +
    'body{padding-top:42px}#hd,.side,.sb{top:42px!important}' +
    '@media(max-width:640px){#dbar .m{display:none}#dbar{font-size:12.5px}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);document.documentElement.style.setProperty('--bar','42px');
  var bar = document.createElement('div');
  bar.id = 'dbar';
  bar.innerHTML = '<a class="b" href="../index.html#work">← Back to <b>buildIt</b></a>' +
    '<span class="m">Sample project made by buildIt · names, prices and people are made up</span>' +
    '<a class="g" href="../index.html#plan">Get one like this →</a>';
  document.body.insertBefore(bar, document.body.firstChild);
})();
