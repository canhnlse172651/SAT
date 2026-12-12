import { HSK_BANDS, type HskBand, hskLabel } from '@sat/shared';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Select, Switch } from '../../components';
import { primeAudio } from '../game/audio';
import { S22_TEXT, todayLine, useGameStore } from '../game/game-store';
import { HowToPlayDialog } from '../game/HowToPlayDialog';
import { useRunStore } from '../game/run-store';
import { RUN_PATH, VILLAGE_TEXT } from './village-items';

const SOUND_KEY = 'sat.game.sound';

/**
 * The runner's part of S27 (019 REQ-9): "Hôm nay", "Kỷ lục", "Cách chơi", and in "Cài đặt" the 017 "Cấp HSK" and the
 * runner's own "Âm thanh"; "Vào chơi" starts a 3D run (V26-96: no "Chế độ đơn giản") and opens S23. Refusals keep the
 * HV here with the choices kept (AC-9.6).
 */
export function RunnerLobby({ ready }: { ready: boolean }) {
  const navigate = useNavigate();
  const home = useGameStore((s) => s.home);
  const level = useGameStore((s) => s.level);
  const setLevel = useGameStore((s) => s.setLevel);
  const start = useGameStore((s) => s.start);
  const starting = useGameStore((s) => s.starting);
  const startError = useGameStore((s) => s.startError);
  const sound = useRunStore((s) => s.sound);
  const setSound = useRunStore((s) => s.setSound);
  const [howTo, setHowTo] = useState(false);

  // AC-8.6: the runner's sound is off on a device where the HV never turned it on
  useEffect(() => {
    try {
      if (localStorage.getItem(SOUND_KEY) === null) setSound(false);
    } catch {
      // private window
    }
    useGameStore.setState({ startError: null });
  }, [setSound]);

  const anyPlayable = !!home && home.levels.some((l) => l.playable);
  const play = async () => {
    primeAudio(); // on the tap itself, so listening questions may play later
    if (await start(sound)) void navigate(RUN_PATH);
  };

  return (
    <>
      {home && (
        <div className="lobby__facts">
          <p>{todayLine(home.wallet.earnedToday, home.wallet.dailyCap)}</p>
          <p>{home.wallet.best === null ? 'Kỷ lục: chưa có' : `Kỷ lục: ${home.wallet.best} m`}</p>
          <Button variant="ghost" size="sm" onClick={() => setHowTo(true)}>
            Cách chơi
          </Button>
        </div>
      )}
      <fieldset className="lobby__settings">
        <legend>{VILLAGE_TEXT.settings}</legend>
        {home && (
          <Select
            label="Cấp HSK"
            value={String(level)}
            onChange={(e) => {
              const band = HSK_BANDS.find((b) => String(b) === e.target.value);
              if (band !== undefined) setLevel(band as HskBand);
            }}
            options={home.levels.map((l) => ({
              value: String(l.level),
              label: l.playable
                ? hskLabel(l.level)
                : `${hskLabel(l.level)} — ${S22_TEXT.notEnough}`,
              disabled: !l.playable,
            }))}
          />
        )}
        <Switch label={VILLAGE_TEXT.sound} checked={sound} onChange={setSound} />
      </fieldset>
      {ready && !anyPlayable && <p className="lobby__note">{S22_TEXT.noWords}</p>}
      {startError && (
        <p className="err-msg" role="alert">
          {startError}
        </p>
      )}
      <Button
        size="lg"
        className="lobby__play"
        disabled={!ready || !anyPlayable}
        loading={starting}
        onClick={() => void play()}
      >
        {VILLAGE_TEXT.play}
      </Button>
      <HowToPlayDialog open={howTo} onClose={() => setHowTo(false)} />
    </>
  );
}
