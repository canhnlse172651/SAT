import {
  type ConvStoryProgress,
  type ConvTopicId,
  type RoomState,
  RESTAURANT_ROOM,
  RESTAURANT_STORY,
  STORY_ID,
  type StoryDef,
  type StoryRoom,
  type StoryScript,
  type Zh,
  convStoriesSchema,
  convStoryProgressSchema,
  placeAt,
  storyDef,
  storyRoom,
  vnDayKey,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useMissionsStore } from '../missions/missions-store';
import { useSessionStore } from '../session/session-store';
import { storyText } from './story-text';

export type StoryPhase =
  | 'loading'
  | 'error'
  /** Waiting for the HV to start the stage `stage` (AC-16.1). */
  | 'await'
  | 'walking'
  | 'stage'
  | 'interlude'
  /** Stage 5 is over: "Xem tổng kết" (AC-19.5). */
  | 'finished'
  | 'review';

/** `you` or a role of the story. */
export type Speaker = string;
export type HistoryItem =
  | { kind: 'title'; id: string; stage: number }
  | { kind: 'context'; id: string; text: string }
  | { kind: 'line'; id: string; who: Speaker; zh: Zh };

export type SaveState = 'idle' | 'saving' | 'saved' | 'retrying';
const RETRY_MS = 3000;

interface StoryStore {
  /** The topic of the story on S31 (V26-61; the restaurant until the page says otherwise). */
  topic: ConvTopicId;
  phase: StoryPhase;
  /** The last progress the server answered for `topic` ("Lần tốt nhất" — AC-14.1, AC-14.3). */
  progress: ConvStoryProgress | null;
  /** Every story topic's progress, for the map labels (AC-2.5). */
  progressByTopic: Readonly<Partial<Record<ConvTopicId, ConvStoryProgress>>>;
  /** Bumped on every load / new run: the page places the room again (AC-14.3, AC-14.4). */
  epoch: number;
  runId: string;
  /** Finished stages of this run, in order (the first `saved` are stored — AC-19.2, AC-19.6). */
  done: { n: number; mistakes: number }[];
  saved: number;
  save: SaveState;
  /** The stage being awaited / played (1 – the topic's stage count). */
  stage: number;
  /** The run was resumed at this stage: "Tiếp tục từ chặng …" until it starts (AC-14.4). */
  resumedAt: number | null;
  /** A line of the bottom panel: "Bây giờ hãy nói chuyện với …", "Đã xong chặng …". */
  notice: string | null;
  /** A scripted move of the stage is running: the next line / the options wait for it (AC-17.5). */
  moving: boolean;
  history: HistoryItem[];
  /** The one bubble: the newest line (AC-17.2). */
  bubble: { id: string; who: Speaker; zh: Zh } | null;
  /** For durations in the events (NFR-10). */
  stageStartedAt: number;
  runStartedAt: number;
  /** Where everyone and every dish is (the 3D room animates towards it). */
  room: RoomState;
  /** Lines whose meaning was opened with "Xem nghĩa" (AC-7.3), lines whose reading failed (AC-8.6). */
  opened: string[];
  speakErrors: string[];
  /** Stage move cues already run (`<run>:<stage>:<line>`, AC-17.5). */
  cues: string[];
  /** The meet point the HV stands (or sits) at, null elsewhere in the place (AC-21.3). */
  at: string | null;
  /** The newest message for screen readers outside a stage's lines (AC-21.3), keyed so a repeat is read again. */
  announce: { text: string; at: number } | null;
  /** Totals of the run just completed, for "Tổng kết" (AC-20.1). */
  completedRun: { stages: { n: number; mistakes: number }[]; total: number; best: number } | null;

  /** Opens the story of `topic` (resumes today's run — AC-14.4). */
  load: (script: StoryScript, topic?: ConvTopicId) => Promise<void>;
  /** Only the progress of every story topic, for the map labels (AC-14.1, AC-2.5). */
  loadProgress: () => Promise<void>;
  newRun: (script: StoryScript) => void;
  restartRun: (script: StoryScript) => Promise<void>;
  setPhase: (phase: StoryPhase) => void;
  setNotice: (text: string | null) => void;
  setMoving: (moving: boolean) => void;
  pushLine: (id: string, who: Speaker, zh: Zh) => void;
  clearBubble: () => void;
  stageStarted: () => void;
  finishStage: (mistakes: number) => void;
  interludeEnded: (script: StoryScript) => void;
  showReview: () => void;
  stopRetry: () => void;
  setRoom: (room: RoomState) => void;
  open: (id: string) => void;
  speechFailed: (id: string) => void;
  markCue: (key: string) => void;
  setAt: (at: string | null) => void;
  say: (text: string) => void;
}

const uuid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (Number(c) ^ ((Math.random() * 16) >> (Number(c) / 4))).toString(16),
      );

const defOf = (topic: ConvTopicId): StoryDef => storyDef(topic) ?? RESTAURANT_STORY;
const roomOf = (topic: ConvTopicId): StoryRoom => storyRoom(topic) ?? RESTAURANT_ROOM;

/** Title + context of stage n (AC-17.4: the history lists every stage title and context). */
function opening(script: StoryScript, n: number): HistoryItem[] {
  return [
    { kind: 'title', id: `t${n}`, stage: n },
    { kind: 'context', id: `c${n}`, text: script.stages[n - 1]?.context ?? '' },
  ];
}

/** Everything a resumed run has already shown: stages 1 … done with their interludes (AC-14.4). */
function replay(script: StoryScript, def: StoryDef, done: number): HistoryItem[] {
  const out: HistoryItem[] = [];
  for (let n = 1; n <= done; n++) {
    out.push(...opening(script, n));
    const meta = def.stages[n - 1];
    script.stages[n - 1]?.lines.forEach((l, i) =>
      out.push({
        kind: 'line',
        id: `s${n}-${i}`,
        who: l.speaker === 'you' ? 'you' : (meta?.speaker ?? ''),
        zh: { hanzi: l.hanzi, pinyin: l.pinyin, meaning: l.meaning },
      }),
    );
    script.interludes[n - 1]?.steps.forEach((st, i) => {
      if ('line' in st)
        out.push({ kind: 'line', id: `i${n}-${i}`, who: st.line.role, zh: st.line });
    });
  }
  return out;
}

/**
 * A finished stage sent but not yet confirmed (NFR-14): kept on the device until the server answers, and sent again the
 * next time S31 opens — leaving (closing, reloading) while it is being saved never loses it. The server answers a stage
 * already recorded as is, so a resend is never counted twice.
 */
interface PendingStage {
  user: string;
  topic: string;
  runId: string;
  stage: number;
  mistakes: number;
  /** The VN day it was finished: a stage of an earlier day's run is never resent (AC-14.7). */
  day: string;
}
const PENDING_KEY = 'sat.story.pendingStages';
const isPending = (v: unknown): v is PendingStage => {
  const p = v as Partial<PendingStage> | null;
  return (
    !!p &&
    typeof p.user === 'string' &&
    typeof p.topic === 'string' &&
    typeof p.runId === 'string' &&
    Number.isInteger(p.stage) &&
    Number.isInteger(p.mistakes) &&
    typeof p.day === 'string'
  );
};
function readPending(): PendingStage[] {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(PENDING_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter(isPending) : [];
  } catch {
    return [];
  }
}
function writePending(list: PendingStage[]): void {
  try {
    if (list.length > 0) window.localStorage.setItem(PENDING_KEY, JSON.stringify(list));
    else window.localStorage.removeItem(PENDING_KEY);
  } catch {
    /* no storage (private mode): only the in-page retry and keepalive remain */
  }
}
const samePending = (a: PendingStage, b: PendingStage) =>
  a.user === b.user && a.topic === b.topic && a.runId === b.runId && a.stage === b.stage;
const keepPending = (p: PendingStage) =>
  writePending([...readPending().filter((x) => !samePending(x, p)), p]);
const dropPending = (p: PendingStage) =>
  writePending(readPending().filter((x) => !samePending(x, p)));
const pendingOf = (topic: string, runId: string, stage: number, mistakes: number) => {
  const user = useSessionStore.getState().user?.id;
  return user ? { user, topic, runId, stage, mistakes, day: vnDayKey(new Date()) } : null;
};
/** An answer that a resend can never change (validation, another run — 409): the stage is not kept. */
const final = (err: unknown) =>
  err instanceof ApiError &&
  err.status >= 400 &&
  err.status < 500 &&
  err.status !== 401 &&
  err.status !== 408 &&
  err.status !== 429;

/** `POST /api/conversation/story/stages`, sent with keepalive so it still reaches the server when the page is left. */
async function postStage(p: Omit<PendingStage, 'user' | 'day'>, handleUnauthorized = true) {
  return convStoryProgressSchema.parse(
    await apiRequest<unknown>('/conversation/story/stages', {
      method: 'POST',
      keepalive: true,
      handleUnauthorized,
      body: JSON.stringify({
        topic: p.topic,
        runId: p.runId,
        stage: p.stage,
        mistakes: p.mistakes,
      }),
    }),
  );
}

/** Sends again the stages of `topic` this device finished today but never saw confirmed (NFR-14), in order. */
async function resendPending(topic: string): Promise<void> {
  const user = useSessionStore.getState().user?.id;
  if (!user) return;
  const today = vnDayKey(new Date());
  const all = readPending();
  const current = all.filter((p) => p.day === today);
  if (current.length !== all.length) writePending(current);
  const mine = current
    .filter((p) => p.user === user && p.topic === topic)
    .sort((a, b) => a.stage - b.stage);
  for (const p of mine)
    try {
      await postStage(p, false);
      dropPending(p);
    } catch (err) {
      if (!final(err)) return; // offline / server down: kept for the next opening
      dropPending(p);
    }
}

let retryTimer: number | null = null;
let flushing = false;
/** "Bắt đầu lại" still being sent: the new run's first stage waits for it, or the old run would answer 409 (AC-18.5). */
let restarting: Promise<void> | null = null;
let loaded: StoryScript | null = null;

/** The story of the topic on S31 (V26-61). */
export const useStoryDef = (): StoryDef => defOf(useStoryStore((s) => s.topic));

/** 022 S31 — one run of a topic story and its per-stage checkpoint (REQ-14, REQ-19; V26-55, V26-61). */
export const useStoryStore = create<StoryStore>()((set, get) => {
  const fresh = (script: StoryScript) => ({
    runId: uuid(),
    done: [],
    saved: 0,
    save: 'idle' as const,
    stage: 1,
    resumedAt: null,
    notice: null,
    moving: false,
    history: opening(script, 1),
    bubble: null,
    completedRun: null,
    runStartedAt: Date.now(),
    phase: 'await' as const,
    epoch: get().epoch + 1,
    room: roomOf(get().topic).start(),
    opened: [],
    speakErrors: [],
    cues: [],
    at: roomOf(get().topic).atAfter[0] ?? null,
  });

  /** Stores the finished stages not stored yet, in order; retries every 3 s while S31 is open (AC-19.6). */
  const flush = async () => {
    if (flushing) return;
    flushing = true;
    try {
      if (restarting) await restarting;
      for (;;) {
        const { done, saved, runId, topic } = get();
        const next = done[saved];
        if (!next) break;
        set({ save: 'saving' });
        const pending = pendingOf(topic, runId, next.n, next.mistakes);
        if (pending) keepPending(pending);
        try {
          const res = await postStage({ topic, runId, stage: next.n, mistakes: next.mistakes });
          if (pending) dropPending(pending);
          if (get().runId !== runId) break;
          set({
            saved: saved + 1,
            progress: res,
            progressByTopic: { ...get().progressByTopic, [topic]: res },
          });
          void useMissionsStore.getState().check(); // 023 AC-12.1
        } catch (err) {
          if (pending && final(err)) dropPending(pending);
          if (err instanceof ApiError && err.status === 409 && loaded) {
            // another device moved on or restarted: take the server's run (AC-19.4)
            void get().load(loaded);
            break;
          }
          set({ save: 'retrying' });
          if (retryTimer === null)
            retryTimer = window.setTimeout(() => {
              retryTimer = null;
              void flush();
            }, RETRY_MS);
          return;
        }
      }
      if (get().saved >= get().done.length && get().done.length > 0) set({ save: 'saved' });
    } finally {
      flushing = false;
    }
  };

  return {
    topic: STORY_ID as ConvTopicId,
    phase: 'loading',
    progress: null,
    progressByTopic: {},
    epoch: 0,
    runId: '',
    done: [],
    saved: 0,
    save: 'idle',
    stage: 1,
    resumedAt: null,
    notice: null,
    moving: false,
    history: [],
    bubble: null,
    stageStartedAt: 0,
    runStartedAt: 0,
    completedRun: null,
    room: RESTAURANT_ROOM.start(),
    opened: [],
    speakErrors: [],
    cues: [],
    at: 'door',
    announce: null,

    load: async (script, topic = get().topic) => {
      loaded = script;
      if (topic !== get().topic) get().stopRetry();
      set({ topic, phase: 'loading', bubble: null, moving: false });
      const def = defOf(topic);
      const room = roomOf(topic);
      try {
        // a stage finished while the page was being left is stored first, so the run resumes after it (NFR-14)
        await resendPending(topic);
        const progress = convStoryProgressSchema.parse(
          await apiRequest<unknown>(`/conversation/story?topic=${encodeURIComponent(topic)}`),
        );
        if (get().topic !== topic) return;
        const stages = progress.run?.stages ?? [];
        const progressByTopic = { ...get().progressByTopic, [topic]: progress };
        if (progress.run && stages.length > 0 && stages.length < def.stages.length) {
          const at = stages.length + 1;
          set({
            ...fresh(script),
            progress,
            progressByTopic,
            runId: progress.run.id,
            done: stages,
            saved: stages.length,
            stage: at,
            resumedAt: at,
            history: [...replay(script, def, stages.length), ...opening(script, at)],
            room: placeAt(room, script, stages.length),
            at: room.atAfter[stages.length] ?? null,
          });
        } else
          set({
            ...fresh(script),
            progress,
            progressByTopic,
            runId: progress.run?.id ?? uuid(),
          });
      } catch {
        // never a new run in place of progress that could not be loaded (AC-1.6)
        set({ phase: 'error' });
      }
    },

    loadProgress: async () => {
      try {
        const { items } = convStoriesSchema.parse(
          await apiRequest<unknown>('/conversation/stories'),
        );
        const progressByTopic: Partial<Record<ConvTopicId, ConvStoryProgress>> = {};
        for (const { topic, ...p } of items) progressByTopic[topic as ConvTopicId] = p;
        set({ progressByTopic, progress: progressByTopic[get().topic] ?? get().progress });
      } catch {
        /* the label keeps what it had */
      }
    },

    newRun: (script) => set({ ...fresh(script), progress: get().progress }),

    restartRun: async (script) => {
      const { runId, saved, done, topic } = get();
      get().stopRetry();
      // the dropped run's unconfirmed stages are never sent again (they would reopen it)
      writePending(readPending().filter((p) => !(p.topic === topic && p.runId === runId)));
      // the new run shows at once (stage 1); the server drops the old one meanwhile — with keepalive, so leaving S31 right
      // after "Bắt đầu lại" still drops it (NFR-14)
      get().newRun(script);
      if (saved === 0 && done.length === 0) return;
      const req = (async () => {
        try {
          const res = convStoryProgressSchema.parse(
            await apiRequest<unknown>('/conversation/story/restart', {
              method: 'POST',
              keepalive: true,
              body: JSON.stringify({ topic, runId }),
            }),
          );
          if (get().topic === topic)
            set({ progress: res, progressByTopic: { ...get().progressByTopic, [topic]: res } });
        } catch {
          /* a stale run on the server is answered by 409 on the next save and resumed there */
        }
      })();
      restarting = req;
      await req;
      if (restarting === req) restarting = null;
    },

    setPhase: (phase) => set({ phase }),
    setNotice: (notice) => set({ notice }),
    setMoving: (moving) => set({ moving }),
    pushLine: (id, who, zh) => {
      if (get().history.some((h) => h.id === id)) return;
      set({ history: [...get().history, { kind: 'line', id, who, zh }], bubble: { id, who, zh } });
    },
    clearBubble: () => set({ bubble: null }),
    stageStarted: () =>
      set({ phase: 'stage', resumedAt: null, notice: null, stageStartedAt: Date.now() }),

    finishStage: (mistakes) => {
      const { stage, done, progress, topic } = get();
      if (done.some((d) => d.n === stage)) return;
      const next = [...done, { n: stage, mistakes }];
      const def = defOf(topic);
      const last = stage >= def.stages.length;
      const total = next.reduce((n, d) => n + d.mistakes, 0);
      const best = Math.min(progress?.best ?? total, total);
      set({
        done: next,
        notice: storyText(def).stageDone(stage, def.stages[stage - 1]?.name ?? ''),
        phase: last ? 'finished' : 'interlude',
        ...(last
          ? {
              completedRun: { stages: next, total, best },
              // the label and "Lần tốt nhất" at once; the server answer confirms it (AC-19.5)
              progress: { completed: true, today: progress?.today ?? 0, best, run: null },
              progressByTopic: {
                ...get().progressByTopic,
                [topic]: { completed: true, today: progress?.today ?? 0, best, run: null },
              },
            }
          : {}),
      });
      void flush();
    },

    interludeEnded: (script) => {
      const n = get().stage + 1;
      set({ stage: n, phase: 'await', history: [...get().history, ...opening(script, n)] });
    },

    showReview: () => set({ phase: 'review', bubble: null }),

    stopRetry: () => {
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      retryTimer = null;
    },
    setRoom: (room) => set({ room }),
    open: (id) => set({ opened: get().opened.includes(id) ? get().opened : [...get().opened, id] }),
    markCue: (key) => set({ cues: [...get().cues, key] }),
    setAt: (at) => set({ at }),
    say: (text) => set({ announce: { text, at: Date.now() } }),
    speechFailed: (id) =>
      set({
        speakErrors: get().speakErrors.includes(id)
          ? get().speakErrors
          : [...get().speakErrors, id],
      }),
  };
});
