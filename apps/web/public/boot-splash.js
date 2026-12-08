// 019 AC-4.7 (QA TC-099): S26 reloads itself once when its 3D files cannot be fetched (V26-99 P3-2). Until the app has
// started again the page would be empty, so this static script — loaded before the app — shows the same
// "Đang tải Giải trí…" screen at once, and takes it away as soon as the map's own loading or error screen is there.
// A classic script from the web root: the API's Content-Security-Policy refuses inline scripts.
(function () {
  var S26 = '/giai-tri';
  try {
    var mark = Number(sessionStorage.getItem('sat.chunkReload'));
    var start = performance.timeOrigin || Date.now();
    // the same test as pageLoadedByChunkReload() in src/lib/load-with-retry.ts
    if (!mark || mark > start + 1000 || start - mark > 15000) return;
    if (location.pathname.replace(/\/+$/, '') !== S26) return;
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
  document.body.appendChild(splash);

  var began = Date.now();
  var timer = setInterval(function () {
    var handedOver = document.querySelector('.village-loading, [data-scene3d="error"]');
    var left = location.pathname.replace(/\/+$/, '') !== S26;
    if (handedOver || left || Date.now() - began > 20000) {
      clearInterval(timer);
      splash.remove();
      style.remove();
    }
  }, 50);
})();
