import {
  CONV_TOPIC_IDS,
  type ConvTopicId,
  RESTAURANT_ROOM,
  RESTAURANT_STORY,
  type RoomPoint,
  type StoryDef,
  type StoryRoom,
  type StoryScript,
  drawableOf,
  storyDef,
  storyRole,
  storyRoom,
} from '@sat/shared';
import { RESTAURANT_STORY_SCRIPT, STORY_SCRIPTS } from '@sat/shared/conversation-scripts';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, Dialog, HanziText, Icon, PinyinText, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { canWebGL } from '../chibi/webgl';
import { useGameStore } from '../game/game-store';
import { topicItem } from '../village/village-items';
import { useVillageStore } from '../village/village-store';
import { CONV_TEXT } from './conversation-text';
import { type ConvEvent, logEvent, platformName } from './events';
import { HistoryPanel } from './HistoryPanel';
import type { StorySceneHandle } from './story-scene';
import { StoryStage } from './StoryStage';
import { useSceneSettings } from './scene-settings';
import { useSceneStore } from './scene-store';
import { loadMandarinVoice, speak, stopSpeech } from './speech';
import { StoryLine } from './StoryLine';
import { StoryMenu } from './StoryMenu';
import { StoryPanel } from './StoryPanel';
import { StoryReview } from './StoryReview';
import { useStoryDef, useStoryStore } from './story-store';
import { STORY_TEXT, speakerName, storyText } from './story-text';
import { GAP_MS, SPEECH_GUARD_MS, useTurnPlayer } from './use-turn-player';
import './conversation.css';
import { MissionNotice } from '../missions/MissionNotice';
import './restaurant.css';

const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

interface StoryParts {
  def: StoryDef;
  place: StoryRoom;
  script: StoryScript;
}
const PARTS = new Map<ConvTopicId, StoryParts>();
/** The definition, place and lines of `topic`'s story — the same objects on every render (stable for hooks). */
function storyParts(topic: ConvTopicId): StoryParts {
  let p = PARTS.get(topic);
  if (!p) {
    p = {
      def: storyDef(topic) ?? RESTAURANT_STORY,
      place: storyRoom(topic) ?? RESTAURANT_ROOM,
      script: STORY_SCRIPTS[topic] ?? RESTAURANT_STORY_SCRIPT,
    };
    PARTS.set(topic, p);
  }
  return p;
}

/** S31 for the restaurant (V26-55) — the route of `/giai-tri/nha-hang`. */
export function RestaurantPage() {
  return <StoryPage topic="nha-hang" />;
}

/**
 * S31 — a topic story (022 V26-55 restaurant, V26-61 every story topic; REQ-14 – REQ-21): the topic's 3D place (or its
 * 2D picture) where the HV walks to the staff; the lines appear in a bubble over the speaker, the replies in the bottom
 * panel; stages with interludes, saved per stage and resumed at the first unfinished stage; "Tổng kết" at the end.
 */
export function StoryPage({ topic }: { topic: ConvTopicId }) {
  const { def, place, script: SCRIPT } = useMemo(() => storyParts(topic), [topic]);
  const T = storyText(def);
  useDocumentTitle(T.title);
  useShellFocus(true);
  const navigate = useNavigate();
  const location = useLocation();
  const [settings, setSettings] = useSceneSettings();
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);
  const [view, setView] = useState<'3d' | '2d'>(() => (canWebGL() ? '3d' : '2d'));
  const [still, setStill] = useState(reducedMotion);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const scene = useRef<StorySceneHandle | null>(null);
  /** A move / walk of the 3D room waiting to finish: run at once if the room falls back to 2D (AC-21.1). */
  const pending = useRef<(() => void) | null>(null);

  const phase = useStoryStore((s) => s.phase);
  const stage = useStoryStore((s) => s.stage);
  const runId = useStoryStore((s) => s.runId);
  const epoch = useStoryStore((s) => s.epoch);
  const room = useStoryStore((s) => s.room);
  const bubble = useStoryStore((s) => s.bubble);
  const moving = useStoryStore((s) => s.moving);
  const cues = useStoryStore((s) => s.cues);
  const done = useStoryStore((s) => s.done);
  const progress = useStoryStore((s) => s.progress);
  const save = useStoryStore((s) => s.save);
  const at = useStoryStore((s) => s.at);
  const opened = useStoryStore((s) => s.opened);
  const speakErrors = useStoryStore((s) => s.speakErrors);
  const storyAnnounce = useStoryStore((s) => s.announce);
  const load = useStoryStore((s) => s.load);
  const cursor = useSceneStore((s) => s.cursor);
  const sceneFor = useSceneStore((s) => s.situationId);
  const mistakes = useSceneStore((s) => s.mistakes);
  const sceneAnnounce = useSceneStore((s) => s.announce);
  const home = useGameStore((s) => s.home);
  const homeStatus = useGameStore((s) => s.status);
  const loadHome = useGameStore((s) => s.load);

  const meta = def.stages[stage - 1] ?? def.stages[0];
  const stageScript = SCRIPT.stages[stage - 1] ?? SCRIPT.stages[0];
  if (!meta || !stageScript) throw new Error('story stages missing');
  const role = storyRole(def, meta.speaker).name;
  const stageKey = `${runId}:${stage}`;
  const ready = phase === 'stage' && sceneFor === stageKey;
  const autoRead = settings.autoRead && !!voice;
  const live = useRef({ autoRead, voice });
  useLayoutEffect(() => {
    live.current = { autoRead, voice };
  });

  useEffect(() => {
    void load(SCRIPT, topic);
  }, [load, SCRIPT, topic]);
  useEffect(() => {
    if (homeStatus === 'idle') void loadHome();
  }, [homeStatus, loadHome]);
  useEffect(() => {
    let gone = false;
    void loadMandarinVoice().then((v) => {
      if (gone) return;
      setVoice(v);
      if (!v) void logEvent({ type: 'noVoice', situationId: topic, platform: platformName() });
    });
    return () => {
      gone = true;
    };
  }, [topic]);
  // leaving S31 stops any reading and any retry (AC-8.5, AC-19.6)
  useEffect(
    () => () => {
      stopSpeech();
      useStoryStore.getState().stopRetry();
    },
    [],
  );
  // NFR-10: the opening of S31 (new run or resumed, 3D or 2D) and how it was reached — a building on the map, the list,
  // a 2D card or a link (an old S29 / S30 link arrives here as a link)
  const source = (location.state as { source?: ConvEvent['source'] } | null)?.source ?? 'link';
  const opened3d = useRef(-1);
  useEffect(() => {
    if (phase !== 'await' || opened3d.current === epoch) return;
    opened3d.current = epoch;
    void logEvent({
      type: 'storyOpen',
      situationId: topic,
      mode: done.length > 0 ? 'resume' : 'new',
      view,
      source,
    });
  }, [phase, epoch, done.length, view, topic, source]);

  /** A scripted move in the 3D room, or at once in 2D; the room state follows (AC-16.6, AC-21.1). */
  const runMove = useCallback(
    (move: string, then: () => void) => {
      // a move to another area while the place is dark (hotel lift, AC-15.8): the last bubble belongs to the old area
      const r = useStoryStore.getState().room;
      const from = r.at.you;
      const dest = place.applyMove(r, move).at.you;
      if (
        from &&
        dest &&
        Math.hypot(from.x - dest.x, from.z - dest.z) > 0.5 &&
        !place.moveWalks(move).some((w) => w.who === 'you')
      )
        useStoryStore.getState().clearBubble();
      const finish = () => {
        pending.current = null;
        const s = useStoryStore.getState();
        s.setRoom(place.applyMove(s.room, move));
        // the HV walked to a meet point in this move (restaurant: led to the table; hotel: to the lift — AC-21.3)
        const before = s.room.at.you;
        const after = place.applyMove(s.room, move).at.you;
        const jumped =
          !!before && !!after && Math.hypot(before.x - after.x, before.z - after.z) > 0.5;
        const walk = place.moveWalks(move).find((w) => w.who === 'you')?.to;
        const to = walk ?? (jumped ? after : undefined);
        if (to)
          s.setAt(
            Object.entries(place.meets).find(
              ([, m]) => Math.hypot(m.x - to.x, m.z - to.z) < 0.05,
            )?.[0] ?? null,
          );
        then();
      };
      if (scene.current) {
        pending.current = finish;
        scene.current.runMove(move, finish);
      } else window.setTimeout(finish, 0);
    },
    [place],
  );

  /* ---------- a stage: the S30 dialogue rules (AC-17.5) ---------- */
  useEffect(() => {
    if (phase !== 'stage' || sceneFor === stageKey) return;
    useSceneStore.getState().start(stageKey, stageScript);
    void logEvent({ type: 'stageStart', situationId: meta.id, stage: meta.n });
  }, [phase, sceneFor, stageKey, stageScript, meta]);

  const cue = ready ? stageScript.moves.find((m) => m.after === cursor - 1) : undefined;
  const cueKey = cue ? `${stageKey}:${cue.after}` : null;
  const holding = moving || (!!cueKey && !cues.includes(cueKey));
  useTurnPlayer({
    script: ready ? stageScript : null,
    ready,
    who: role,
    voice,
    autoRead,
    hold: holding,
    runKey: stageKey,
    subject: meta.id,
  });

  // a line just shown joins the history and becomes the bubble (AC-17.1, AC-17.4)
  useEffect(() => {
    if (!ready || cursor === 0) return;
    const i = cursor - 1;
    const l = stageScript.lines[i];
    if (!l) return;
    useStoryStore
      .getState()
      .pushLine(`s${stage}-${i}`, l.speaker === 'you' ? 'you' : meta.speaker, {
        hanzi: l.hanzi,
        pinyin: l.pinyin,
        meaning: l.meaning,
      });
  }, [ready, cursor, stage, stageScript, meta]);

  // a move of the stage after its line: the next line / the replies wait for it (§7 stage 1 and 2)
  useEffect(() => {
    if (!cue || !cueKey || cues.includes(cueKey)) return;
    const s = useStoryStore.getState();
    s.markCue(cueKey);
    s.setMoving(true);
    runMove(cue.move, () => useStoryStore.getState().setMoving(false));
  }, [cue, cueKey, cues, runMove]);

  // the last line of the stage: recorded once, then the interlude (AC-19.2)
  const ended = ready && cursor >= stageScript.lines.length && !moving;
  useEffect(() => {
    if (!ended) return;
    const s = useStoryStore.getState();
    if (s.done.some((d) => d.n === stage)) return;
    s.finishStage(mistakes);
    s.say(T.stageDone(stage, meta.name));
    void logEvent({
      type: 'stageDone',
      situationId: meta.id,
      stage,
      mistakes,
      durationMs: Math.min(86_400_000, Date.now() - s.stageStartedAt),
    });
    if (stage === 5)
      void logEvent({
        type: 'storyDone',
        situationId: topic,
        mistakes: Math.min(60, s.done.reduce((n, d) => n + d.mistakes, 0) + mistakes),
        durationMs: Math.min(86_400_000, Date.now() - s.runStartedAt),
      });
  }, [ended, stage, mistakes, meta, topic, T]);

  /* ---------- the interlude after stages 1 – 4 (AC-19.1, §7 "Đoạn nối") ---------- */
  useEffect(() => {
    if (phase !== 'interlude') return;
    const steps = SCRIPT.interludes[stage - 1]?.steps ?? [];
    let cancelled = false;
    let timer = 0;
    const step = (k: number) => {
      if (cancelled) return;
      const st = steps[k];
      if (!st) {
        useStoryStore.getState().interludeEnded(SCRIPT);
        return;
      }
      if ('move' in st) {
        runMove(st.move, () => step(k + 1));
        return;
      }
      const who = st.line.role;
      const s = useStoryStore.getState();
      s.pushLine(`i${stage}-${k}`, who, st.line);
      s.say(`${storyRole(def, who).name}: ${st.line.hanzi}`);
      const { autoRead: read, voice: v } = live.current;
      if (read && v) {
        let over = false;
        const next = () => {
          if (over) return;
          over = true;
          window.clearTimeout(timer);
          timer = window.setTimeout(() => step(k + 1), 400);
        };
        speak(st.line.hanzi, v, 1, { end: next, error: next });
        timer = window.setTimeout(next, SPEECH_GUARD_MS);
      } else timer = window.setTimeout(() => step(k + 1), GAP_MS + 800);
    };
    timer = window.setTimeout(() => step(0), 700);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [phase, stage, runMove, SCRIPT, def]);

  /* ---------- walking to the character of the stage (REQ-16) ---------- */
  const talk = useCallback(() => {
    const s = useStoryStore.getState();
    if (s.phase !== 'await' && s.phase !== 'walking') return;
    const m = def.stages[s.stage - 1];
    if (!m) return;
    const start = () => {
      const st = useStoryStore.getState();
      // the HV now stands at the meet: the room state follows, so later moves start from here
      st.setRoom(place.atMeet(st.room, m.meet));
      st.setAt(m.meet);
      st.stageStarted();
    };
    const h = scene.current;
    if (!h) {
      // 2D: no walking — the stage starts at once (AC-21.1)
      start();
      return;
    }
    if (h.isAt(m.meet)) {
      h.faceTo(m.speaker);
      start();
      return;
    }
    const name = storyRole(def, m.speaker).name;
    s.clearBubble();
    s.setNotice(null);
    s.setPhase('walking');
    s.say(STORY_TEXT.walking(name));
    const arrive = () => {
      pending.current = null;
      const st = useStoryStore.getState();
      if (st.phase !== 'walking') return;
      st.setRoom(place.atMeet(st.room, m.meet));
      st.say(STORY_TEXT.arrived(def.meetNames[m.meet] ?? ''));
      scene.current?.faceTo(m.speaker);
      start();
    };
    pending.current = arrive;
    h.walkYou(place.meets[m.meet] ?? { x: 0, z: 0 }, m.meet, arrive);
  }, [def, place]);

  const tapCharacter = useCallback(
    (who: string) => {
      const s = useStoryStore.getState();
      if (s.phase !== 'await' && s.phase !== 'walking') return; // AC-16.6
      const m = def.stages[s.stage - 1];
      if (!m) return;
      if (who === m.speaker) talk();
      else if (who !== 'you') s.setNotice(STORY_TEXT.wrongPerson(storyRole(def, m.speaker).name)); // AC-16.5
    },
    [talk, def],
  );
  const tapFloor = useCallback((p: RoomPoint) => {
    const s = useStoryStore.getState();
    if (s.phase !== 'await' && s.phase !== 'walking') return; // AC-16.6
    pending.current = null;
    if (s.phase === 'walking') s.setPhase('await');
    s.clearBubble();
    s.setNotice(null);
    s.setAt(null);
    scene.current?.walkYou(p, null, () => undefined);
  }, []);

  const onHandle = useCallback((h: StorySceneHandle | null) => {
    scene.current = h;
  }, []);
  const fallback = useCallback(() => {
    scene.current = null;
    setView('2d');
    void logEvent({ type: 'fallback2d', situationId: topic, platform: platformName() });
    // a move or a walk the 3D room was running ends at once (AC-21.1: keep stage, turn and answers)
    const p = pending.current;
    pending.current = null;
    p?.();
  }, [topic]);
  const lowFps = useCallback(() => {
    setStill(true);
    void logEvent({ type: 'lowFps', situationId: topic, platform: platformName() });
  }, [topic]);

  const speakLine = useCallback(
    (text: string, rate: number, key: string) => {
      const v = live.current.voice;
      if (!v) return;
      speak(text, v, rate, {
        error: () => {
          useStoryStore.getState().speechFailed(key);
          void logEvent({ type: 'speakError', situationId: topic, platform: platformName() });
        },
      });
    },
    [topic],
  );

  /* ---------- leaving, restarting ---------- */
  const answered = ready && stageScript.lines.slice(0, cursor).some((l) => l.speaker === 'you');
  const goMap = () => {
    stopSpeech();
    // the map comes back to this topic's building (`conv<k>`; topic 8 → "Ga tàu", 9 → "Sân bay")
    const k = CONV_TOPIC_IDS.indexOf(topic) + 1;
    useVillageStore.getState().setLastItem(topicItem(k));
    const fromMap = (location.state as { fromMap?: boolean } | null)?.fromMap === true;
    if (fromMap && location.key !== 'default') void navigate(-1);
    else void navigate('/giai-tri', { replace: true });
  };
  const back = () => {
    stopSpeech();
    if (phase === 'stage' && answered && !ended) {
      setLeaving(true); // AC-14.6
      return;
    }
    if (phase === 'stage' && !ended)
      void logEvent({ type: 'stageLeave', situationId: meta.id, stage, turn: cursor });
    goMap();
  };
  const restart = () => {
    stopSpeech();
    void logEvent({ type: 'restart', situationId: topic, stage });
    void useStoryStore.getState().restartRun(SCRIPT);
  };

  // a later refresh of the 017 home (xu) never takes the 3D room down: only the first load waits for it
  if (
    phase === 'loading' ||
    phase === 'error' ||
    (!home && homeStatus !== 'ok' && homeStatus !== 'error')
  )
    return (
      <div className="conv story" data-screen="S31">
        <TopBar onBack={goMap} stage={stage} />
        {phase === 'error' ? (
          <div className="conv-error" role="alert">
            <p>{CONV_TEXT.loadFailed}</p>
            <Button onClick={() => void load(SCRIPT)}>{CONV_TEXT.retry}</Button>
          </div>
        ) : (
          <Skeleton />
        )}
      </div>
    );

  const figure = drawableOf(home?.figure ?? null);
  const marker = phase === 'await' || phase === 'walking' ? meta.speaker : null;
  const sceneLabel = T.sceneName(
    at ? (def.meetNames[at] ?? T.inRoom) : T.inRoom,
    role,
    def.meetNames[meta.meet] ?? '',
  );
  const turnInfo = ready
    ? {
        turn: stageScript.lines.slice(0, cursor).filter((l) => l.speaker === 'you').length + 1,
        turns: stageScript.lines.filter((l) => l.speaker === 'you').length,
      }
    : { turn: 0, turns: 0 };

  return (
    <div
      className="conv story"
      data-screen="S31"
      data-story={JSON.stringify({
        stage,
        phase,
        turn: Math.min(turnInfo.turn, turnInfo.turns),
        turns: turnInfo.turns,
        mistakes: ready ? mistakes : 0,
        done,
        completed: progress?.completed ?? false,
        best: progress?.best ?? null,
        at: at ?? 'room',
        view,
        still,
        voice: voice === undefined ? 'loading' : voice ? voice.lang : 'none',
        saved: save,
      })}
    >
      <TopBar
        onBack={back}
        stage={stage}
        extra={
          phase !== 'review' && (
            <>
              <button
                type="button"
                className="story-bar__btn"
                aria-expanded={historyOpen}
                onClick={() => setHistoryOpen((v) => !v)}
              >
                <Icon name="list" size={18} />
                <span>{STORY_TEXT.history}</span>
              </button>
              <StoryMenu
                settings={settings}
                onSettings={(s) => {
                  if (s.autoRead === false) stopSpeech();
                  setSettings(s);
                }}
                hasVoice={!!voice}
                mustAsk={done.length > 0 || answered}
                onRestart={restart}
              />
            </>
          )
        }
      />
      {/* 023 REQ-12 — after the bar, so the bar (and its focused title) is the same element as while loading */}
      <MissionNotice />
      {voice === null && <p className="conv-novoice">{CONV_TEXT.noVoice}</p>}
      {view === '2d' && <p className="story-no3d">{T.no3d}</p>}
      {phase === 'review' ? (
        <main className="story-main story-main--review">
          <StoryReview
            script={SCRIPT}
            hasVoice={!!voice}
            onSpeak={(text, key) => speakLine(text, 1, key)}
            onAgain={() => useStoryStore.getState().newRun(SCRIPT)}
            onMap={goMap}
          />
        </main>
      ) : (
        <main className="story-main">
          <StoryStage
            topic={topic}
            def={def}
            view={view}
            figure={figure}
            still={still}
            room={room}
            epoch={epoch}
            marker={marker}
            speaker={bubble ? bubble.who : null}
            bubbleKey={bubble?.id ?? null}
            bubble={
              bubble && (
                <StoryLine
                  who={speakerName(bubble.who, def)}
                  zh={bubble.zh}
                  settings={settings}
                  opened={opened.includes(bubble.id)}
                  hasVoice={!!voice}
                  failed={speakErrors.includes(bubble.id)}
                  onListen={(rate) => speakLine(bubble.zh.hanzi, rate, bubble.id)}
                  onOpen={() => useStoryStore.getState().open(bubble.id)}
                />
              )
            }
            label={sceneLabel}
            onTalk={talk}
            onTapCharacter={tapCharacter}
            onTapFloor={tapFloor}
            onHandle={onHandle}
            onError={fallback}
            onLowFps={lowFps}
          >
            {historyOpen && (
              <HistoryPanel
                settings={settings}
                hasVoice={!!voice}
                failed={speakErrors}
                onListen={speakLine}
                onClose={() => {
                  setHistoryOpen(false);
                  window.setTimeout(
                    () =>
                      document
                        .querySelector<HTMLButtonElement>('.story-bar__btn[aria-expanded]')
                        ?.focus(),
                    0,
                  );
                }}
              />
            )}
          </StoryStage>
          <StoryPanel
            meta={meta}
            script={stageScript}
            settings={settings}
            hasVoice={!!voice}
            moving={holding}
            onTalk={talk}
            onListenOption={(k, hanzi) => speakLine(hanzi, 1, `o${stageKey}-${cursor}-${k}`)}
            onReview={() => {
              stopSpeech();
              useStoryStore.getState().showReview();
            }}
          />
        </main>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {sceneAnnounce && phase === 'stage' ? (
          <span key={`l${sceneAnnounce.at}`}>{sceneAnnounce.text}</span>
        ) : null}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {storyAnnounce ? <span key={`s${storyAnnounce.at}`}>{storyAnnounce.text}</span> : null}
      </p>
      {leaving && (
        <Dialog
          open
          role="alertdialog"
          title={STORY_TEXT.leaveTitle}
          onClose={() => {
            setLeaving(false);
            window.setTimeout(
              () => document.querySelector<HTMLButtonElement>('.conv-bar__back')?.focus(),
              0,
            );
          }}
          closeButton={false}
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setLeaving(false);
                  window.setTimeout(
                    () => document.querySelector<HTMLButtonElement>('.conv-bar__back')?.focus(),
                    0,
                  );
                }}
              >
                {CONV_TEXT.stay}
              </Button>
              <Button
                onClick={() => {
                  setLeaving(false);
                  void logEvent({ type: 'stageLeave', situationId: meta.id, stage, turn: cursor });
                  goMap();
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

/** The top bar of S31 (AC-15.1): "Quay lại", "Nhà hàng · 餐厅 cāntīng", "Chặng {s}/5", the history and options. */
function TopBar({
  onBack,
  stage,
  extra,
}: {
  onBack: () => void;
  stage: number;
  extra?: ReactNode;
}) {
  const T = storyText(useStoryDef());
  return (
    <header className="conv-bar story-bar">
      <Button variant="ghost" className="conv-bar__back" onClick={onBack}>
        <Icon name="back" />
        {CONV_TEXT.back}
      </Button>
      <h1 className="conv-bar__title story-bar__title">
        {T.title} · <HanziText serif={false}>{T.titleHan}</HanziText>{' '}
        <PinyinText>{T.titlePy}</PinyinText>
      </h1>
      <p className="conv-bar__turn">{T.stageOf(stage)}</p>
      <div className="story-bar__tools">{extra}</div>
    </header>
  );
}

/** The body of "Rời câu chuyện?"; the box takes the focus on its title (AC-21.2). */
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
  return <p ref={ref}>{STORY_TEXT.leaveBody}</p>;
}
