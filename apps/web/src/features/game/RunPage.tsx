import { type RunStarted, drawableOf } from '@sat/shared';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useBlocker, useNavigate } from 'react-router';
import { SCREENS } from '../../app/screens';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { playAudio, preloadAudio, primeAudio, stopAudio } from './audio';
import type { GameState } from './engine/engine';
import { useGameStore } from './game-store';
import { PausePanel } from './PausePanel';
import { ResultPanel } from './ResultPanel';
import { Run3d, type RunFrame } from './Run3d';
import { RunHud } from './RunHud';
import { useRunStore } from './run-store';
import { SimpleRun } from './SimpleRun';
import { SlowDeviceDialog } from './SlowDeviceDialog';
import { openStore } from '../store/store-opener';
import { MissionNotice } from '../missions/MissionNotice';
import './game.css';

const GAME_PATH = SCREENS.find((s) => s.id === 'S22')?.path ?? '/tu-hoc/tro-choi';

/**
 * S23 "Lượt chơi" (017 REQ-4, REQ-6, REQ-12): full window (AC-4.1), the 3D run or Chế độ đơn giản. Without a run in
 * memory — a deep link or a reload — it goes back to S22, where runs start (AC-1.3, AC-6.7).
 */
export function RunPage() {
  useDocumentTitle('Lượt chơi');
  useShellFocus(true);
  const started = useGameStore((s) => s.run);
  if (!started) return <Navigate to={GAME_PATH} replace />;
  return started.mode === 'simple' ? (
    <div className="run run--simple" data-screen="S23">
      {/* 023 REQ-12 */}
      <MissionNotice />
      <SimpleRun key={started.runId} run={started} />
    </div>
  ) : (
    <Run3dPage started={started} />
  );
}

/** The 3D run (REQ-4 – REQ-6): the engine, its HUD, pause and result panels. */
function Run3dPage({ started }: { started: RunStarted }) {
  const home = useGameStore((s) => s.home);
  const run = useRunStore((s) => s.run);
  const engine = useRunStore((s) => s.engine);
  const begin = useRunStore((s) => s.begin);
  const finish = useRunStore((s) => s.finish);
  const submit = useRunStore((s) => s.submit);
  const outcome = useRunStore((s) => s.outcome);
  const resend = useRunStore((s) => s.resend);
  const startGame = useGameStore((s) => s.start);
  const starting = useGameStore((s) => s.starting);
  const startError = useGameStore((s) => s.startError);
  const navigate = useNavigate();
  // the latest published frame, tagged with its run so "Chơi lại" never shows the previous run's state
  const [published, setPublished] = useState<{ runId: string; state: GameState } | null>(null);
  const frame = published && published.runId === started.runId ? published.state : null;
  const figure = useMemo(() => drawableOf(home?.figure ?? null), [home?.figure]);

  // the run S22 just started becomes this page's engine (once)
  useEffect(() => {
    if (started.runId !== run?.runId) begin(started, () => useRunStore.getState().sound);
  }, [started, run?.runId, begin]);

  // AC-5.5 / AC-5.6: play a listening word once when its banner appears; not playable in 2 s → ask it by meaning
  const heard = useRef('');
  const onFrame = useCallback(
    (f: RunFrame) => {
      const q = f.state.question;
      const key = q ? `${started.runId}:${q.q.i}` : '';
      if (q && key !== heard.current) {
        heard.current = key;
        const url = q.q.word.audioUrl;
        if (q.variant === 'listen' && url) {
          const i = q.q.i;
          void playAudio(url).then((ok) => {
            if (!ok) engine?.toMeaning(i);
          });
          const next = started.questions.find(
            (n) => n.i > i && n.type === 'listenToHanzi' && 'word' in n && n.word.audioUrl,
          );
          if (next && 'word' in next && next.word.audioUrl) preloadAudio(next.word.audioUrl);
        }
      }
      setPublished({ runId: started.runId, state: { ...f.state } });
      if (f.state.phase === 'ended' && f.state.endReason) {
        stopAudio();
        void finish(f.state.endReason);
      }
    },
    [finish, engine, started],
  );
  const onReplay = useCallback(() => {
    const url = engine?.state.question?.q.word.audioUrl;
    if (url) void playAudio(url);
  }, [engine]);
  const onPause = useCallback(() => engine?.pause(), [engine]);
  // AC-12.7: the slow-device dialog replaces the pause panel until the HV chooses
  const [slow, setSlow] = useState(false);
  const onSlow = useCallback(() => setSlow(true), []);
  const sound = useRunStore((s) => s.sound);
  const setSound = useRunStore((s) => s.setSound);

  // AC-6.5: "Chơi lại" starts a new run at the same level; a 429 keeps the panel with the AC-7.10 message
  const again = async () => {
    primeAudio();
    await startGame('3d', sound);
  };

  // AC-12.7, F24: the simple run is started first; only a started one ends this 3D run (AC-6.3) — a refusal leaves it
  // paused with the dialog and its message (AC-7.10)
  const toSimple = async () => {
    await startGame('simple', sound, () => void finish('slowSwitch'));
  };

  // AC-6.1: the window hidden (another app or tab, a locked screen) or left pauses the run
  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === 'hidden') engine?.pause();
    };
    const blur = () => engine?.pause();
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('blur', blur);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('blur', blur);
    };
  }, [engine]);

  // AC-6.1: the browser / phone back gesture pauses instead of leaving while the run is on
  const live = frame !== null && frame.phase !== 'ended';
  const blocker = useBlocker(() => live);
  useEffect(() => {
    if (blocker.state === 'blocked') {
      engine?.pause();
      blocker.reset();
    }
  }, [blocker, engine]);

  if (!engine || run?.runId !== started.runId) return null;

  const ended = frame?.phase === 'ended';
  return (
    <div className="run" data-screen="S23">
      {/* 023 REQ-12 */}
      <MissionNotice />
      <Run3d
        engine={engine}
        figure={figure}
        onFrame={onFrame}
        onPause={onPause}
        onSlow={onSlow}
        onFailed={() => void navigate(GAME_PATH, { replace: true })}
      />
      {frame && !ended && <RunHud state={frame} onPause={onPause} onReplay={onReplay} />}
      {frame?.phase === 'paused' && slow && (
        <SlowDeviceDialog
          busy={starting}
          error={startError}
          onResume={() => {
            setSlow(false);
            engine.resume();
          }}
          onSwitch={() => void toSimple()}
        />
      )}
      {frame?.phase === 'paused' && !slow && (
        <PausePanel
          sound={sound}
          onSound={setSound}
          onResume={() => engine.resume()}
          onEnd={() => void finish('ended')}
        />
      )}
      {ended && (
        <ResultPanel
          distance={Math.floor(frame.distance)}
          coins={frame.coins}
          correct={frame.correct}
          asked={frame.answers.length}
          review={frame.answers.flatMap((a) => {
            const q = started.questions[a.i];
            return q && 'word' in q ? [{ word: q.word, correct: a.choice === q.correct }] : [];
          })}
          submit={submit}
          outcome={outcome}
          error={startError}
          busy={starting}
          onRetry={() => void resend()}
          onAgain={() => void again()}
          onHome={() => void navigate(GAME_PATH)}
          onStore={() => openStore(navigate, 'result')}
        />
      )}
    </div>
  );
}
