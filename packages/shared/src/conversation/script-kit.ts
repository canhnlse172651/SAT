/** Small builders that keep the 24 scripts readable (022 REQ-11). */
import type { ConvLine, WrongKind, WrongOption, Zh } from './rules.js';

export const zh = (hanzi: string, pinyin: string, meaning: string): Zh => ({
  hanzi,
  pinyin,
  meaning,
});

/** A line of the other role. */
export const other = (hanzi: string, pinyin: string, meaning: string): ConvLine => ({
  speaker: 'other',
  hanzi,
  pinyin,
  meaning,
});

/** A wrong reply with its kind and its own hint (AC-11.3). */
export const wrong = (
  kind: WrongKind,
  hanzi: string,
  pinyin: string,
  meaning: string,
  hint: string,
): WrongOption => ({ kind, hanzi, pinyin, meaning, hint });

/** An HV turn: the right reply, two wrong ones, and the prompt when the turn does not follow the other role. */
export const you = (answer: Zh, w1: WrongOption, w2: WrongOption, prompt?: string): ConvLine => ({
  speaker: 'you',
  ...answer,
  wrong: [w1, w2],
  prompt,
});
