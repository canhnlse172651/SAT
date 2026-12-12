import { expect, test } from '@playwright/test';
import { RESTAURANT_STORY_SCRIPT } from '../../../../packages/shared/src/conversation/scripts';
import { RESTAURANT_STORY, STORY_STAGES, checkStory } from '../../../../packages/shared/src/conversation/story';

type Zh = { hanzi: string; pinyin: string; meaning: string };

/** §7 "Câu chuyện Nhà hàng": name, Chinese name, level, meet point, character — in order. */
const TABLE = [
  ['Vào quán và gọi món', '进门点菜', 2, 'door', 'waiter'],
  ['Gọi thêm và đổi món', '加菜和换菜', 3, 'table', 'waiter'],
  ['Trò chuyện với đầu bếp', '和厨师聊天', 2, 'kitchen', 'chef'],
  ['Thanh toán', '买单', 2, 'cashier', 'cashier'],
  ['Ra về', '离开餐厅', 2, 'door', 'waiter'],
];
const HAN = /\p{Script=Han}/u;
/** Simplified Hanzi present, tone-marked pinyin (Latin letters + tone marks only, no tone digits), a Vietnamese meaning. */
function threeForms(z: Zh, where: string, out: string[]) {
  if (!HAN.test(z.hanzi)) out.push(`${where}: no Hanzi`);
  if (!z.pinyin.trim() || /\d/.test(z.pinyin) || HAN.test(z.pinyin)) out.push(`${where}: pinyin "${z.pinyin}"`);
  if (!z.meaning.trim()) out.push(`${where}: no meaning`);
}
const sentences = (s: string) => s.split(/[.!?…]+/).filter((x) => x.trim()).length;

// Kho mã, no browser: the shipped restaurant story (packages/shared/src/conversation/story-restaurant.ts) against AC-11.8.
test('[022:AC-11.8] TC-085 restaurant story: 5 stages of §7, each 4 – 12 lines, 2 – 6 turns, 0 – 10 new words; interludes 0 – 2 lines, no turn; 15 – 25 turns, 20 – 40 new words; every line has Hanzi / pinyin / meaning', () => {
  const story = RESTAURANT_STORY_SCRIPT;
  // exactly 5 stages, as the table of §7
  expect(story.stages).toHaveLength(5);
  expect(STORY_STAGES.map((s) => [s.name, s.hanzi, s.level, s.meet, s.speaker])).toEqual(TABLE);
  const forms: string[] = [];
  const perStage = story.stages.map((s, i) => {
    const turns = s.lines.filter((l) => l.speaker === 'you');
    s.lines.forEach((l, j) => {
      threeForms(l, `stage ${i + 1} line ${j + 1}`, forms);
      if (l.speaker === 'you') l.wrong.forEach((w, k) => threeForms(w, `stage ${i + 1} line ${j + 1} option ${k + 2}`, forms));
    });
    return { context: sentences(s.context), lines: s.lines.length, turns: turns.length, words: s.words.length };
  });
  // interludes: one between each two stages, 0 – 2 lines of the other characters, no turn of the HV
  const interludes = story.interludes.map((it, i) => {
    const lines = it.steps.flatMap((st) => ('line' in st ? [st.line] : []));
    lines.forEach((l, j) => threeForms(l, `interlude ${i + 1} line ${j + 1}`, forms));
    const turns = it.steps.filter((st) => !('line' in st) && !('move' in st)).length + lines.filter((l) => (l as unknown as { speaker?: string }).speaker === 'you').length;
    return { after: it.after, lines: lines.length, turns };
  });
  const turns = perStage.reduce((n, s) => n + s.turns, 0);
  const words = perStage.reduce((n, s) => n + s.words, 0);
  const machine = checkStory(story, RESTAURANT_STORY);
  console.log(JSON.stringify({ perStage, interludes, turns, words, forms, machine }));
  perStage.forEach((s, i) => {
    expect.soft(s.context, `stage ${i + 1}: context of 1 – 2 sentences`).toBeGreaterThanOrEqual(1);
    expect.soft(s.context, `stage ${i + 1}: context of 1 – 2 sentences`).toBeLessThanOrEqual(2);
    expect.soft(s.lines, `stage ${i + 1}: 4 – 12 lines`).toBeGreaterThanOrEqual(4);
    expect.soft(s.lines, `stage ${i + 1}: 4 – 12 lines`).toBeLessThanOrEqual(12);
    expect.soft(s.turns, `stage ${i + 1}: 2 – 6 turns`).toBeGreaterThanOrEqual(2);
    expect.soft(s.turns, `stage ${i + 1}: 2 – 6 turns`).toBeLessThanOrEqual(6);
    expect.soft(s.words, `stage ${i + 1}: 0 – 10 new words`).toBeLessThanOrEqual(10);
  });
  expect.soft(interludes.map((x) => x.after), 'one interlude after each of stages 1 – 4').toEqual([1, 2, 3, 4]);
  for (const x of interludes) {
    expect.soft(x.lines, `interlude after stage ${x.after}: 0 – 2 lines`).toBeLessThanOrEqual(2);
    expect.soft(x.turns, `interlude after stage ${x.after}: no turn`).toBe(0);
  }
  expect.soft(turns, 'whole story: 15 – 25 turns').toBeGreaterThanOrEqual(15);
  expect.soft(turns, 'whole story: 15 – 25 turns').toBeLessThanOrEqual(25);
  expect.soft(words, 'whole story: 20 – 40 new words').toBeGreaterThanOrEqual(20);
  expect.soft(words, 'whole story: 20 – 40 new words').toBeLessThanOrEqual(40);
  expect.soft(forms, 'every line, interlude line and option has Hanzi, tone-marked pinyin, meaning').toEqual([]);
  expect.soft(machine, 'the automated story check (checkStory)').toEqual([]);
});
