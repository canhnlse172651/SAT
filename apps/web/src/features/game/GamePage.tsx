import {
  GAME_MESSAGES,
  type GameMode,
  QUIZ_MESSAGES,
  QUIZ_NAME,
  HSK_BANDS,
  type HskBand,
  drawableOf,
  hskLabel,
} from '@sat/shared';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, ErrorState, Select, Skeleton } from '../../components';
import { SCREENS } from '../../app/screens';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import { useDocumentTitle } from '../../lib/use-document-title';
import { ChibiStage } from '../chibi/ChibiStage';
import { primeAudio } from './audio';
import { canWebGL } from '../chibi/webgl';
import { S22_TEXT, todayLine, useGameStore } from './game-store';
import { CoinHistorySheet } from './CoinHistorySheet';
import { HowToPlayDialog } from './HowToPlayDialog';
import './game.css';
import { openStore } from '../store/store-opener';
import { useQuizStore } from '../quiz/quiz-store';

const HOWTO_KEY = 'sat.game.howto';
const RUN_PATH = SCREENS.find((s) => s.id === 'S23')?.path ?? '/tu-hoc/tro-choi/luot-choi';
const QUIZ_PATH = SCREENS.find((s) => s.id === 'S25')?.path ?? '/tu-hoc/tro-choi/ai-la-trieu-phu';

/** "Cách chơi" opens by itself the first time S22 is opened on a device (AC-2.4). */
function firstVisit(): boolean {
  try {
    if (localStorage.getItem(HOWTO_KEY)) return false;
    localStorage.setItem(HOWTO_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

/** S22 "Trò chơi" (017 REQ-1, REQ-2): the HV's figure, wallet, level and the ways into a run. */
export function GamePage() {
  useDocumentTitle('Trò chơi');
  const status = useGameStore((s) => s.status);
  const home = useGameStore((s) => s.home);
  const level = useGameStore((s) => s.level);
  const starting = useGameStore((s) => s.starting);
  const startError = useGameStore((s) => s.startError);
  const load = useGameStore((s) => s.load);
  const setLevel = useGameStore((s) => s.setLevel);
  const start = useGameStore((s) => s.start);
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const has3d = canWebGL();
  const [howTo, setHowTo] = useState(firstVisit);
  const [history, setHistory] = useState(false);
  const playing = useQuizStore((s) => s.playing);
  const loadPlaying = useQuizStore((s) => s.loadPlaying);

  useEffect(() => {
    void load();
    void loadPlaying();
  }, [load, loadPlaying]);

  const ok = status === 'ok' && home !== null;
  const anyPlayable = ok && home.levels.some((l) => l.playable);
  const canStart = ok && anyPlayable && !starting;

  const play = async (mode: GameMode) => {
    primeAudio(); // on the tap itself, so listening questions may play later (AC-5.5)
    if (await start(mode, true)) void navigate(RUN_PATH);
  };

  return (
    <div className="game">
      {/* the title "Trò chơi" is the shell's header (AC-2.1) */}
      {ok && <ChibiStage figure={drawableOf(home.figure)} className="game__stage" />}
      {!has3d && <p className="game__note small">{S22_TEXT.no3d}</p>}
      {has3d && reducedMotion && <p className="game__note small">{S22_TEXT.motion}</p>}

      {status === 'error' ? (
        <ErrorState title={S22_TEXT.loadError} message="" onRetry={() => void load()} />
      ) : !ok ? (
        <Skeleton height={96} />
      ) : (
        <section className="card game__wallet" aria-label="Ví xu">
          <p className="game__balance">{GAME_MESSAGES.balance(home.wallet.balance)}</p>
          <p className="small">{todayLine(home.wallet.earnedToday, home.wallet.dailyCap)}</p>
          <p className="small">
            {home.wallet.best === null ? 'Kỷ lục: chưa có' : `Kỷ lục: ${home.wallet.best} m`}
          </p>
          {home.wallet.earnedToday >= home.wallet.dailyCap && (
            <p className="game__note small">
              {GAME_MESSAGES.dailyCapReached(home.wallet.dailyCap)}
            </p>
          )}
        </section>
      )}

      {ok && (
        <Select
          label="Cấp HSK"
          value={String(level)}
          onChange={(e) => {
            const band = HSK_BANDS.find((b) => String(b) === e.target.value);
            if (band !== undefined) setLevel(band as HskBand);
          }}
          options={home.levels.map((l) => ({
            value: String(l.level),
            label: l.playable ? hskLabel(l.level) : `${hskLabel(l.level)} — ${S22_TEXT.notEnough}`,
            disabled: !l.playable,
          }))}
        />
      )}
      {ok && !anyPlayable && <p className="game__note small">{S22_TEXT.noWords}</p>}
      {startError && (
        <p className="err-msg" role="alert">
          {startError}
        </p>
      )}

      <div className="game__actions">
        <Button
          size="lg"
          onClick={() => void play('3d')}
          disabled={!canStart || !has3d}
          loading={starting}
        >
          Chơi
        </Button>
        <Button variant="outline" onClick={() => void play('simple')} disabled={!canStart}>
          Chế độ đơn giản
        </Button>
        <Button
          variant="outline"
          onClick={() => openStore(navigate, 'game')}
          data-store-opener="game"
        >
          Cửa hàng
        </Button>
        <Button variant="ghost" onClick={() => setHowTo(true)}>
          Cách chơi
        </Button>
        <Button variant="ghost" onClick={() => setHistory(true)}>
          Lịch sử xu
        </Button>
      </div>

      {/* 018 AC-1.1, AC-1.6: the quiz game, with no amount, result or rank on its entry */}
      <button type="button" className="card game__quiz" onClick={() => void navigate(QUIZ_PATH)}>
        <span className="game__quiz-name">
          {QUIZ_NAME}
          {playing && <span className="game__quiz-chip">{QUIZ_MESSAGES.playing}</span>}
        </span>
        <span className="small">{QUIZ_MESSAGES.entryLine}</span>
      </button>

      <HowToPlayDialog open={howTo} onClose={() => setHowTo(false)} />
      <CoinHistorySheet open={history} onClose={() => setHistory(false)} />
    </div>
  );
}
