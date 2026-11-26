/**
 * Module 022 V26-58 — the conversation of a topic 2 – 8 (spec §7 "Cuộc hội thoại của chủ đề", "Mở đầu cuộc hội thoại"):
 * the opener greets and asks what the HV needs, the choice turn picks one of the 3 branches (= the topic's 3
 * situations), after a branch its role asks whether there is anything else, the HV picks another branch or says goodbye.
 * The content lives next to the scripts (`VISITS` in `@sat/shared/conversation-scripts`); `checkVisit` is the automated
 * part of AC-11.9 / NFR-4 (HSK level and naturalness: the teacher's review).
 */
import type { ConvRole, ConvTopic } from './catalogue.js';
import { type ConvScript, type Zh, zhProblems } from './rules.js';

/** How one branch is reached and left (AC-11.2, AC-11.9). */
export interface ConvBranchFlow {
  /** "Câu chọn việc": the HV's reply at the choice turn that opens this branch. */
  choice: Zh;
  /** "Câu chọn việc nối tiếp": the same at a follow-up turn (may equal `choice`, usually with 还). */
  again: Zh;
  /** 0 – 2 lines said by whoever asked, when this branch's role is another person (e.g. "go to the post office"). */
  transition: readonly Zh[];
  /** The follow-up question of this branch's role once the branch is done (e.g. 还有别的事吗？). */
  more: Zh;
  /** 1 – 2 closing lines of this branch's role after the HV's goodbye. */
  closing: readonly Zh[];
}

/** The conversation of one topic 2 – 8. Branch k = situation `<topic>-<k>`. */
export interface ConvVisit {
  /** The role that greets the HV and asks what they need. */
  opener: ConvRole;
  /** The HV's role during the opening ("Bạn · {vai}"). */
  you: string;
  /** 1 – 2 Vietnamese sentences shown before the opening. */
  context: string;
  /** 1 – 3 lines of the opener, the last one asking what the HV needs. */
  opening: readonly Zh[];
  branches: readonly [ConvBranchFlow, ConvBranchFlow, ConvBranchFlow];
  /** The HV's goodbye ("Ra về"). */
  leave: Zh;
  /** 0 – 3 new words of the opening and the shared lines ("Mở đầu" in "Tổng kết"). */
  words: readonly Zh[];
}

/** One person: same Vietnamese role name and Hanzi (AC-4.2). */
export function sameRole(a: ConvRole, b: ConvRole): boolean {
  return a.name === b.name && a.hanzi === b.hanzi;
}

const FAREWELL = /再见|慢走|一路平安|欢迎下次光临/;
const QUESTION = /[？?]\s*$/;

const sentences = (text: string) => text.split(/[.!?…]+/).filter((s) => s.trim()).length;
const outside = (n: number, lo: number, hi: number) => n < lo || n > hi;

/** Every rule of AC-11.9 (and the branch-script rules of AC-11.2 that V26-58 adds) a machine can check. */
export function checkVisit(
  visit: ConvVisit,
  topic: ConvTopic,
  scripts: Readonly<Record<string, ConvScript>>,
): string[] {
  const out: string[] = [];
  const zhs = (where: string, list: readonly Zh[]) =>
    list.forEach((z, i) => out.push(...zhProblems(`${where} ${i + 1}`, z)));
  const n = sentences(visit.context);
  if (outside(n, 1, 2)) out.push(`context: ${n} sentences (1 – 2)`);
  if (!visit.you.trim()) out.push('opening: no HV role');
  if (outside(visit.opening.length, 1, 3))
    out.push(`opening: ${visit.opening.length} lines (1 – 3)`);
  const last = visit.opening.at(-1);
  if (last && !QUESTION.test(last.hanzi)) out.push('opening: the last line is not a question');
  zhs('opening', visit.opening);
  out.push(...zhProblems('goodbye', visit.leave));
  if (outside(visit.words.length, 0, 3)) out.push(`words: ${visit.words.length} (0 – 3)`);
  zhs('word', visit.words);
  if (visit.branches.length !== 3 || topic.situations.length !== 3)
    out.push('branches: not exactly 3');
  visit.branches.forEach((b, i) => {
    const where = `branch ${i + 1}`;
    const situation = topic.situations[i];
    out.push(...zhProblems(`${where} choice`, b.choice));
    out.push(...zhProblems(`${where} follow-on choice`, b.again));
    out.push(...zhProblems(`${where} follow-up`, b.more));
    if (!QUESTION.test(b.more.hanzi)) out.push(`${where}: the follow-up is not a question`);
    zhs(`${where} transition`, b.transition);
    zhs(`${where} closing`, b.closing);
    const needs = situation ? !sameRole(situation.other, visit.opener) : false;
    if (b.transition.length > 2 || (needs && b.transition.length === 0))
      out.push(`${where}: transition ${b.transition.length} lines (${needs ? 1 : 0} – 2)`);
    if (outside(b.closing.length, 1, 2))
      out.push(`${where}: closing ${b.closing.length} lines (1 – 2)`);
    if (!situation) return;
    const script = scripts[situation.id];
    if (!script) {
      out.push(`${situation.id}: no script`);
      return;
    }
    if (script.lines[0]?.speaker !== 'other')
      out.push(`${situation.id}: starts with the HV (the choice line says what the HV needs)`);
    const end = script.lines.at(-1);
    if (end && FAREWELL.test(end.hanzi))
      out.push(`${situation.id}: farewell at the end of the branch ("${end.hanzi}")`);
  });
  return out;
}
