import { Button, Switch } from '../../components';

/**
 * AC-6.1 – AC-6.3: the "Tạm dừng" panel — "Tiếp tục" (3-2-1, then on from the same place), "Kết thúc lượt" (ends like
 * running out of lives, keeping coins and bonus) and the "Âm thanh" switch (off: listening questions come as meaning
 * questions, AC-3.5).
 */
export function PausePanel({
  sound,
  onSound,
  onResume,
  onEnd,
}: {
  sound: boolean;
  onSound: (on: boolean) => void;
  onResume: () => void;
  onEnd: () => void;
}) {
  return (
    <div className="run-panel" role="dialog" aria-modal="true" aria-labelledby="run-pause-title">
      <h2 id="run-pause-title" className="run-panel__title">
        Tạm dừng
      </h2>
      <Button onClick={onResume} data-autofocus>
        Tiếp tục
      </Button>
      <Button variant="outline" onClick={onEnd}>
        Kết thúc lượt
      </Button>
      <Switch label="Âm thanh" checked={sound} onChange={onSound} />
    </div>
  );
}
