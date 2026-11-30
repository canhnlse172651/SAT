import { convTopic, drawableOf, storyDef } from '@sat/shared';
import { SCRIPTS } from '@sat/shared/conversation-scripts';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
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
import { RESTAURANT_PATH } from './story-text';
import { turnOf, useSceneStore } from './scene-store';
import { loadMandarinVoice, stopSpeech } from './speech';
import { useTurnPlayer } from './use-turn-player';
import { MissionNotice } from '../missions/MissionNotice';
import './conversation.css';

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
  const location = useLocation();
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
  const phase = useSceneStore((s) => s.phase);
  const mistakes = useSceneStore((s) => s.mistakes);
  const announce = useSceneStore((s) => s.announce);
  const start = useSceneStore((s) => s.start);
  const showReview = useSceneStore((s) => s.showReview);
  const loadProgress = useProgressStore((s) => s.load);
  const complete = useProgressStore((s) => s.complete);
  const stopRetry = useProgressStore((s) => s.stopRetry);
  const save = useProgressStore((s) => s.save);
  const home = useGameStore((s) => s.home);
  const homeStatus = useGameStore((s) => s.status);
  const loadHome = useGameStore((s) => s.load);

  // a story topic only forwards its old situation links to S31 (AC-14.2, AC-27.2, AC-27.6): no run, one redirect log
  // the restaurant has no situations of its own since V26-55; its old links 1.1 – 1.3 still open S31
  const oldRestaurant = topic?.id === 'nha-hang' && ['1', '2', '3'].includes(k);
  const forward = oldRestaurant || (!!situation && !!topic && !!storyDef(topic.id));
  useEffect(() => {
    if (forward) void logEvent({ type: 'redirect', situationId: situation?.id ?? 'nha-hang' });
  }, [forward, situation]);
  // a fresh run on every opening, "Học lại" and "Tình huống tiếp theo" (AC-1.3, AC-3.4, AC-9.5, AC-10.2)
  useEffect(() => {
    if (!situation || !script || forward) return;
    start(situation.id, script);
    void logEvent({ type: 'start', situationId: situation.id });
  }, [situation, script, start, run, forward]);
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
      if (!v && situation && !forward)
        void logEvent({ type: 'noVoice', situationId: situation.id, platform: platformName() });
    });
    return () => {
      gone = true;
    };
  }, [situation, forward]);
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
  // S30 timing shared with S31 (AC-5.3, AC-6.1, AC-8.3)
  const { listen, speakText } = useTurnPlayer({
    script: script ?? null,
    ready,
    who: situation?.other.name ?? '',
    voice,
    autoRead,
    runKey: `${sid}:${run}`,
    subject: sid,
  });

  // the last line is on screen: the run is recorded once (AC-10.1)
  const ended = ready && !!script && cursor >= script.lines.length;
  useEffect(() => {
    const key = `${situation?.id ?? ''}:${run}`;
    if (!ended || !situation || recorded.current === key) return;
    recorded.current = key;
    complete(situation.id, mistakes);
    useSceneStore.getState().say(CONV_TEXT.ended);
  }, [ended, situation, mistakes, complete, run]);

  // V26-55: the restaurant is the S31 story; its old S30 links open S31 (AC-14.2)
  if (oldRestaurant) return <Navigate to={RESTAURANT_PATH} replace state={location.state} />;
  // AC-1.5: a topic or situation not in the catalogue is A05, even under a story topic
  if (!topic || !situation) return <NotFoundPage />;
  // V26-61: a topic switched to the 3D story opens its S31 from old situation links (AC-27.2; 8.2 → "Ga tàu", AC-27.6)
  if (storyDef(topic.id)) return <Navigate to={topicPath(topic.id)} replace state={location.state} />;
  if (!script) return <NotFoundPage />;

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
  const nextSituation = situation.k < topic.situations.length ? situation.k + 1 : null;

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
      {/* 023 REQ-12 */}
      <MissionNotice />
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
