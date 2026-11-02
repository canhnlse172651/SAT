import { Button } from '../../components';

/**
 * AC-12.7: the 3D run is paused because the device is slow — "Tiếp tục chơi" (3-2-1, not asked again in this run) or
 * "Chuyển sang Chế độ đơn giản" (a simple run is started first; only then the 3D run ends as on "Kết thúc lượt"). A
 * refused start (AC-7.10) shows its message here and leaves the 3D run paused.
 */
export function SlowDeviceDialog({
  busy,
  error,
  onResume,
  onSwitch,
}: {
  busy: boolean;
  error: string | null;
  onResume: () => void;
  onSwitch: () => void;
}) {
  return (
    <div className="run-panel" role="dialog" aria-modal="true" aria-labelledby="run-slow-title">
      <h2 id="run-slow-title" className="run-panel__title">
        Trò chơi đang chạy chậm trên thiết bị này.
      </h2>
      {error && (
        <p className="err-msg" role="alert">
          {error}
        </p>
      )}
      <Button onClick={onResume} disabled={busy} data-autofocus>
        Tiếp tục chơi
      </Button>
      <Button variant="outline" onClick={onSwitch} loading={busy}>
        Chuyển sang Chế độ đơn giản
      </Button>
    </div>
  );
}
