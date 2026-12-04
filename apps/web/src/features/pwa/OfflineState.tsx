import { useEffect, useState } from 'react';
import { Button } from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { serverReachable } from './reachable';
import './pwa.css';

/**
 * 025 REQ-5 in the app: the screen the user wanted could not load for lack of network. Full window, no data (AC-5.3);
 * "Thử lại" and the network coming back both reload the same address (AC-5.4, AC-5.5, AC-5.6).
 * public/offline.html is the same state served by the service worker when the app itself cannot load.
 */
export function OfflineState() {
  useDocumentTitle('Không có kết nối mạng');
  const [still, setStill] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const back = () => window.location.reload();
    window.addEventListener('online', back);
    return () => window.removeEventListener('online', back);
  }, []);

  const retry = async () => {
    setBusy(true);
    const ok = navigator.onLine && (await serverReachable());
    if (ok) {
      window.location.reload();
      return;
    }
    setBusy(false);
    setStill(true);
  };

  return (
    <main className="pwa-state" role="alert">
      <span className="pwa-state__logo" lang="zh-Hans" aria-hidden="true">
        汉
      </span>
      <h1 className="pwa-state__title">Không có kết nối mạng</h1>
      <p className="pwa-state__text">Kiểm tra Wi-Fi hoặc dữ liệu di động rồi thử lại.</p>
      {still && <p className="pwa-state__still">Vẫn chưa có kết nối mạng.</p>}
      <Button onClick={() => void retry()} disabled={busy}>
        Thử lại
      </Button>
    </main>
  );
}
