import {
  type ConvStoryProgress,
  type MeetId,
  type RoomState,
  STORY_STAGES,
  STORY_STAGE_COUNT,
  type StoryRoleId,
  type StoryScript,
  type Zh,
  convStoryProgressSchema,
  roomStart,
  sceneAt,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useMissionsStore } from '../missions/missions-store';
import { STORY_TEXT } from './story-text';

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

export type Speaker = 'you' | StoryRoleId;
export type HistoryItem =
  | { kind: 'title'; id: string; stage: number }
  | { kind: 'context'; id: string; text: string }
  | { kind: 'line'; id: string; who: Speaker; zh: Zh };

export type SaveState = 'idle' | 'saving' | 'saved' | 'retrying';
const RETRY_MS = 3000;

interface StoryStore {
  phase: StoryPhase;
  /** The last progress the server answered (the map label, "Lần tốt nhất" — AC-14.1, AC-14.3). */
  progress: ConvStoryProgress | null;
  /** Bumped on every load / new run: the page places the room again (AC-14.3, AC-14.4). */
  epoch: number;
  runId: string;
  /** Finished stages of this run, in order (the first `saved` are stored — AC-19.2, AC-19.6). */
  done: { n: number; mistakes: number }[];
  saved: number;
  save: SaveState;
  /** The stage being awaited / played (1 – 5). */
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
  /** Where everyone and every dish is (the 2D view draws it; the 3D view animates towards it — AC-21.1). */
  room: RoomState;
  /** Lines whose meaning was opened with "Xem nghĩa" (AC-7.3), lines whose reading failed (AC-8.6). */
  opened: string[];
  speakErrors: string[];
  /** Stage move cues already run (`<run>:<stage>:<line>`, AC-17.5). */
  cues: string[];
  /** The meet point the HV stands (or sits) at, null elsewhere in the room (AC-21.3). */
  at: MeetId | null;
  /** The newest message for screen readers outside a stage's lines (AC-21.3), keyed so a repeat is read again. */
  announce: { text: string; at: number } | null;
  /** Totals of the run just completed, for "Tổng kết" (AC-20.1). */
  completedRun: { stages: { n: number; mistakes: number }[]; total: number; best: number } | null;

  load: (script: StoryScript) => Promise<void>;
  /** Only the progress, for the map label (AC-14.1, AC-2.5). */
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
  setAt: (at: MeetId | null) => void;
  say: (text: string) => void;
}

const uuid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (Number(c) ^ ((Math.random() * 16) >> (Number(c) / 4))).toString(16),
      );

const stageName = (n: number) => STORY_STAGES[n - 1]?.name ?? '';

/** Title + context of stage n (AC-17.4: the history lists every stage title and context). */
function opening(script: StoryScript, n: number): HistoryItem[] {
  return [
    { kind: 'title', id: `t${n}`, stage: n },
    { kind: 'context', id: `c${n}`, text: script.stages[n - 1]?.context ?? '' },
  ];
}

/** Everything a resumed run has already shown: stages 1 … done with their interludes (AC-14.4). */
function replay(script: StoryScript, done: number): HistoryItem[] {
  const out: HistoryItem[] = [];
  for (let n = 1; n <= done; n++) {
    out.push(...opening(script, n));
    const meta = STORY_STAGES[n - 1];
    script.stages[n - 1]?.lines.forEach((l, i) =>
      out.push({
        kind: 'line',
        id: `s${n}-${i}`,
        who: l.speaker === 'you' ? 'you' : (meta?.speaker ?? 'waiter'),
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

/** Where the HV is after k finished stages (§7 "Điểm gặp"; AC-14.4). */
const STAGE_AT: readonly (MeetId | null)[] = ['door', 'table', 'table', 'kitchen', 'cashier'];

let retryTimer: number | null = null;
let flushing = false;
let loaded: StoryScript | null = null;

/** 022 V26-55 S31 — one run of the restaurant story and its per-stage checkpoint (REQ-14, REQ-19). */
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
    room: roomStart(),
    opened: [],
    speakErrors: [],
    cues: [],
    at: 'door' as MeetId | null,
  });

  /** Stores the finished stages not stored yet, in order; retries every 3 s while S31 is open (AC-19.6). */
  const flush = async () => {
    if (flushing) return;
    flushing = true;
    try {
      for (;;) {
        const { done, saved, runId } = get();
        const next = done[saved];
        if (!next) break;
        set({ save: 'saving' });
        try {
          const res = convStoryProgressSchema.parse(
            await apiRequest<unknown>('/conversation/story/stages', {
              method: 'POST',
              body: JSON.stringify({ runId, stage: next.n, mistakes: next.mistakes }),
            }),
          );
          if (get().runId !== runId) break;
          set({ saved: saved + 1, progress: res });
          void useMissionsStore.getState().check(); // 023 AC-12.1
        } catch (err) {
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
    phase: 'loading',
    progress: null,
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
    room: roomStart(),
    opened: [],
    speakErrors: [],
    cues: [],
    at: 'door',
    announce: null,

    load: async (script) => {
      loaded = script;
      set({ phase: 'loading', bubble: null, moving: false });
      try {
        const progress = convStoryProgressSchema.parse(
          await apiRequest<unknown>('/conversation/story'),
        );
        const stages = progress.run?.stages ?? [];
        if (progress.run && stages.length > 0 && stages.length < STORY_STAGE_COUNT) {
          const at = stages.length + 1;
          set({
            ...fresh(script),
            progress,
            runId: progress.run.id,
            done: stages,
            saved: stages.length,
            stage: at,
            resumedAt: at,
            history: [...replay(script, stages.length), ...opening(script, at)],
            room: sceneAt(script, stages.length),
            at: STAGE_AT[stages.length] ?? null,
          });
        } else
          set({
            ...fresh(script),
            progress,
            runId: progress.run?.id ?? uuid(),
          });
      } catch {
        // never a new run in place of progress that could not be loaded (AC-1.6)
        set({ phase: 'error' });
      }
    },

    loadProgress: async () => {
      try {
        const progress = convStoryProgressSchema.parse(
          await apiRequest<unknown>('/conversation/story'),
        );
        set({ progress });
      } catch {
        /* the label keeps what it had */
      }
    },

    newRun: (script) => set({ ...fresh(script), progress: get().progress }),

    restartRun: async (script) => {
      const { runId, saved } = get();
      get().stopRetry();
      if (saved > 0)
        try {
          const res = convStoryProgressSchema.parse(
            await apiRequest<unknown>('/conversation/story/restart', {
              method: 'POST',
              body: JSON.stringify({ runId }),
            }),
          );
          set({ progress: res });
        } catch {
          /* a stale run on the server is answered by 409 on the next save and resumed there */
        }
      get().newRun(script);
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
      const { stage, done, progress } = get();
      if (done.some((d) => d.n === stage)) return;
      const next = [...done, { n: stage, mistakes }];
      const last = stage >= STORY_STAGE_COUNT;
      const total = next.reduce((n, d) => n + d.mistakes, 0);
      const best = Math.min(progress?.best ?? total, total);
      set({
        done: next,
        notice: STORY_TEXT.stageDone(stage, stageName(stage)),
        phase: last ? 'finished' : 'interlude',
        ...(last
          ? {
              completedRun: { stages: next, total, best },
              // the label and "Lần tốt nhất" at once; the server answer confirms it (AC-19.5)
              progress: { completed: true, today: progress?.today ?? 0, best, run: null },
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
