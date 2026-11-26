import { convTopic, drawableOf } from '@sat/shared';
import { SCRIPTS, VISITS } from '@sat/shared/conversation-scripts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { Button, Dialog, Icon, Skeleton, Switch } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { useGameStore } from '../game/game-store';
import { MissionNotice } from '../missions/MissionNotice';
import { topicItem } from '../village/village-items';
import { useVillageStore } from '../village/village-store';
import { CONV_TEXT } from './conversation-text';
import { type ConvEvent, logEvent, platformName } from './events';
import { useProgressStore } from './progress-store';
import { Scene2D } from './Scene2D';
import { useSceneSettings } from './scene-settings';
import { loadMandarinVoice, stopSpeech } from './speech';
import { RESTAURANT_PATH } from './story-text';
import { useVisitPlayer } from './use-visit-player';
import { VisitChoices } from './VisitChoices';
import { VisitDialogue } from './VisitDialogue';
import { VisitReview } from './VisitReview';
import { branchTurn, speakerAt, useVisitStore, visitPart } from './visit-store';
import './conversation.css';

type Source = NonNullable<ConvEvent['source']>;
const SOURCES: readonly Source[] = ['airport', 'station', 'map', 'list', 'card', 'legacy'];

/**
 * S30 since V26-58 — the conversation of a topic 2 – 8 (022 REQ-25, REQ-26, REQ-4 – REQ-10, REQ-13): every opening
 * (building, list, 2D card, link, old link, "Học lại", reload) is a new visit from the greeting (AC-25.5); the opener
 * asks what the HV needs, the HV picks a task, its branch runs turn by turn, then "anything else?" — another task or the
 * goodbye, the closing lines and one "Tổng kết" for the visit. A branch is recorded the moment its last line shows
 * (AC-10.1); a branch left half-way is not (AC-10.2).
 */
export function VisitPage() {
  const { topic: topicId = '' } = useParams();
  const topic = convTopic(topicId);
  const visit = topic ? VISITS[topic.id] : undefined;
  const scripts = useMemo(
    () => (topic ? topic.situations.map((s) => SCRIPTS[s.id]).filter((x) => !!x) : []),
    [topic],
  );
  useShellFocus(true);
  const navigate = useNavigate();
  const location = useLocation();
  const [settings, setSettings] = useSceneSettings();
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);
  const [leaving, setLeaving] = useState(false);
  const [again, setAgain] = useState(0);

  const loadProgress = useProgressStore((s) => s.load);
  const complete = useProgressStore((s) => s.complete);
  const stopRetry = useProgressStore((s) => s.stopRetry);
  const save = useProgressStore((s) => s.save);
  const home = useGameStore((s) => s.home);
  const homeStatus = useGameStore((s) => s.status);
  const loadHome = useGameStore((s) => s.load);

  const start = useVisitStore((s) => s.start);
  const visitTopic = useVisitStore((s) => s.topic);
  const runKey = useVisitStore((s) => s.runKey);
  const steps = useVisitStore((s) => s.steps);
  const cursor = useVisitStore((s) => s.cursor);
  const active = useVisitStore((s) => s.active);
  const done = useVisitStore((s) => s.done);
  const left = useVisitStore((s) => s.left);
  const phase = useVisitStore((s) => s.phase);
  const announce = useVisitStore((s) => s.announce);
  const showReview = useVisitStore((s) => s.showReview);

  const ok = !!topic && !!visit && scripts.length === 3;
  /** This opening's own progress load: a visit starts only on fresh done marks (AC-1.6, AC-3.5, AC-10.4). */
  const [loaded, setLoaded] = useState<'loading' | 'ok' | 'error'>('loading');
  const runLoad = useCallback(
    () =>
      loadProgress().then(() =>
        setLoaded(useProgressStore.getState().status === 'ok' ? 'ok' : 'error'),
      ),
    [loadProgress],
  );
  const fetchProgress = () => {
    setLoaded('loading');
    void runLoad();
  };
  const ready = ok && loaded === 'ok' && visitTopic?.id === topic.id;
  const situation = active ? topic?.situations[active.k] : undefined;
  useDocumentTitle(
    situation && topic
      ? CONV_TEXT.title(situation.name, topic.name)
      : (topic?.name ?? CONV_TEXT.loadFailed),
  );

  // the progress first: the done marks of the choice turn must be right (AC-1.6, AC-3.5)
  useEffect(() => {
    if (ok) void runLoad();
  }, [ok, runLoad]);
  useEffect(() => {
    if (ok && homeStatus === 'idle') void loadHome();
  }, [ok, loadHome, homeStatus]);

  // a new visit on every opening and "Học lại" (AC-25.5, AC-9.5); its source is logged (NFR-10)
  const source: Source = (() => {
    const s = (location.state as { source?: Source } | null)?.source;
    return s && SOURCES.includes(s) ? s : 'link';
  })();
  useEffect(() => {
    if (!ok || loaded !== 'ok') return;
    start(topic, visit, scripts);
    void logEvent({ type: 'visitStart', situationId: topic.id, source: again ? 'again' : source });
    // a visit starts once per opening / "Học lại", not when the progress reloads
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, loaded, again, topic?.id]);

  useEffect(() => {
    let gone = false;
    void loadMandarinVoice().then((v) => {
      if (gone) return;
      setVoice(v);
      if (!v && topic)
        void logEvent({ type: 'noVoice', situationId: topic.id, platform: platformName() });
    });
    return () => {
      gone = true;
    };
  }, [topic]);

  const autoRead = settings.autoRead && !!voice;
  const { listen, speakText } = useVisitPlayer({
    ready,
    voice,
    autoRead,
    subject: topic?.id ?? '',
  });

  // a branch picked (NFR-10: which, at which turn, done before or not)
  const picked = useRef('');
  useEffect(() => {
    if (!ready || !active || !topic) return;
    const key = `${runKey}:${active.k}`;
    if (picked.current === key) return;
    picked.current = key;
    const id = topic.situations[active.k]?.id ?? '';
    void logEvent({
      type: 'branchPick',
      situationId: id,
      at: done.length ? 'more' : 'choice',
      done: useProgressStore.getState().best[id] !== undefined,
    });
    void logEvent({ type: 'start', situationId: id });
  }, [ready, active, topic, runKey, done.length]);

  // a branch's last line is on screen: it is recorded once (AC-10.1)
  const recorded = useRef(new Set<string>());
  useEffect(() => {
    if (!topic) return;
    for (const d of done) {
      const key = `${runKey}:${d.k}`;
      if (recorded.current.has(key)) continue;
      recorded.current.add(key);
      const id = topic.situations[d.k]?.id;
      if (id) complete(id, d.mistakes);
    }
  }, [done, topic, runKey, complete]);

  // the visit's last line is on screen (AC-5.4, AC-13.3, NFR-10)
  const ended =
    ready && phase === 'play' && (steps[cursor]?.kind === 'end' || cursor >= steps.length);
  const endedKey = useRef(-1);
  useEffect(() => {
    if (!ended || !topic || endedKey.current === runKey) return;
    endedKey.current = runKey;
    useVisitStore.getState().say(CONV_TEXT.ended);
    void logEvent({ type: 'visitEnd', situationId: topic.id, branches: done.length });
  }, [ended, topic, runKey, done.length]);

  // leaving S30 stops any reading and any retry of an unsaved branch (AC-8.5, spec §8); a visit left before its end is
  // logged with where the HV was (NFR-10)
  const finished = useRef(false);
  useEffect(() => {
    finished.current = ended || phase === 'review';
  }, [ended, phase]);
  useEffect(
    () => () => {
      stopSpeech();
      stopRetry();
      const st = useVisitStore.getState();
      if (!finished.current && st.topic) logLeave(st.topic.id);
    },
    [stopRetry],
  );

  if (topic?.story) return <Navigate to={RESTAURANT_PATH} replace state={location.state} />;
  if (!ok) return <NotFoundPage />;

  const turn = active ? branchTurn(steps, cursor, active.k) : null;
  const answered = active
    ? steps.slice(0, cursor).some((s) => s.kind === 'turn' && s.branch === active.k)
    : false;
  const other = speakerAt(steps, cursor, visit) ?? visit.opener;
  const lastDone = done.at(-1);
  const youRole = active
    ? (situation?.you ?? visit.you)
    : lastDone
      ? (topic.situations[lastDone.k]?.you ?? visit.you)
      : visit.you;
  const figure = drawableOf(home?.figure ?? null);

  const goMap = () => {
    stopSpeech();
    // AC-2.5: S26 puts the chibi at this topic's door and focuses it; topic 8: the place that opened the visit
    const village = useVillageStore.getState();
    village.setLastItem(topicItem(topic.n, village.lastItem));
    const fromMap = (location.state as { fromMap?: boolean } | null)?.fromMap === true;
    if (fromMap && location.key !== 'default') void navigate(-1);
    else void navigate('/giai-tri', { replace: true });
  };
  const leaveNow = () => {
    finished.current = true;
    logLeave(topic.id);
    goMap();
  };
  const back = () => {
    stopSpeech();
    // AC-10.3: ask only inside a branch with a turn answered right; everything else leaves at once (AC-3.6)
    if (active && answered && phase === 'play') {
      setLeaving(true);
      return;
    }
    if (finished.current) {
      goMap();
      return;
    }
    leaveNow();
  };

  return (
    <div
      className="conv conv-play"
      data-screen="S30"
      data-visit={
        ready
          ? JSON.stringify({
              topic: topic.id,
              part: visitPart(useVisitStore.getState()),
              branch: situation?.id ?? null,
              turn: turn?.i ?? 0,
              turns: turn?.n ?? 0,
              mistakes: active?.mistakes ?? 0,
              done: done.map((d) => ({ id: topic.situations[d.k]?.id, mistakes: d.mistakes })),
              speaker: other.name,
              voice: voice === undefined ? 'loading' : voice ? voice.lang : 'none',
              saved: save,
              left,
            })
          : undefined
      }
    >
      {/* 023 REQ-12 */}
      <MissionNotice />
      <header className="conv-bar conv-bar--play">
        <Button variant="ghost" className="conv-bar__back" onClick={back}>
          <Icon name="back" />
          {CONV_TEXT.back}
        </Button>
        <h1 className="conv-bar__title">
          {situation ? CONV_TEXT.title(situation.name, topic.name) : topic.name}
        </h1>
        {turn && turn.n > 0 && <p className="conv-bar__turn">{CONV_TEXT.turn(turn.i, turn.n)}</p>}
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
      {loaded === 'error' ? (
        <main className="conv-main">
          <div className="conv-error" role="alert">
            <p>{CONV_TEXT.loadFailed}</p>
            <Button onClick={fetchProgress}>{CONV_TEXT.retry}</Button>
          </div>
        </main>
      ) : (
        <main className="conv-stage">
          <Scene2D topic={topic.id} name={topic.name} you={youRole} other={other} figure={figure} />
          <div className="conv-talk">
            {!ready ? (
              <Skeleton />
            ) : phase === 'review' ? (
              <VisitReview
                topic={topic}
                visit={visit}
                scripts={scripts}
                hasVoice={!!voice}
                onSpeak={speakText}
                onAgain={() => setAgain((n) => n + 1)}
                onMap={goMap}
              />
            ) : (
              <>
                <VisitDialogue
                  topic={topic}
                  settings={settings}
                  hasVoice={!!voice}
                  onListen={listen}
                />
                <VisitChoices
                  topic={topic}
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
      )}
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
                  leaveNow();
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

/** A visit left before its end (NFR-10): where the HV was, and the branch's turn when inside one. */
function logLeave(topicId: string) {
  const st = useVisitStore.getState();
  if (st.topic?.id !== topicId) return;
  const part = visitPart(st);
  if (part === 'review') return;
  if (st.active) {
    const id = st.topic.situations[st.active.k]?.id ?? '';
    void logEvent({
      type: 'leave',
      situationId: id,
      turn: branchTurn(st.steps, st.cursor, st.active.k).i,
    });
  }
  void logEvent({ type: 'visitLeave', situationId: topicId, part });
}

/** Back on "Quay lại" after "Ở lại" / Esc (AC-13.5). */
function focusBack() {
  document.querySelector<HTMLButtonElement>('.conv-bar__back')?.focus();
}

/** The body of "Rời cuộc hội thoại?"; the box takes the focus on its title (AC-13.5). */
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
