import { GAME_MESSAGES, drawableOf } from '@sat/shared';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useBlocker, useNavigate } from 'react-router';
import { Button } from '../../components';
import { SCREENS } from '../../app/screens';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { playAudio, preloadAudio, stopAudio } from './audio';
import type { GameState } from './engine/engine';
import { useGameStore } from './game-store';
import { PausePanel } from './PausePanel';
import { Run3d, type RunFrame } from './Run3d';
import { RunHud } from './RunHud';
import { useRunStore } from './run-store';
import './game.css';

const GAME_PATH = SCREENS.find((s) => s.id === 'S22')?.path ?? '/tu-hoc/tro-choi';

/**
 * S23 "Lượt chơi" (017 REQ-4, REQ-6): full window (AC-4.1), the 3D run and its HUD. Without a run in memory — a deep
 * link or a reload — it goes back to S22, where runs start (AC-1.3, AC-6.7).
 */
export function RunPage() {
  useDocumentTitle('Lượt chơi');
  useShellFocus(true);
  const started = useGameStore((s) => s.run);
  const home = useGameStore((s) => s.home);
  const run = useRunStore((s) => s.run);
  const engine = useRunStore((s) => s.engine);
  const begin = useRunStore((s) => s.begin);
  const finish = useRunStore((s) => s.finish);
  const submit = useRunStore((s) => s.submit);
  const outcome = useRunStore((s) => s.outcome);
  const navigate = useNavigate();
  const [frame, setFrame] = useState<GameState | null>(null);
  const figure = useMemo(() => drawableOf(home?.figure ?? null), [home?.figure]);

  // the run S22 just started becomes this page's engine (once)
  useEffect(() => {
    if (started && started.runId !== run?.runId) begin(started, () => useRunStore.getState().sound);
  }, [started, run?.runId, begin]);

  // AC-5.5 / AC-5.6: play a listening word once when its banner appears; not playable in 2 s → ask it by meaning
  const heard = useRef(-1);
  const onFrame = useCallback(
    (f: RunFrame) => {
      const q = f.state.question;
      if (q && q.q.i !== heard.current) {
        heard.current = q.q.i;
        const url = q.q.word.audioUrl;
        if (q.variant === 'listen' && url) {
          const i = q.q.i;
          void playAudio(url).then((ok) => {
            if (!ok) engine?.toMeaning(i);
          });
          const next = started?.questions.find(
            (n) => n.i > i && n.type === 'listenToHanzi' && 'word' in n && n.word.audioUrl,
          );
          if (next && 'word' in next && next.word.audioUrl) preloadAudio(next.word.audioUrl);
        }
      }
      setFrame({ ...f.state });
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
  const sound = useRunStore((s) => s.sound);
  const setSound = useRunStore((s) => s.setSound);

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

  if (!started) return <Navigate to={GAME_PATH} replace />;
  if (!engine || run?.runId !== started.runId) return null;

  const ended = frame?.phase === 'ended';
  return (
    <div className="run" data-screen="S23">
      <Run3d
        engine={engine}
        figure={figure}
        onFrame={onFrame}
        onPause={onPause}
        onFailed={() => void navigate(GAME_PATH, { replace: true })}
      />
      {frame && !ended && <RunHud state={frame} onPause={onPause} onReplay={onReplay} />}
      {frame?.phase === 'paused' && (
        <PausePanel
          sound={sound}
          onSound={setSound}
          onResume={() => engine.resume()}
          onEnd={() => void finish('ended')}
        />
      )}
      {ended && (
        <div className="run-panel" role="dialog" aria-label="Kết thúc lượt">
          <p>{Math.floor(frame.distance)} m</p>
          {submit === 'ok' && outcome && <p>{GAME_MESSAGES.credited(outcome.credited)}</p>}
          {submit === 'refused' && <p>{GAME_MESSAGES.notRecorded}</p>}
          {submit === 'pending' && <p>{GAME_MESSAGES.saveFailed}</p>}
          <Button variant="outline" onClick={() => void navigate(GAME_PATH)}>
            Về Trò chơi
          </Button>
        </div>
      )}
    </div>
  );
}
