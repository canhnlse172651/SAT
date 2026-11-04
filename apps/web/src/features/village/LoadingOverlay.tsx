import { useEffect, useRef } from 'react';
import { Button } from '../../components';
import { VILLAGE_TEXT } from './village-items';

/**
 * The full-window loading screen between S26 and a lobby (019 AC-7.1 – AC-7.3): "Đang tải {tên}…" with a progress
 * indicator, announced to screen readers (NFR-6); on failure or after 15 s "Không tải được {tên}. Vui lòng thử lại." with
 * "Thử lại" and "Quay lại bản đồ".
 */
export function LoadingOverlay({
  name,
  failed,
  onRetry,
  onBack,
}: {
  name: string;
  failed: boolean;
  onRetry: () => void;
  onBack: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (failed) panel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    else panel.current?.focus();
  }, [failed]);
  return (
    <div className="village-loading" data-loading={failed ? 'failed' : 'loading'}>
      <div ref={panel} tabIndex={-1} className="village-loading__panel">
        {failed ? (
          <>
            <p className="village-loading__text" role="alert">
              {VILLAGE_TEXT.loadFailed(name)}
            </p>
            <div className="village-loading__actions">
              <Button onClick={onRetry}>
                {VILLAGE_TEXT.retry}
              </Button>
              <Button variant="outline" onClick={onBack}>
                {VILLAGE_TEXT.backToMap}
              </Button>
            </div>
          </>
        ) : (
          <>
            <span
              className="village-loading__spinner"
              role="progressbar"
              aria-label={VILLAGE_TEXT.loading(name)}
            />
            <p className="village-loading__text" role="status" aria-live="polite">
              {VILLAGE_TEXT.loading(name)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
