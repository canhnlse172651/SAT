// 019 AC-4.7 / NFR-1: S26 opened at its address (a reload, a link, the installed app, and the one automatic reload when
// its 3D files cannot be fetched — QA TC-099) would show an empty page until the app's code is in, seconds on a phone
// network. This static script — run before the app — shows the same "Đang tải Giải trí…" screen from the first paint,
// and takes it away as soon as the map's own loading or error screen is there, or the app went to another address.
// A classic script from the web root (the API's Content-Security-Policy refuses inline scripts), first in <head>: the
// page's first request, a few hundred bytes, so it never waits behind the app's scripts (at the end of <body> it held
// them until ≈ 1,6 s; `async` let the app's files go first and left the page empty after the automatic reload — TC-099).
// <body> does not exist yet when it runs, so the screen hangs from <html> (fixed, over the whole window).
(function () {
  var S26 = '/giai-tri';
  var handedOver = function () {
    return document.querySelector('.village-loading, [data-scene3d="error"]');
  };
  try {
    if (location.pathname.replace(/\/+$/, '') !== S26 || handedOver()) return;
    // AC-4.7: no loading screen on a device that cannot draw 3D (the map shows its 3D error screen instead)
    var probe = document.createElement('canvas');
    var gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return;
    var lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  } catch {
    return;
  }

  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var style = document.createElement('style');
  style.textContent =
    '.boot-splash{position:fixed;inset:0;z-index:10;display:grid;place-items:center;padding:16px;' +
    'background:#cfe6f2;color:#1a2130;font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.boot-splash__panel{display:grid;justify-items:center;gap:12px;max-width:420px;text-align:center}' +
    '.boot-splash__spinner{width:56px;height:56px;box-sizing:border-box;border:6px solid #fff;' +
    'border-top-color:#c0362c;border-radius:50%' +
    (still ? '' : ';animation:boot-splash-spin .9s linear infinite') +
    '}' +
    '.boot-splash__text{margin:0;font-size:1.125rem;font-weight:700}' +
    '@keyframes boot-splash-spin{to{transform:rotate(360deg)}}';
  document.head.appendChild(style);

  var splash = document.createElement('div');
  splash.className = 'boot-splash';
  var panel = document.createElement('div');
  panel.className = 'boot-splash__panel';
  var spinner = document.createElement('span');
  spinner.className = 'boot-splash__spinner';
  spinner.setAttribute('aria-hidden', 'true');
  var text = document.createElement('p');
  text.className = 'boot-splash__text';
  text.setAttribute('role', 'status');
  text.textContent = 'Đang tải Giải trí…';
  panel.appendChild(spinner);
  panel.appendChild(text);
  splash.appendChild(panel);
  (document.body || document.documentElement).appendChild(splash);

  var began = Date.now();
  var timer = setInterval(function () {
    var left = location.pathname.replace(/\/+$/, '') !== S26;
    if (handedOver() || left || Date.now() - began > 20000) {
      clearInterval(timer);
      splash.remove();
      style.remove();
    }
  }, 50);
})();
