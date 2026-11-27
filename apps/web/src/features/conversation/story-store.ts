import {
  type ConvStoryProgress,
  type MeetId,
  type RoomState,
  STORY_STAGES,
  type StoryRoleId,
  type StoryScript,
  type Zh,
  roomStart,
  sceneAt,
} from '@sat/shared';
import { create } from 'zustand';
import { STORY_TEXT } from './story-text';

export type StoryPhase =
  | 'loading'
  /** Waiting for the HV to talk to the situation's character (AC-16.1). */
  | 'await'
  | 'walking'
  | 'stage'
  /** The situation's last line showed: "Xem tổng kết". */
  | 'finished'
  | 'review';

export type Speaker = 'you' | StoryRoleId;
export type HistoryItem =
  | { kind: 'title'; id: string; stage: number }
  | { kind: 'context'; id: string; text: string }
  | { kind: 'line'; id: string; who: Speaker; zh: Zh };

interface StoryStore {
  phase: StoryPhase;
  /** No longer loaded (situations are saved like S30's); kept for the map's callers, always null. */
  progress: ConvStoryProgress | null;
  /** Bumped on every new run: the page places the room again (AC-14.3). */
  epoch: number;
  runId: string;
  /** The restaurant situation (= S31 stage) of this run, 1 – 5. */
  stage: number;
  /** A line of the bottom panel: "Bây giờ hãy nói chuyện với …", "Đã xong tình huống …". */
  notice: string | null;
  /** A scripted move of the stage is running: the next line / the options wait for it (AC-17.5). */
  moving: boolean;
  history: HistoryItem[];
  /** The one bubble: the newest line (AC-17.2). */
  bubble: { id: string; who: Speaker; zh: Zh } | null;
  /** For durations in the events (NFR-10). */
  stageStartedAt: number;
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
  /** The mistakes of the run just completed, for "Tổng kết". */
  result: { mistakes: number } | null;

  /** A fresh run of situation `k`: the room as the earlier situations leave it, the HV where they end (§7 "Điểm gặp"). */
  start: (script: StoryScript, k: number) => void;
  setPhase: (phase: StoryPhase) => void;
  setNotice: (text: string | null) => void;
  setMoving: (moving: boolean) => void;
  pushLine: (id: string, who: Speaker, zh: Zh) => void;
  clearBubble: () => void;
  stageStarted: () => void;
  finishStage: (mistakes: number) => void;
  showReview: () => void;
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

/** Where the HV is when situation k starts: after the situations before it (§7 "Điểm gặp"). */
const START_AT: readonly (MeetId | null)[] = ['door', 'table', 'table', 'kitchen', 'cashier'];

/**
 * 022 S31 — one run of one restaurant situation in the 3D room (owner decision 2026-11-27: one situation per session,
 * chosen on S29). The run is saved like an S30 run (`progress-store`), never here.
 */
export const useStoryStore = create<StoryStore>()((set, get) => ({
  phase: 'loading',
  progress: null,
  epoch: 0,
  runId: '',
  stage: 1,
  notice: null,
  moving: false,
  history: [],
  bubble: null,
  stageStartedAt: 0,
  room: roomStart(),
  opened: [],
  speakErrors: [],
  cues: [],
  at: 'door',
  announce: null,
  result: null,

  start: (script, k) =>
    set({
      phase: 'await',
      epoch: get().epoch + 1,
      runId: uuid(),
      stage: k,
      notice: null,
      moving: false,
      history: [
        { kind: 'title', id: `t${k}`, stage: k },
        { kind: 'context', id: `c${k}`, text: script.stages[k - 1]?.context ?? '' },
      ],
      bubble: null,
      room: sceneAt(script, k - 1),
      opened: [],
      speakErrors: [],
      cues: [],
      at: START_AT[k - 1] ?? null,
      result: null,
    }),

  setPhase: (phase) => set({ phase }),
  setNotice: (notice) => set({ notice }),
  setMoving: (moving) => set({ moving }),
  pushLine: (id, who, zh) => {
    if (get().history.some((h) => h.id === id)) return;
    set({ history: [...get().history, { kind: 'line', id, who, zh }], bubble: { id, who, zh } });
  },
  clearBubble: () => set({ bubble: null }),
  stageStarted: () => set({ phase: 'stage', notice: null, stageStartedAt: Date.now() }),

  finishStage: (mistakes) => {
    if (get().result) return;
    const name = STORY_STAGES[get().stage - 1]?.name ?? '';
    set({ result: { mistakes }, notice: STORY_TEXT.situationDone(name), phase: 'finished' });
  },

  showReview: () => set({ phase: 'review', bubble: null }),
  setRoom: (room) => set({ room }),
  open: (id) => set({ opened: get().opened.includes(id) ? get().opened : [...get().opened, id] }),
  markCue: (key) => set({ cues: [...get().cues, key] }),
  setAt: (at) => set({ at }),
  say: (text) => set({ announce: { text, at: Date.now() } }),
  speechFailed: (id) =>
    set({
      speakErrors: get().speakErrors.includes(id) ? get().speakErrors : [...get().speakErrors, id],
    }),
}));
