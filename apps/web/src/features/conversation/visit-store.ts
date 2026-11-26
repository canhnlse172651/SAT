import {
  type ConvLine,
  type ConvRole,
  type ConvScript,
  type ConvTopic,
  type ConvVisit,
  type Zh,
  sameRole,
} from '@sat/shared';
import { create } from 'zustand';
import { CONV_TEXT } from './conversation-text';

/** One of the 3 replies of a branch turn, in this visit's shuffled order (AC-5.2). */
export interface OptionView extends Zh {
  right: boolean;
  hint: string | null;
}

/** One reply of the choice turn or a follow-up turn: a branch (0 – 2) or the goodbye (`null`) (AC-26.1, AC-26.2). */
export interface ChoiceView extends Zh {
  branch: number | null;
  /** The task name: the situation's name, or "Ra về". */
  label: string;
}

type HvTurn = Extract<ConvLine, { speaker: 'you' }>;

/** What one visit shows, in order (§7 "Cuộc hội thoại của chủ đề"). */
export type Step =
  | { kind: 'context'; text: string; branch: number | null }
  | {
      kind: 'say';
      z: Zh;
      role: ConvRole;
      branch: number | null;
      part: 'opening' | 'transition' | 'branch' | 'more' | 'closing';
    }
  | { kind: 'turn'; line: HvTurn; branch: number; you: string; options: OptionView[] }
  | { kind: 'choose'; at: 'choice' | 'more'; you: string; options: ChoiceView[] }
  | { kind: 'done'; branch: number }
  | { kind: 'end' };

/** A branch finished in this visit, with what led into it (AC-9.1, AC-9.2). */
export interface DoneBranch {
  k: number;
  mistakes: number;
  /** The line asked right before the HV's choice, and the HV's choice line. */
  question: { z: Zh; role: ConvRole } | null;
  choice: Zh;
}

interface VisitStore {
  topic: ConvTopic | null;
  visit: ConvVisit | null;
  scripts: readonly ConvScript[];
  /** A new key for every visit ("Học lại", reopening): the timing and the records follow it. */
  runKey: number;
  steps: Step[];
  /** Steps `[0, cursor)` are on screen; `cursor` is the next one. */
  cursor: number;
  /** Per step: the HV's line once a turn / choice is resolved. */
  said: (Zh | null)[];
  /** Per step: replies picked wrong at a branch turn, never pickable again (AC-6.2). */
  wrong: number[][];
  /** The turn whose right reply was just picked: "Đúng" shows before the line joins the dialogue (AC-6.1). */
  rightAt: number | null;
  hint: string | null;
  /** The branch in progress (§7 "Nhánh đang diễn ra"): from the HV's choice to its last line. */
  active: { k: number; mistakes: number; question: DoneBranch['question']; choice: Zh } | null;
  done: DoneBranch[];
  left: boolean;
  phase: 'play' | 'review';
  /** The last spoken line on screen (other role or HV) — the reveal timing and auto-read follow it (AC-5.3, AC-8.3). */
  lastLine: number | null;
  speaking: number | null;
  lastEnded: number | null;
  speakErrors: string[];
  opened: number[];
  announce: { text: string; at: number } | null;
  start: (topic: ConvTopic, visit: ConvVisit, scripts: readonly ConvScript[]) => void;
  /** The next line of the other role appears (AC-5.3). */
  reveal: () => void;
  pick: (option: number) => void;
  confirmRight: () => void;
  showReview: () => void;
  setSpeaking: (step: number | null) => void;
  speechEnded: (step: number) => void;
  speechFailed: (key: string) => void;
  open: (step: number) => void;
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
  topic: null,
  visit: null,
  scripts: [],
  steps: [],
  cursor: 0,
  said: [],
  wrong: [],
  rightAt: null,
  hint: null,
  active: null,
  done: [],
  left: false,
  phase: 'play' as const,
  lastLine: null,
  speaking: null,
  lastEnded: null,
  speakErrors: [],
  opened: [],
  announce: null,
};

const now = (text: string) => ({ text, at: Date.now() });

/** The role speaking with the HV: the role of the last line of the other side up to `upto`, the opener first. */
export function speakerAt(
  steps: readonly Step[],
  upto: number,
  visit: ConvVisit | null,
): ConvRole | null {
  for (let i = Math.min(upto, steps.length) - 1; i >= 0; i--) {
    const s = steps[i];
    if (s?.kind === 'say') return s.role;
  }
  return visit?.opener ?? null;
}

/** The HV's line of a step: a branch turn's right answer or the chosen reply, once resolved. */
export function hvLine(step: Step | undefined, said: Zh | null | undefined): Zh | null {
  if (!step || (step.kind !== 'turn' && step.kind !== 'choose')) return null;
  return said ?? null;
}

/**
 * Shown steps run on over contexts and "Đã xong tình huống …" lines at once (only spoken lines wait for the timing);
 * a branch's last line records it (AC-10.1, AC-25.3).
 */
function flush(
  steps: Step[],
  cursor: number,
  state: Pick<VisitStore, 'active' | 'done' | 'topic'>,
): Partial<VisitStore> {
  let c = cursor;
  let active = state.active;
  let done = state.done;
  let announce: VisitStore['announce'] = null;
  for (;;) {
    const s = steps[c];
    if (s?.kind === 'context') {
      c++;
      continue;
    }
    if (s?.kind === 'done' && active) {
      const name = state.topic?.situations[s.branch]?.name ?? '';
      done = [
        ...done,
        {
          k: active.k,
          mistakes: active.mistakes,
          question: active.question,
          choice: active.choice,
        },
      ];
      announce = now(CONV_TEXT.branchDone(name, active.mistakes));
      active = null;
      c++;
      continue;
    }
    break;
  }
  const out: Partial<VisitStore> = { cursor: c, active, done };
  if (announce) out.announce = announce;
  return out;
}

/** The steps of one branch after the HV chose it (AC-25.2, AC-25.3, AC-26.2). */
function branchSteps(
  k: number,
  asker: ConvRole | null,
  topic: ConvTopic,
  visit: ConvVisit,
  scripts: readonly ConvScript[],
  finished: readonly number[],
): Step[] {
  const situation = topic.situations[k];
  const flow = visit.branches[k];
  const script = scripts[k];
  if (!situation || !flow || !script) return [{ kind: 'end' }];
  const role = situation.other;
  const out: Step[] = [];
  if (asker && !sameRole(asker, role))
    for (const z of flow.transition)
      out.push({ kind: 'say', z, role: asker, branch: k, part: 'transition' });
  out.push({ kind: 'context', text: script.context, branch: k });
  for (const line of script.lines) {
    if (line.speaker === 'other') {
      out.push({ kind: 'say', z: line, role, branch: k, part: 'branch' });
      continue;
    }
    out.push({
      kind: 'turn',
      line,
      branch: k,
      you: situation.you,
      options: shuffle([
        { hanzi: line.hanzi, pinyin: line.pinyin, meaning: line.meaning, right: true, hint: null },
        ...line.wrong.map((w) => ({
          hanzi: w.hanzi,
          pinyin: w.pinyin,
          meaning: w.meaning,
          right: false,
          hint: w.hint,
        })),
      ]),
    });
  }
  out.push({ kind: 'done', branch: k });
  out.push({ kind: 'say', z: flow.more, role, branch: null, part: 'more' });
  const rest = [0, 1, 2].filter((b) => b !== k && !finished.includes(b));
  out.push({
    kind: 'choose',
    at: 'more',
    you: situation.you,
    options: [
      ...shuffle(
        rest.map((b) => ({
          ...(visit.branches[b]?.again ?? flow.again),
          branch: b,
          label: topic.situations[b]?.name ?? '',
        })),
      ),
      { ...visit.leave, branch: null, label: CONV_TEXT.goodbye },
    ],
  });
  return out;
}

/**
 * 022 S30 since V26-58 — one visit of a topic's conversation (§7 "Lần ghé"): the common context, the opening, the choice
 * turn, the chosen branch with its transition lines, "Đã xong tình huống …", the follow-up question and turn, then
 * another branch or the goodbye and the closing lines. Only in memory while S30 is open (AC-25.5); each finished branch
 * is recorded by the page when it lands in `done` (AC-10.1).
 */
export const useVisitStore = create<VisitStore>()((set, get) => ({
  ...empty,
  runKey: 0,

  start: (topic, visit, scripts) => {
    const steps: Step[] = [
      { kind: 'context', text: visit.context, branch: null },
      ...visit.opening.map((z): Step => ({
        kind: 'say',
        z,
        role: visit.opener,
        branch: null,
        part: 'opening',
      })),
      {
        kind: 'choose',
        at: 'choice',
        you: visit.you,
        options: shuffle(
          visit.branches.map((b, k) => ({
            ...b.choice,
            branch: k,
            label: topic.situations[k]?.name ?? '',
          })),
        ),
      },
    ];
    set({
      ...empty,
      topic,
      visit,
      scripts,
      runKey: get().runKey + 1,
      steps,
      said: steps.map(() => null),
      wrong: steps.map(() => []),
      ...flush(steps, 0, { active: null, done: [], topic }),
    });
  },

  reveal: () => {
    const { steps, cursor } = get();
    const step = steps[cursor];
    if (step?.kind !== 'say') return;
    const after = flush(steps, cursor + 1, get());
    const line = `${step.role.name}: ${step.z.hanzi}`;
    set({
      ...after,
      lastLine: cursor,
      // the branch's last line and "Đã xong tình huống …" are read together (AC-13.3)
      announce: now(after.announce ? `${line}. ${after.announce.text}` : line),
    });
  },

  pick: (option) => {
    const { steps, cursor, rightAt, wrong, active, topic, visit, scripts, done, said } = get();
    const step = steps[cursor];
    if (!step || rightAt !== null) return;
    if (step.kind === 'turn') {
      // after the right reply, or on a reply already marked wrong, nothing happens (AC-6.2, AC-6.5)
      const chosen = step.options[option];
      if (!chosen || wrong[cursor]?.includes(option)) return;
      if (chosen.right) {
        set({ rightAt: cursor, hint: null, announce: now(CONV_TEXT.right) });
        return;
      }
      set({
        wrong: wrong.map((w, i) => (i === cursor ? [...w, option] : w)),
        active: active ? { ...active, mistakes: active.mistakes + 1 } : active,
        hint: chosen.hint,
        announce: now(`${CONV_TEXT.wrong}. ${chosen.hint ?? ''}`),
      });
      return;
    }
    if (step.kind !== 'choose' || !topic || !visit) return;
    // the choice turn and the follow-up turn: any reply is accepted, at once, once (AC-26.3, AC-26.4)
    const chosen = step.options[option];
    if (!chosen) return;
    const asker = speakerAt(steps, cursor, visit);
    let question: DoneBranch['question'] = null;
    for (let i = cursor - 1; i >= 0; i--) {
      const s = steps[i];
      if (s?.kind === 'say') {
        question = { z: s.z, role: s.role };
        break;
      }
    }
    const choice: Zh = { hanzi: chosen.hanzi, pinyin: chosen.pinyin, meaning: chosen.meaning };
    let added: Step[];
    let next: Partial<VisitStore>;
    if (chosen.branch === null) {
      const last = done.at(-1);
      const closing = (last ? visit.branches[last.k]?.closing : undefined) ?? [];
      const role = asker ?? visit.opener;
      added = [
        ...closing.map((z): Step => ({ kind: 'say', z, role, branch: null, part: 'closing' })),
        { kind: 'end' },
      ];
      next = { left: true };
    } else {
      added = branchSteps(
        chosen.branch,
        asker,
        topic,
        visit,
        scripts,
        done.map((d) => d.k),
      );
      next = { active: { k: chosen.branch, mistakes: 0, question, choice } };
    }
    const steps2 = [...steps.slice(0, cursor + 1), ...added];
    const said2 = [...said.slice(0, cursor), choice, ...added.map(() => null)];
    set({
      ...next,
      steps: steps2,
      said: said2,
      wrong: [...wrong.slice(0, cursor + 1), ...added.map(() => [])],
      hint: null,
      lastLine: cursor,
      ...flush(steps2, cursor + 1, { ...get(), ...next }),
    });
  },

  confirmRight: () => {
    const { rightAt, cursor, steps, said } = get();
    const step = steps[cursor];
    if (rightAt === null || rightAt !== cursor || step?.kind !== 'turn') return;
    set({
      rightAt: null,
      said: said.map((z, i) => (i === cursor ? step.line : z)),
      lastLine: cursor,
      ...flush(steps, cursor + 1, get()),
    });
  },

  showReview: () => set({ phase: 'review', speaking: null }),
  setSpeaking: (step) => set({ speaking: step }),
  speechEnded: (step) => set({ speaking: null, lastEnded: step }),
  speechFailed: (key) =>
    set({
      speaking: null,
      speakErrors: get().speakErrors.includes(key)
        ? get().speakErrors
        : [...get().speakErrors, key],
    }),
  open: (step) =>
    set({ opened: get().opened.includes(step) ? get().opened : [...get().opened, step] }),
  say: (text) => set({ announce: now(text) }),
}));

/** "Lượt {i}/{n}" inside a branch (AC-4.1): n turns of the branch; i = the first not answered right yet, or n. */
export function branchTurn(
  steps: readonly Step[],
  cursor: number,
  k: number,
): { i: number; n: number } {
  const turns = steps.filter((s) => s.kind === 'turn' && s.branch === k);
  const answered = steps.slice(0, cursor).filter((s) => s.kind === 'turn' && s.branch === k).length;
  // the branch's turns are all appended at once when it is chosen
  const n = turns.length;
  return { i: Math.min(answered + 1, n), n };
}

/** Where the HV is (QA `[data-visit]` `part`, NFR-10 `visitLeave`). */
export function visitPart(
  s: Pick<VisitStore, 'phase' | 'active' | 'steps' | 'cursor' | 'left' | 'done'>,
): 'opening' | 'choice' | 'branch' | 'more' | 'closing' | 'end' | 'review' {
  if (s.phase === 'review') return 'review';
  if (s.active) return 'branch';
  const next = s.steps[s.cursor];
  if (next?.kind === 'choose') return next.at;
  if (!next || next.kind === 'end') return 'end';
  if (s.left) return 'closing';
  return s.done.length ? 'more' : 'opening';
}
