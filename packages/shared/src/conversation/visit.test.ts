import { describe, expect, it } from 'vitest';
import {
  SITUATION_LIMITS,
  checkVisit,
  convEventSchema,
  convRole,
  sameRole,
  type ConvScript,
  type ConvTopic,
  type ConvVisit,
} from './index.js';

const zh = (hanzi: string, pinyin: string, meaning = 'nghĩa') => ({ hanzi, pinyin, meaning });
const wrong = (hanzi: string, pinyin: string) => ({
  ...zh(hanzi, pinyin),
  kind: 'meaning' as const,
  hint: 'Gợi ý.',
});

describe('022 V26-58 conversation check (AC-11.9, NFR-4) on a small fixture', () => {
  const clerk = convRole('Nhân viên', '店员', 'diànyuán');
  const boss = convRole('Người bán hàng', '老板', 'lǎobǎn');
  const situation = (k: 1 | 2 | 3, other = clerk) => ({
    id: `fx-${k}`,
    k,
    name: `Việc ${k}`,
    hanzi: '买',
    pinyin: 'mǎi',
    level: 1 as const,
    you: 'Khách',
    other,
    goal: 'Mua.',
  });
  const topic = {
    id: 'sieu-thi-cho',
    n: 3,
    name: 'Fixture',
    hanzi: '店',
    pinyin: 'diàn',
    description: 'Mô tả.',
    situations: [situation(1), situation(2, boss), situation(3)],
  } as unknown as ConvTopic;
  const script: ConvScript = {
    context: 'Bạn ở trong cửa hàng.',
    lines: [
      { speaker: 'other', ...zh('好的。', 'Hǎo de.') },
      {
        speaker: 'you',
        ...zh('我要茶。', 'Wǒ yào chá.'),
        wrong: [wrong('我是茶。', 'Wǒ shì chá.'), wrong('不要。', 'Bú yào.')],
      },
      { speaker: 'other', ...zh('五块。', 'Wǔ kuài.') },
      {
        speaker: 'you',
        ...zh('给你钱。', 'Gěi nǐ qián.'),
        wrong: [wrong('几点？', 'Jǐ diǎn?'), wrong('在哪儿？', 'Zài nǎr?')],
      },
      { speaker: 'other', ...zh('谢谢！', 'Xièxie!') },
    ],
    words: [zh('茶', 'chá'), zh('要', 'yào'), zh('钱', 'qián'), zh('块', 'kuài'), zh('给', 'gěi')],
  };
  const scripts = { 'fx-1': script, 'fx-2': script, 'fx-3': script };
  const flow = (transition: ConvVisit['branches'][number]['transition'] = []) => ({
    choice: zh('我要买茶。', 'Wǒ yào mǎi chá.'),
    again: zh('我还要买茶。', 'Wǒ hái yào mǎi chá.'),
    transition,
    more: zh('还要别的吗？', 'Hái yào biéde ma?'),
    closing: [zh('再见！', 'Zàijiàn!')],
  });
  const good: ConvVisit = {
    opener: clerk,
    you: 'Khách hàng',
    context: 'Bạn vào cửa hàng.',
    opening: [zh('你好！', 'Nǐ hǎo!'), zh('你要买什么？', 'Nǐ yào mǎi shénme?')],
    branches: [flow(), flow([zh('老板在那儿。', 'Lǎobǎn zài nàr.')]), flow()],
    leave: zh('没有了，再见！', 'Méiyǒu le, zàijiàn!'),
    words: [zh('别的', 'biéde')],
  };

  it('a conversation that follows the rules has no problem', () => {
    expect(checkVisit(good, topic, scripts)).toEqual([]);
  });

  it('[022:AC-11.9] opening: 1 – 3 lines of the opener, ending with a question', () => {
    expect(checkVisit({ ...good, opening: [] }, topic, scripts).join()).toMatch(/opening/);
    expect(
      checkVisit({ ...good, opening: [...good.opening, ...good.opening] }, topic, scripts).join(),
    ).toMatch(/opening/);
    expect(
      checkVisit({ ...good, opening: [zh('你好！', 'Nǐ hǎo!')] }, topic, scripts).join(),
    ).toMatch(/question/);
  });

  it('[022:AC-11.9] a transition is needed (≤ 2 lines) when the branch role is not the opener', () => {
    const none = checkVisit({ ...good, branches: [flow(), flow(), flow()] }, topic, scripts).join();
    expect(none).toMatch(/branch 2: transition/);
    const three = [zh('好。', 'Hǎo.'), zh('好。', 'Hǎo.'), zh('好。', 'Hǎo.')];
    expect(
      checkVisit({ ...good, branches: [flow(), flow(three), flow()] }, topic, scripts).join(),
    ).toMatch(/transition/);
  });

  it('[022:AC-11.9] closing 1 – 2 lines, the follow-up is a question, 0 – 3 opening words, context 1 – 2 sentences', () => {
    const noClosing = { ...flow(), closing: [] };
    expect(
      checkVisit(
        { ...good, branches: [noClosing, good.branches[1], flow()] },
        topic,
        scripts,
      ).join(),
    ).toMatch(/closing/);
    const notAsking = { ...flow(), more: zh('好的。', 'Hǎo de.') };
    expect(
      checkVisit(
        { ...good, branches: [notAsking, good.branches[1], flow()] },
        topic,
        scripts,
      ).join(),
    ).toMatch(/follow-up/);
    const words = [zh('茶', 'chá'), zh('要', 'yào'), zh('钱', 'qián'), zh('块', 'kuài')];
    expect(checkVisit({ ...good, words }, topic, scripts).join()).toMatch(/words/);
    expect(checkVisit({ ...good, context: 'Một. Hai. Ba.' }, topic, scripts).join()).toMatch(
      /context/,
    );
  });

  it('[022:NFR-4] every line has Hanzi, pinyin matching it, and a meaning', () => {
    const bad = { ...flow(), choice: zh('我要买茶。', 'Wǒ yào chá.') };
    expect(
      checkVisit({ ...good, branches: [bad, good.branches[1], flow()] }, topic, scripts).join(),
    ).toMatch(/syllables/);
    expect(checkVisit({ ...good, leave: zh('再见！', '') }, topic, scripts).join()).toMatch(
      /pinyin/,
    );
  });

  it('[022:AC-11.2] a branch script starts with the other role and never ends on a farewell', () => {
    const startsWithYou: ConvScript = { ...script, lines: script.lines.slice(1) };
    expect(checkVisit(good, topic, { ...scripts, 'fx-2': startsWithYou }).join()).toMatch(
      /fx-2: starts/,
    );
    const bye: ConvScript = {
      ...script,
      lines: [...script.lines.slice(0, -1), { speaker: 'other', ...zh('再见！', 'Zàijiàn!') }],
    };
    expect(checkVisit(good, topic, { ...scripts, 'fx-3': bye }).join()).toMatch(/fx-3: farewell/);
    expect(checkVisit(good, topic, { 'fx-1': script }).join()).toMatch(/fx-2: no script/);
  });

  it('[022:AC-4.2] the same role is the same person', () => {
    expect(sameRole(clerk, convRole('Nhân viên', '店员', 'diànyuán'))).toBe(true);
    expect(sameRole(clerk, boss)).toBe(false);
  });
});

describe('022 V26-58 branch limits (AC-11.2)', () => {
  it('[022:AC-11.2] a branch script has 5 – 12 lines and 2 – 6 turns', () => {
    expect(SITUATION_LIMITS).toEqual({ lines: [5, 12], turns: [2, 6], words: [5, 10] });
  });
});

describe('022 V26-58 visit events (NFR-10)', () => {
  it('[022:NFR-10] accepts the visit start, branch pick, goodbye and leave events', () => {
    const ok = [
      { type: 'visitStart', situationId: 'khach-san', source: 'again' },
      { type: 'visitStart', situationId: 'khach-san', source: 'legacy' },
      { type: 'branchPick', situationId: 'khach-san-2', at: 'more', done: true },
      { type: 'visitEnd', situationId: 'khach-san', branches: 2 },
      { type: 'visitLeave', situationId: 'khach-san', part: 'branch', turn: 3 },
    ];
    for (const e of ok) expect(convEventSchema.safeParse(e).success).toBe(true);
    expect(
      convEventSchema.safeParse({ type: 'visitEnd', situationId: 'khach-san', branches: 4 })
        .success,
    ).toBe(false);
    expect(
      convEventSchema.safeParse({ type: 'visitLeave', situationId: 'khach-san', part: 'menu' })
        .success,
    ).toBe(false);
  });
});
