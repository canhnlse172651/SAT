import { convTopic, drawableOf } from '@sat/shared';
import { SCRIPTS } from '@sat/shared/conversation-scripts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Dialog, Icon, Switch } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { useGameStore } from '../game/game-store';
import { Choices } from './Choices';
import { CONV_TEXT, scenePath, topicPath } from './conversation-text';
import { Dialogue } from './Dialogue';
import { logEvent, platformName } from './events';
import { useProgressStore } from './progress-store';
import { Review } from './Review';
import { Scene2D } from './Scene2D';
import { useSceneSettings } from './scene-settings';
import { turnOf, useSceneStore } from './scene-store';
import { loadMandarinVoice, speak, stopSpeech } from './speech';
import './conversation.css';

/** Pause before the other role's next line when nothing is read aloud (AC-5.3: 0,8 – 1,5 s). */
const GAP_MS = 1000;
/** "Đúng" stays on the picked reply before the line joins the dialogue (AC-6.1: 0,5 – 1 s). */
const RIGHT_MS = 700;
/** A reading that never reports its end (blocked autoplay) does not hold the dialogue longer than this. */
const SPEECH_GUARD_MS = 8000;

/**
 * S30 — one situation, turn by turn (022 REQ-4 – REQ-10, REQ-13): the 2D scene, the dialogue and the HV's 3 replies, the
 * toggles "Pinyin" / "Nghĩa" / "Tự động đọc" (per device), the device's Mandarin voice, then "Tổng kết". The run lives
 * only while S30 is open: it is recorded when its last line shows (AC-10.1), never before (AC-10.2).
 */
export function ScenePage() {
  const { topic: topicId = '', situation: k = '' } = useParams();
  const topic = convTopic(topicId);
  const situation = topic?.situations.find((s) => String(s.k) === k);
  const script = situation ? SCRIPTS[situation.id] : undefined;
  useDocumentTitle(
    situation ? CONV_TEXT.title(situation.name, topic?.name ?? '') : CONV_TEXT.loadFailed,
  );
  useShellFocus(true);
  const navigate = useNavigate();
  const [settings, setSettings] = useSceneSettings();
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);
  const [leaving, setLeaving] = useState(false);
  const [run, setRun] = useState(0);
  /** `<situation>:<run>` already recorded (AC-10.1: once per run). */
  const recorded = useRef('');

  const cursor = useSceneStore((s) => s.cursor);
  // the run in the store belongs to this situation only once start() ran ("Tình huống tiếp theo" keeps this page)
  const runFor = useSceneStore((s) => s.situationId);
  const ready = !!situation && runFor === situation.id;
  const rightAt = useSceneStore((s) => s.rightAt);
  const phase = useSceneStore((s) => s.phase);
  const speaking = useSceneStore((s) => s.speaking);
  const lastEnded = useSceneStore((s) => s.lastEnded);
  const mistakes = useSceneStore((s) => s.mistakes);
  const announce = useSceneStore((s) => s.announce);
  const start = useSceneStore((s) => s.start);
  const reveal = useSceneStore((s) => s.reveal);
  const confirmRight = useSceneStore((s) => s.confirmRight);
  const showReview = useSceneStore((s) => s.showReview);
  const loadProgress = useProgressStore((s) => s.load);
  const complete = useProgressStore((s) => s.complete);
  const stopRetry = useProgressStore((s) => s.stopRetry);
  const save = useProgressStore((s) => s.save);
  const home = useGameStore((s) => s.home);
  const homeStatus = useGameStore((s) => s.status);
  const loadHome = useGameStore((s) => s.load);

  // a fresh run on every opening, "Học lại" and "Tình huống tiếp theo" (AC-1.3, AC-3.4, AC-9.5, AC-10.2)
  useEffect(() => {
    if (!situation || !script) return;
    start(situation.id, script);
    void logEvent({ type: 'start', situationId: situation.id });
  }, [situation, script, start, run]);
  useEffect(() => {
    if (!situation) return;
    void loadProgress();
    if (homeStatus === 'idle') void loadHome();
  }, [situation, loadProgress, loadHome, homeStatus]);
  useEffect(() => {
    let gone = false;
    void loadMandarinVoice().then((v) => {
      if (gone) return;
      setVoice(v);
      if (!v && situation)
        void logEvent({ type: 'noVoice', situationId: situation.id, platform: platformName() });
    });
    return () => {
      gone = true;
    };
  }, [situation]);
  // leaving S30 stops any reading and any retry of an unsaved run (AC-8.5, spec §8)
  useEffect(
    () => () => {
      stopSpeech();
      stopRetry();
    },
    [stopRetry],
  );

  const autoRead = settings.autoRead && !!voice;
  const sid = situation?.id ?? '';
  const listen = useCallback(
    (line: number, rate: number) => {
      const l = script?.lines[line];
      if (!l || !voice) return;
      useSceneStore.getState().setSpeaking(line);
      speak(l.hanzi, voice, rate, {
        end: () => useSceneStore.getState().speechEnded(line),
        error: () => {
          useSceneStore.getState().speechFailed(String(line));
          useSceneStore.getState().speechEnded(line);
          if (sid)
            void logEvent({ type: 'speakError', situationId: sid, platform: platformName() });
        },
      });
    },
    [script, voice, sid],
  );
  const speakText = useCallback(
    (text: string, key: string) => {
      if (!voice) return;
      speak(text, voice, 1, {
        error: () => {
          useSceneStore.getState().speechFailed(key);
          if (sid)
            void logEvent({ type: 'speakError', situationId: sid, platform: platformName() });
        },
      });
    },
    [voice, sid],
  );

  // the line that just appeared is read aloud with "Tự động đọc" (AC-8.3)
  const lastShown = useRef(-1);
  useEffect(() => {
    if (!ready || phase !== 'play' || cursor === 0 || cursor - 1 === lastShown.current) return;
    lastShown.current = cursor - 1;
    if (autoRead) listen(cursor - 1, 1);
  }, [ready, cursor, phase, autoRead, listen]);
  useEffect(() => {
    lastShown.current = -1;
  }, [run, sid]);

  // the other role's next line: at once first, after the reading of the line before, or after a short pause (AC-5.3)
  const voiceKnown = voice !== undefined;
  useEffect(() => {
    if (!ready || !script || !situation || phase !== 'play' || rightAt !== null || !voiceKnown) return;
    const next = script.lines[cursor];
    if (!next || next.speaker !== 'other') return;
    const who = situation.other.name;
    if (cursor === 0) {
      reveal(who);
      return;
    }
    if (autoRead && lastEnded === cursor - 1) {
      reveal(who);
      return;
    }
    const wait = autoRead && speaking === cursor - 1 ? SPEECH_GUARD_MS : GAP_MS;
    const timer = window.setTimeout(() => reveal(who), wait);
    return () => window.clearTimeout(timer);
  }, [
    script,
    situation,
    phase,
    cursor,
    rightAt,
    autoRead,
    speaking,
    lastEnded,
    reveal,
    voiceKnown,
    ready,
  ]);

  // "Đúng" shows for a moment, then the reply joins the dialogue (AC-6.1)
  useEffect(() => {
    if (rightAt === null) return;
    stopSpeech();
    const timer = window.setTimeout(confirmRight, RIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [rightAt, confirmRight]);

  // the last line is on screen: the run is recorded once (AC-10.1)
  const ended = ready && !!script && cursor >= script.lines.length;
  useEffect(() => {
    const key = `${situation?.id ?? ''}:${run}`;
    if (!ended || !situation || recorded.current === key) return;
    recorded.current = key;
    complete(situation.id, mistakes);
    useSceneStore.getState().say(CONV_TEXT.ended);
  }, [ended, situation, mistakes, complete, run]);

  if (!topic || !situation || !script) return <NotFoundPage />;

  const { i, n } = turnOf(script, cursor);
  const answered = script.lines.slice(0, cursor).some((l) => l.speaker === 'you');
  const goTopic = () => {
    stopSpeech();
    void navigate(topicPath(topic.id));
  };
  const back = () => {
    stopSpeech();
    // AC-10.3: ask only when a turn was answered and the last line has not shown yet
    if (answered && !ended && phase === 'play') {
      setLeaving(true);
      return;
    }
    if (!ended && situation) void logEvent({ type: 'leave', situationId: situation.id, turn: i });
    goTopic();
  };
  const figure = drawableOf(home?.figure ?? null);
  const nextSituation = situation.k < 3 ? situation.k + 1 : null;

  return (
    <div
      className="conv conv-play"
      data-screen="S30"
      data-scene={JSON.stringify({
        situation: situation.id,
        turn: i,
        turns: n,
        mistakes,
        ended,
        voice: voice === undefined ? 'loading' : voice ? voice.lang : 'none',
        saved: save,
      })}
    >
      <header className="conv-bar conv-bar--play">
        <Button variant="ghost" className="conv-bar__back" onClick={back}>
          <Icon name="back" />
          {CONV_TEXT.back}
        </Button>
        <h1 className="conv-bar__title">{CONV_TEXT.title(situation.name, topic.name)}</h1>
        <p className="conv-bar__turn">{CONV_TEXT.turn(i, n)}</p>
        <div className="conv-bar__toggles">
          <Switch
            label={CONV_TEXT.pinyin}
            checked={settings.pinyin}
            onChange={(v: boolean) => setSettings({ pinyin: v })}
          />
          <Switch
            label={CONV_TEXT.meaning}
            checked={settings.meaning}
            onChange={(v: boolean) => setSettings({ meaning: v })}
          />
          {voice && (
            <Switch
              label={CONV_TEXT.autoRead}
              checked={settings.autoRead}
              onChange={(v: boolean) => {
                if (!v) stopSpeech();
                setSettings({ autoRead: v });
              }}
            />
          )}
        </div>
      </header>
      {voice === null && <p className="conv-novoice">{CONV_TEXT.noVoice}</p>}
      <main className="conv-stage">
        <Scene2D topic={topic.id} situation={situation} figure={figure} />
        <div className="conv-talk">
          {!ready ? null : phase === 'review' ? (
            <Review
              script={script}
              situation={situation}
              hasVoice={!!voice}
              onSpeak={speakText}
              onAgain={() => setRun((r) => r + 1)}
              onNext={
                nextSituation ? () => void navigate(scenePath(topic.id, nextSituation)) : null
              }
              onTopic={goTopic}
            />
          ) : (
            <>
              <Dialogue
                script={script}
                situation={situation}
                settings={settings}
                hasVoice={!!voice}
                onListen={listen}
              />
              <Choices
                script={script}
                settings={settings}
                onReview={() => {
                  stopSpeech();
                  showReview();
                }}
              />
            </>
          )}
        </div>
      </main>
      <p className="sr-only" role="status" aria-live="polite">
        {announce ? <span key={announce.at}>{announce.text}</span> : null}
      </p>
      {leaving && (
        <Dialog
          open
          role="alertdialog"
          title={CONV_TEXT.leaveTitle}
          onClose={() => {
            setLeaving(false);
            window.setTimeout(focusBack, 0);
          }}
          closeButton={false}
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setLeaving(false);
                  window.setTimeout(focusBack, 0);
                }}
              >
                {CONV_TEXT.stay}
              </Button>
              <Button
                onClick={() => {
                  setLeaving(false);
                  void logEvent({ type: 'leave', situationId: situation.id, turn: i });
                  goTopic();
                }}
              >
                {CONV_TEXT.leave}
              </Button>
            </>
          }
        >
          <LeaveBody />
        </Dialog>
      )}
    </div>
  );
}

/** Back on "Quay lại" after "Ở lại" / Esc (AC-13.5). */
function focusBack() {
  document.querySelector<HTMLButtonElement>('.conv-bar__back')?.focus();
}

/** The body of "Rời tình huống?"; the box takes the focus on its title (AC-13.5). */
function LeaveBody() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const title = ref.current?.closest('[role="alertdialog"]')?.querySelector('h2');
      if (title instanceof HTMLElement) {
        title.tabIndex = -1;
        title.focus();
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return <p ref={ref}>{CONV_TEXT.leaveBody}</p>;
}
