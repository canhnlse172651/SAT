/**
 * Module 022 — the content model of a situation's script and the automated content check of NFR-4 / REQ-11: counts,
 * options, hints, prompts, the three forms of every line and pinyin sanity (characters, syllables = Hanzi). The HSK
 * vocabulary / grammar level and naturalness are checked by the teacher's review (NFR-4, TC-058).
 */

/** Hanzi + tone-marked pinyin + Vietnamese meaning. */
export interface Zh {
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export type WrongKind = 'meaning' | 'polite' | 'context' | 'grammar';

/** A wrong reply of an HV turn with its own Vietnamese hint (AC-11.3). */
export interface WrongOption extends Zh {
  kind: WrongKind;
  hint: string;
}

/** A line of the script: the other role's, or the HV's turn (its right answer + 2 wrong options). */
export type ConvLine =
  | (Zh & { speaker: 'other' })
  | (Zh & {
      speaker: 'you';
      /** Required when the turn does not follow a line of the other role (AC-11.3). */
      prompt?: string | undefined;
      wrong: readonly [WrongOption, WrongOption];
    });

export interface ConvScript {
  /** 1 – 2 Vietnamese sentences shown first (AC-11.2). */
  context: string;
  lines: readonly ConvLine[];
  /** 5 – 10 new words in display order (AC-9.3). */
  words: readonly Zh[];
}

const HAN = /\p{Script=Han}/gu;
const VOWELS = 'aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ';
const PINYIN_OK = new RegExp(
  `^[a-zA-Z${VOWELS}${VOWELS.toUpperCase()}ÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ' ,.!?:;"…-]*$`,
  'u',
);

/** Hanzi ideographs of a text (punctuation and Latin letters not counted). */
export function hanziCount(text: string): number {
  return text.match(HAN)?.length ?? 0;
}

/** Syllables of a pinyin text: vowel groups, apostrophes split; an erhua "r" adds none. */
export function pinyinSyllables(text: string): number {
  let n = 0;
  for (const part of text.toLowerCase().split(/[^a-z\p{L}]+|'/u)) {
    let inGroup = false;
    for (const ch of part) {
      const vowel = VOWELS.includes(ch);
      if (vowel && !inGroup) n++;
      inGroup = vowel;
    }
  }
  return n;
}

/** Characters a pinyin may not contain (digits, CJK punctuation, tone numbers …). */
export function pinyinProblems(text: string): string[] {
  return PINYIN_OK.test(text)
    ? []
    : [`pinyin has characters outside Latin letters / tone marks: "${text}"`];
}

/** Hanzi / pinyin / meaning of one sentence or word (NFR-4). */
export function zhProblems(where: string, z: Zh): string[] {
  const out: string[] = [];
  if (!z.hanzi.trim() || hanziCount(z.hanzi) === 0) out.push(`${where}: no Hanzi`);
  if (!z.pinyin.trim()) out.push(`${where}: no pinyin`);
  if (!z.meaning.trim()) out.push(`${where}: no meaning`);
  out.push(...pinyinProblems(z.pinyin).map((p) => `${where}: ${p}`));
  const han = hanziCount(z.hanzi);
  const er = (z.hanzi.match(/儿/g) ?? []).length;
  const syl = pinyinSyllables(z.pinyin);
  if (syl !== han && syl !== han - er)
    out.push(`${where}: ${syl} pinyin syllables for ${han} Hanzi ("${z.hanzi}" / "${z.pinyin}")`);
  return out;
}

/** Counts of a situation (AC-11.2, AC-9.3); a stage of the restaurant story has its own (AC-11.8, `STAGE_LIMITS`). */
export interface ScriptLimits {
  lines: readonly [number, number];
  turns: readonly [number, number];
  words: readonly [number, number];
}
/** V26-58: a branch script without the choice line that says what the HV needs (AC-11.2). */
export const SITUATION_LIMITS: ScriptLimits = { lines: [5, 12], turns: [2, 6], words: [5, 10] };

const outside = (n: number, [lo, hi]: readonly [number, number]) => n < lo || n > hi;

/** Every rule of REQ-11 / NFR-4 a machine can check; [] = the script passes. */
export function checkScript(script: ConvScript, limits: ScriptLimits = SITUATION_LIMITS): string[] {
  const out: string[] = [];
  const sentences = script.context.split(/[.!?…]+/).filter((s) => s.trim()).length;
  if (sentences < 1 || sentences > 2) out.push(`context: ${sentences} sentences (1 – 2)`);
  const lines = script.lines;
  if (outside(lines.length, limits.lines))
    out.push(`lines: ${lines.length} (${limits.lines[0]} – ${limits.lines[1]})`);
  const turns = lines.filter((l) => l.speaker === 'you');
  if (outside(turns.length, limits.turns))
    out.push(`turns: ${turns.length} (${limits.turns[0]} – ${limits.turns[1]})`);
  lines.forEach((line, i) => {
    const where = `line ${i + 1}`;
    out.push(...zhProblems(where, line));
    if (line.speaker !== 'you') return;
    const options = [line.hanzi, ...line.wrong.map((w) => w.hanzi)];
    if (new Set(options).size !== 3) out.push(`${where}: options not distinct`);
    line.wrong.forEach((w, j) => {
      out.push(...zhProblems(`${where} wrong ${j + 1}`, w));
      if (!w.hint.trim()) out.push(`${where} wrong ${j + 1}: no hint`);
      if (w.hint.includes(line.hanzi))
        out.push(`${where} wrong ${j + 1}: hint quotes the right answer`);
    });
    const before = lines[i - 1];
    if (before?.speaker !== 'other' && !line.prompt?.trim())
      out.push(`${where}: turn without a prompt`);
  });
  if (outside(script.words.length, limits.words))
    out.push(`words: ${script.words.length} (${limits.words[0]} – ${limits.words[1]})`);
  script.words.forEach((w, i) => out.push(...zhProblems(`word ${i + 1}`, w)));
  return out;
}
