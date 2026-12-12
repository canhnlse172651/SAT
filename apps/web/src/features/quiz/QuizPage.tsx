import { QUIZ_NAME } from '@sat/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Icon, IconButton } from '../../components';
import { SCREENS } from '../../app/screens';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { primeAudio, stopAudio } from '../game/audio';
import { BetPanel } from './BetPanel';
import { QuestionPanel } from './QuestionPanel';
import { resumeOnGesture, setSoundOn, stopSound } from './quiz-sound';
import { useQuizStore } from './quiz-store';
import { ResultPanel } from './ResultPanel';
import { RulesPanel } from './RulesPanel';
import { type SceneState, Studio } from './Studio';
import { MissionNotice } from '../missions/MissionNotice';
import { canWebGL } from '../chibi/webgl';
import { Scene3DError, type Scene3DFailure } from '../village/Scene3DError';
import './quiz.css';

const GAME_PATH = SCREENS.find((s) => s.id === 'S22')?.path ?? '/tu-hoc/tro-choi';

/** "Âm thanh" on every panel (AC-13.1, AC-13.4). */
function SoundToggle() {
  const sound = useQuizStore((s) => s.sound);
  const setSound = useQuizStore((s) => s.setSound);
  return (
    <IconButton
      className={sound ? 'quiz-sound quiz-sound--on' : 'quiz-sound'}
      aria-label="Âm thanh"
      aria-pressed={sound}
      title={sound ? 'Tắt âm thanh' : 'Bật âm thanh'}
      icon={<Icon name="audio" size={20} />}
      onClick={() => {
        primeAudio();
        setSound(!sound);
      }}
    />
  );
}

/**
 * S25 "AI là triệu phú" (018): full window (no tab bar, sidebar, HV header or cart — AC-1.2), the 3D studio on the top
 * 60 % and the active panel ("Thể lệ", "Đặt cược", the question, "Kết quả") on the bottom 40 % (AC-6.1). Opening S25 is an
 * action of an open round and resumes it (AC-11.4, AC-11.8). `[data-quiz-state]` lets QA read the state (plan).
 */
export function QuizPage() {
  useDocumentTitle(QUIZ_NAME);
  useShellFocus(true);
  const navigate = useNavigate();
  const reset = useQuizStore((s) => s.reset);
  const load = useQuizStore((s) => s.load);
  const panel = useQuizStore((s) => s.panel);
  const lobby = useQuizStore((s) => s.lobby);
  const round = useQuizStore((s) => s.round);
  const mc = useQuizStore((s) => s.mc);
  const sound = useQuizStore((s) => s.sound);
  const receivedAt = useQuizStore((s) => s.receivedAt);
  const [scene, setScene] = useState<SceneState>('loading');
  // V26-96: no 3D (no WebGL, or the studio failed) — the error screen, and the round is not opened
  // (V26-99 P3: with the reason it is logged with)
  const [fail3d, setFail3d] = useState<Scene3DFailure | null>(() =>
    canWebGL() ? null : 'noWebGL',
  );
  const no3d = fail3d !== null;
  const fpsRef = useRef<() => number>(() => 0);
  const [fps, setFps] = useState(0);
  const qualityRef = useRef<() => number>(() => 0);
  const [quality, setQuality] = useState(0);
  const [now, setNow] = useState(0);
  // the HV reacts to the system's grading: happy when right or won, sad when wrong, timed out or lost, calm when skipped
  const graded = round?.question.graded ?? null;
  const mood =
    panel !== 'question' && panel !== 'result'
      ? 'neutral'
      : round?.status === 'won'
        ? 'happy'
        : round?.status === 'lost'
          ? 'sad'
          : graded
            ? graded.result === 'correct'
              ? 'happy'
              : graded.result === 'skipped'
                ? 'neutral'
                : 'sad'
            : 'neutral';

  useEffect(() => {
    if (no3d) return;
    reset();
    void load(true);
  }, [reset, load, no3d]);

  // AC-13.2 – AC-13.4: the device's choice applies at once; leaving S25 silences it
  useEffect(() => {
    setSoundOn(sound);
  }, [sound]);
  useEffect(
    () => () => {
      stopSound();
      stopAudio();
    },
    [],
  );
  useEffect(() => {
    const wake = () => resumeOnGesture();
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setFps(fpsRef.current());
      setQuality(qualityRef.current());
      setNow(performance.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const home = useCallback(() => void navigate(GAME_PATH), [navigate]);
  const onScene = useCallback((s: SceneState) => setScene(s), []);
  const tools = <SoundToggle />;

  const remainingMs = round?.question.remainingMs ?? null;
  const qaState = JSON.stringify({
    panel,
    roundId: round?.roundId ?? null,
    i: round?.i ?? null,
    wrong: round?.wrong ?? null,
    skipUsed: round?.skipUsed ?? null,
    fiftyUsed: round?.fiftyUsed ?? null,
    status: round?.status ?? null,
    mood,
    remainingMs:
      remainingMs === null
        ? null
        : Math.max(0, Math.round(remainingMs - Math.max(0, now - receivedAt))),
    scene,
    fps,
    quality,
  });

  if (no3d)
    return (
      <div className="quiz quiz--error">
        <h1 className="sr-only">{QUIZ_NAME}</h1>
        <Scene3DError screen="S25" reason={fail3d ?? 'init'} />
      </div>
    );

  return (
    <div className="quiz" data-quiz-state={qaState}>
      {/* 023 REQ-12 */}
      <MissionNotice />
      <h1 className="sr-only">{QUIZ_NAME}</h1>
      <Studio
        figure={lobby?.figure ?? null}
        mood={mood}
        mc={mc}
        onScene={onScene}
        onFail={(reason) => setFail3d((r) => r ?? reason)}
        fpsRef={fpsRef}
        qualityRef={qualityRef}
      />
      <div className="quiz__panel">
        {panel === 'rules' && <RulesPanel onExit={home} tools={tools} />}
        {panel === 'bet' && <BetPanel onExit={home} onHome={home} tools={tools} />}
        {panel === 'question' && <QuestionPanel tools={tools} />}
        {panel === 'result' && <ResultPanel onHome={home} tools={tools} />}
      </div>
    </div>
  );
}
