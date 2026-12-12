import { useEffect, useState } from 'react';
import { Button } from '../../components';
import { OfflineState } from './OfflineState';
import { serverReachable } from './reachable';
import './pwa.css';

type Cause = 'checking' | 'offline' | 'update';

/**
 * A screen's code could not be downloaded. Without network (or without an answer from SAT) → "Không có kết nối mạng"
 * (025 AC-5.6); with SAT reachable the file is gone because a new release replaced it → "Đã có phiên bản mới của SAT."
 * with "Tải lại", which opens the same address on the new release (AC-7.3).
 */
export function LoadFailure() {
  const [cause, setCause] = useState<Cause>(() => (navigator.onLine ? 'checking' : 'offline'));

  useEffect(() => {
    if (cause !== 'checking') return;
    let gone = false;
    void serverReachable().then((ok) => {
      if (!gone) setCause(ok ? 'update' : 'offline');
    });
    return () => {
      gone = true;
    };
  }, [cause]);

  if (cause === 'checking') return <p role="status">Đang tải…</p>;
  if (cause === 'offline') return <OfflineState />;
  return (
    <main className="pwa-state" role="alert">
      <span className="pwa-state__logo" lang="zh-Hans" aria-hidden="true">
        汉
      </span>
      <h1 className="pwa-state__title">Đã có phiên bản mới của SAT.</h1>
      <Button onClick={() => window.location.reload()}>Tải lại</Button>
    </main>
  );
}
