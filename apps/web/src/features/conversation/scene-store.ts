import type { ConvScript, Zh } from '@sat/shared';
import { create } from 'zustand';
import { CONV_TEXT } from './conversation-text';

/** One of the 3 replies of a turn, in this run's shuffled order (AC-5.2). */
export interface OptionView extends Zh {
  right: boolean;
  hint: string | null;
}

interface SceneStore {
  situationId: string | null;
  script: ConvScript | null;
  /** Lines `[0, cursor)` are on screen; `cursor` is the next one (AC-5.1). */
  cursor: number;
  /** Per line: the shuffled options of an HV turn ([] for the other role's lines). */
  options: OptionView[][];
  /** Per line: the options picked wrong (indices into `options`), never again pickable (AC-6.2). */
  wrong: number[][];
  /** The line whose right reply was just picked: "Đúng" shows before the line is added (AC-6.1). */
  rightAt: number | null;
  mistakes: number;
  hint: string | null;
  phase: 'play' | 'review';
  /** Device voice: the line being read and the last line whose reading ended (AC-5.3, AC-8.2). */
  speaking: number | null;
  lastEnded: number | null;
  /** Lines (or `w<i>` words / `m<i>` models of the review) whose reading failed (AC-8.6). */
  speakErrors: string[];
  /** Lines whose meaning was opened with "Xem nghĩa" (AC-7.3). */
  opened: number[];
  /** The latest line for screen readers (AC-13.3), keyed so a repeat is read again. */
  announce: { text: string; at: number } | null;
  start: (situationId: string, script: ConvScript) => void;
  /** The next line of the other role appears; `who` = its role, read with it to screen readers (AC-13.3). */
  reveal: (who?: string) => void;
  pick: (option: number) => void;
  confirmRight: () => void;
  showReview: () => void;
  setSpeaking: (line: number | null) => void;
  speechEnded: (line: number) => void;
  speechFailed: (key: string) => void;
  open: (line: number) => void;
  say: (text: string) => void;
}

function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

const empty = {
  situationId: null,
  script: null,
  cursor: 0,
  options: [],
  wrong: [],
  rightAt: null,
  mistakes: 0,
  hint: null,
  phase: 'play' as const,
  speaking: null,
  lastEnded: null,
  speakErrors: [],
  opened: [],
  announce: null,
};

/** 022 S30 — one run of a situation (§7 "Lần học"): only in memory while S30 is open (AC-10.2). */
export const useSceneStore = create<SceneStore>()((set, get) => ({
  ...empty,

  start: (situationId, script) =>
    set({
      ...empty,
      situationId,
      script,
      options: script.lines.map((l) =>
        l.speaker === 'you'
          ? shuffle([
              { hanzi: l.hanzi, pinyin: l.pinyin, meaning: l.meaning, right: true, hint: null },
              ...l.wrong.map((w) => ({
                hanzi: w.hanzi,
                pinyin: w.pinyin,
                meaning: w.meaning,
                right: false,
                hint: w.hint,
              })),
            ])
          : [],
      ),
      wrong: script.lines.map(() => []),
    }),

  reveal: (who) => {
    const { script, cursor } = get();
    const line = script?.lines[cursor];
    if (!script || !line || line.speaker !== 'other') return;
    set({
      cursor: cursor + 1,
      announce: { text: who ? `${who}: ${line.hanzi}` : line.hanzi, at: Date.now() },
    });
  },

  pick: (option) => {
    const { script, cursor, options, wrong, rightAt, mistakes } = get();
    const line = script?.lines[cursor];
    const chosen = options[cursor]?.[option];
    // after the right reply, or on a reply already marked wrong, nothing happens (AC-6.2, AC-6.5)
    if (!line || line.speaker !== 'you' || !chosen || rightAt !== null) return;
    if (wrong[cursor]?.includes(option)) return;
    if (chosen.right) {
      set({ rightAt: cursor, hint: null, announce: { text: CONV_TEXT.right, at: Date.now() } });
      return;
    }
    const next = wrong.map((w, i) => (i === cursor ? [...w, option] : w));
    set({
      wrong: next,
      mistakes: mistakes + 1,
      hint: chosen.hint,
      announce: { text: `${CONV_TEXT.wrong}. ${chosen.hint ?? ''}`, at: Date.now() },
    });
  },

  confirmRight: () => {
    const { rightAt, cursor } = get();
    if (rightAt === null || rightAt !== cursor) return;
    set({ rightAt: null, cursor: cursor + 1 });
  },

  showReview: () => set({ phase: 'review', speaking: null }),
  setSpeaking: (line) => set({ speaking: line }),
  speechEnded: (line) => set({ speaking: null, lastEnded: line }),
  speechFailed: (key) =>
    set({
      speaking: null,
      speakErrors: get().speakErrors.includes(key)
        ? get().speakErrors
        : [...get().speakErrors, key],
    }),
  open: (line) =>
    set({ opened: get().opened.includes(line) ? get().opened : [...get().opened, line] }),
  say: (text) => set({ announce: { text, at: Date.now() } }),
}));

/** "Lượt {i}/{n}" (AC-4.1): n turns; i = the first turn not answered right yet, or n once all are. */
export function turnOf(script: ConvScript | null, cursor: number): { i: number; n: number } {
  if (!script) return { i: 0, n: 0 };
  const n = script.lines.filter((l) => l.speaker === 'you').length;
  const answered = script.lines.slice(0, cursor).filter((l) => l.speaker === 'you').length;
  return { i: Math.min(answered + 1, n), n };
}
