// 025 REQ-5: "Thử lại" and the network coming back reload the address the user opened (same screen, same sign-in).
(function () {
  var retry = document.getElementById('retry');
  var still = document.getElementById('still');

  function reachable() {
    return fetch('/api/health', { cache: 'no-store', credentials: 'same-origin' })
      .then(function (res) {
        return res.ok;
      })
      .catch(function () {
        return false;
      });
  }

  retry.addEventListener('click', function () {
    retry.disabled = true;
    (navigator.onLine ? reachable() : Promise.resolve(false)).then(function (ok) {
      if (ok) {
        location.reload();
        return;
      }
      retry.disabled = false;
      still.hidden = false;
    });
  });

  window.addEventListener('online', function () {
    location.reload();
  });
})();
