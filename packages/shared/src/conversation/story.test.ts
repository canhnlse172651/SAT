import { describe, expect, it } from 'vitest';
import {
  MEET_NAMES,
  STORY_ROLES,
  STORY_STAGES,
  checkStory,
  convStoryProgressSchema,
  convStoryRestartRequestSchema,
  convStoryStageRequestSchema,
  convEventSchema,
  convTopic,
  isConvSubject,
  storyLabel,
  storyStage,
  type StoryScript,
} from './index.js';
import { RESTAURANT_STORY_SCRIPT } from './story-restaurant.js';

/** Element i of a story list (the lists are plain arrays since V26-61). */
const at = <T>(list: readonly T[], i: number): T => list[i] as T;

describe('022 V26-55 restaurant story metadata (AC-11.1, AC-11.8, §7 "Câu chuyện Nhà hàng")', () => {
  it('[022:AC-11.1] topic 1 "Nhà hàng" is a story without situations', () => {
    const t = convTopic('nha-hang');
    expect(t).toMatchObject({ name: 'Nhà hàng', hanzi: '餐厅', pinyin: 'cāntīng', story: true });
    expect(t?.situations).toEqual([]);
    expect(t?.description).toBe(
      'Vào quán, gọi món, đổi món, trò chuyện với đầu bếp, thanh toán và ra về.',
    );
  });

  it('[022:AC-11.8] has the 5 stages of §7 in order, with level, meet point and speaker', () => {
    expect(
      STORY_STAGES.map((s) => [s.n, s.name, s.hanzi, s.pinyin, s.level, s.meet, s.speaker]),
    ).toEqual([
      [1, 'Vào quán và gọi món', '进门点菜', 'jìn mén diǎn cài', 2, 'door', 'waiter'],
      [2, 'Gọi thêm và đổi món', '加菜和换菜', 'jiā cài hé huàn cài', 3, 'table', 'waiter'],
      [3, 'Trò chuyện với đầu bếp', '和厨师聊天', 'hé chúshī liáotiān', 2, 'kitchen', 'chef'],
      [4, 'Thanh toán', '买单', 'mǎidān', 2, 'cashier', 'cashier'],
      [5, 'Ra về', '离开餐厅', 'líkāi cāntīng', 2, 'door', 'waiter'],
    ]);
    expect(STORY_STAGES.map((s) => s.id)).toEqual([
      'nha-hang-c1',
      'nha-hang-c2',
      'nha-hang-c3',
      'nha-hang-c4',
      'nha-hang-c5',
    ]);
    expect(storyStage(3)?.name).toBe('Trò chuyện với đầu bếp');
    expect(storyStage(6)).toBeUndefined();
  });

  it('[022:AC-15.3] names the roles and meet points as in §7', () => {
    expect(STORY_ROLES.waiter).toEqual({ name: 'Phục vụ', hanzi: '服务员', pinyin: 'fúwùyuán' });
    expect(STORY_ROLES.chef).toEqual({ name: 'Đầu bếp', hanzi: '厨师', pinyin: 'chúshī' });
    expect(STORY_ROLES.cashier).toEqual({
      name: 'Thu ngân',
      hanzi: '收银员',
      pinyin: 'shōuyínyuán',
    });
    expect(MEET_NAMES).toEqual({
      door: 'Cửa vào',
      table: 'Bàn của bạn',
      kitchen: 'Quầy bếp',
      cashier: 'Quầy thu ngân',
    });
  });
});

describe('022 V26-55 story progress (AC-14.1, AC-19.2 – AC-19.5)', () => {
  const run = (n: number) => ({
    id: '6f1c9a4e-2b7d-4c1e-9f3a-0d5b8e7c6a21',
    stages: Array.from({ length: n }, (_, i) => ({ n: i + 1, mistakes: 0 })),
  });

  it('[022:AC-14.1] labels the restaurant building with the stages learnt today (owner 2026-11-27)', () => {
    expect(storyLabel(null)).toBe('Hôm nay 0/5');
    expect(storyLabel({ completed: false, today: 0, best: null, run: null })).toBe('Hôm nay 0/5');
    expect(storyLabel({ completed: false, today: 2, best: null, run: run(2) })).toBe('Hôm nay 2/5');
    expect(storyLabel({ completed: true, today: 5, best: 3, run: null })).toBe('Hôm nay 5/5');
    // completed on an earlier day: today's count only
    expect(storyLabel({ completed: true, today: 0, best: 3, run: null })).toBe('Hôm nay 0/5');
  });

  it('parses the progress answer and validates the stage / restart requests', () => {
    expect(
      convStoryProgressSchema.parse({ completed: true, today: 1, best: 2, run: run(1) }).run
        ?.stages,
    ).toHaveLength(1);
    expect(
      convStoryProgressSchema.safeParse({ completed: true, today: 6, best: 2, run: null }).success,
    ).toBe(false);
    const ok = { runId: run(0).id, stage: 3, mistakes: 4 };
    expect(convStoryStageRequestSchema.parse(ok)).toEqual(ok);
    for (const bad of [
      { ...ok, stage: 0 },
      { ...ok, stage: 6 },
      { ...ok, mistakes: -1 },
      { ...ok, mistakes: 13 },
      { ...ok, runId: 'abc' },
      { ...ok, extra: 1 },
    ])
      expect(convStoryStageRequestSchema.safeParse(bad).success).toBe(false);
    expect(convStoryRestartRequestSchema.safeParse({ runId: run(0).id }).success).toBe(true);
    expect(convStoryRestartRequestSchema.safeParse({}).success).toBe(false);
  });
});

describe('022 V26-55 story events (NFR-10)', () => {
  it('[022:NFR-10] accepts the story, its stages and the situations of topics 2 – 8 as event subjects', () => {
    expect(isConvSubject('nha-hang')).toBe(true);
    expect(isConvSubject('nha-hang-c3')).toBe(true);
    expect(isConvSubject('khach-san-1')).toBe(true);
    expect(isConvSubject('nha-hang-1')).toBe(false);
    expect(isConvSubject('nha-hang-c6')).toBe(false);
    const e = {
      type: 'stageDone',
      situationId: 'nha-hang-c2',
      stage: 2,
      mistakes: 1,
      durationMs: 42000,
    };
    expect(convEventSchema.parse(e)).toEqual(e);
    expect(convEventSchema.safeParse({ ...e, text: '你好' }).success).toBe(false);
  });

  it('[022:NFR-10] V26-57: an S29 opening names its source — "Sân bay", "Ga tàu", the list or a link', () => {
    for (const source of ['airport', 'station', 'list', 'link', 'map'] as const) {
      const e = { type: 'topicOpen', situationId: 'ga-tau-san-bay', source };
      expect(convEventSchema.parse(e)).toEqual(e);
    }
    expect(isConvSubject('ga-tau-san-bay')).toBe(true);
    expect(isConvSubject('khach-san')).toBe(true);
    expect(
      convEventSchema.safeParse({ type: 'topicOpen', situationId: 'khach-san', source: 'tap' })
        .success,
    ).toBe(false);
    // V26-96: no 2D map cards and no 2D story any more
    expect(
      convEventSchema.safeParse({ type: 'topicOpen', situationId: 'khach-san', source: 'card' })
        .success,
    ).toBe(false);
    expect(
      convEventSchema.safeParse({ type: 'fallback2d', situationId: 'khach-san' }).success,
    ).toBe(false);
    expect(
      convEventSchema.safeParse({ type: 'start', situationId: 'khach-san-1', source: 'link' })
        .success,
    ).toBe(true);
  });

  it('[022:NFR-10] V26-64: S31 openings name their source; old S29 / S30 links log a redirect; airport topics are subjects', () => {
    for (const situationId of [
      'san-bay',
      'ga-tau-san-bay',
      'san-bay-c4',
      'ga-tau-san-bay-c3',
      'khach-san-c5',
    ])
      expect(isConvSubject(situationId)).toBe(true);
    const open = {
      type: 'storyOpen',
      situationId: 'san-bay',
      mode: 'new',
      source: 'airport',
    };
    expect(convEventSchema.parse(open)).toEqual(open);
    // the old S30 link of 8.2 opens S31 "Ga tàu" (AC-27.6)
    const redirect = { type: 'redirect', situationId: 'ga-tau-san-bay-2' };
    expect(convEventSchema.parse(redirect)).toEqual(redirect);
  });
});

describe('022 V26-55 story content (AC-11.6, AC-11.8, NFR-4)', () => {
  const story = RESTAURANT_STORY_SCRIPT;

  it('[022:AC-11.8] the restaurant story passes every automated content rule', () => {
    expect(checkStory(story)).toEqual([]);
  });

  it('[022:AC-11.8] 5 stages, 15 – 25 turns, 20 – 40 new words, 4 interludes of 0 – 2 lines without a turn', () => {
    expect(story.stages).toHaveLength(5);
    const turns = story.stages.flatMap((s) => s.lines.filter((l) => l.speaker === 'you'));
    expect(turns.length).toBeGreaterThanOrEqual(15);
    expect(turns.length).toBeLessThanOrEqual(25);
    const words = story.stages.flatMap((s) => s.words);
    expect(words.length).toBeGreaterThanOrEqual(20);
    expect(words.length).toBeLessThanOrEqual(40);
    expect(story.interludes.map((i) => i.after)).toEqual([1, 2, 3, 4]);
  });

  it('[022:AC-11.6] stage 1 "Vào quán và gọi món" is the reference script of §7, word for word', () => {
    const s = at(story.stages, 0);
    expect(s.context).toBe(
      'Bạn và một người bạn vào một nhà hàng mì vào buổi trưa. Phục vụ ra đón ở cửa.',
    );
    expect(s.lines.map((l) => [l.speaker, l.hanzi, l.pinyin])).toEqual([
      ['other', '欢迎光临！请问几位？', 'Huānyíng guānglín! Qǐngwèn jǐ wèi?'],
      ['you', '两位。', 'Liǎng wèi.'],
      [
        'other',
        '这边请。这是菜单，您想吃点儿什么？',
        'Zhèbiān qǐng. Zhè shì càidān, nín xiǎng chī diǎnr shénme?',
      ],
      ['you', '我要一碗牛肉面。', 'Wǒ yào yì wǎn niúròumiàn.'],
      ['other', '好的。还要别的吗？', 'Hǎo de. Hái yào biéde ma?'],
      ['you', '再要一盘饺子。', 'Zài yào yì pán jiǎozi.'],
      ['other', '喝点儿什么？我们有茶和果汁。', 'Hē diǎnr shénme? Wǒmen yǒu chá hé guǒzhī.'],
      ['you', '一杯果汁，谢谢。', 'Yì bēi guǒzhī, xièxie.'],
      [
        'other',
        '好的，一碗牛肉面、一盘饺子、一杯果汁。请等一下。',
        'Hǎo de, yì wǎn niúròumiàn, yì pán jiǎozi, yì bēi guǒzhī. Qǐng děng yíxià.',
      ],
      ['you', '对，谢谢！', 'Duì, xièxie!'],
      ['other', '不客气，菜马上就来。', 'Bú kèqi, cài mǎshàng jiù lái.'],
    ]);
    const wrong = s.lines.flatMap((l) =>
      l.speaker === 'you' ? l.wrong.map((w) => [w.hanzi, w.kind]) : [],
    );
    expect(wrong).toEqual([
      ['两个菜。', 'meaning'],
      ['二位。', 'grammar'],
      ['我要一杯牛肉面。', 'grammar'],
      ['我不吃饭。', 'context'],
      ['是，我要。', 'meaning'],
      ['再见！', 'context'],
      ['我要一杯咖啡。', 'context'],
      ['给我果汁！', 'polite'],
      ['不客气。', 'context'],
      ['我没有要果汁。', 'meaning'],
    ]);
    const first = s.lines[1];
    expect(first?.speaker === 'you' && first.wrong[1].hint).toBe(
      'Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二.',
    );
    expect(s.words.map((w) => w.hanzi)).toEqual([
      '欢迎光临',
      '位',
      '菜单',
      '碗',
      '盘',
      '饺子',
      '牛肉面',
      '果汁',
      '别的',
      '马上',
    ]);
    // §7: after line 3 the waiter leads you and your friend to your table, then turn 2
    expect(s.moves).toEqual([{ after: 2, move: 'leadToTable' }]);
  });

  it('[022:AC-11.8] the interludes follow §7 "Đoạn nối": moves, then the proposed lines', () => {
    const lines = story.interludes.map((i) =>
      i.steps.flatMap((st) => ('line' in st ? [[st.line.role, st.line.hanzi]] : [])),
    );
    expect(lines).toEqual([
      [['waiter', '您的菜来了，请慢用。']],
      [['waiter', '这是您的西红柿鸡蛋面，请慢用。']],
      [],
      [['cashier', '服务员在门口等您。']],
    ]);
    const moves = story.interludes.map((i) =>
      i.steps.flatMap((st) => ('move' in st ? [st.move] : [])),
    );
    expect(moves[0]).toContain('serveFirst');
    expect(moves[1]).toContain('serveSwap');
    expect(moves[2]).toEqual([]);
    expect(moves[3]).toEqual(['waiterToTable', 'packBox', 'waiterToDoor']);
  });

  describe('checkStory finds broken stories', () => {
    type Editable = {
      stages: StoryScript['stages'][number][];
      interludes: StoryScript['interludes'][number][];
    };
    const clone = (): Editable => structuredClone(story) as unknown as Editable;
    const check = (s: Editable) => checkStory(s as unknown as StoryScript).join();

    it('a stage outside 2 – 6 turns', () => {
      const s = clone();
      const stage = at(story.stages, 4);
      s.stages[4] = { ...stage, lines: stage.lines.filter((l) => l.speaker === 'other') };
      expect(check(s)).toMatch(/stage 5: turns/);
    });

    it('an interlude with more than 2 lines', () => {
      const s = clone();
      const line = {
        line: { role: 'waiter' as const, hanzi: '好。', pinyin: 'Hǎo.', meaning: 'Được.' },
      };
      s.interludes[2] = { ...at(story.interludes, 2), steps: [line, line, line] };
      expect(check(s)).toMatch(/interlude 3: 3 lines/);
    });

    it('a move cue outside the stage', () => {
      const s = clone();
      s.stages[0] = { ...at(story.stages, 0), moves: [{ after: 40, move: 'leadToTable' }] };
      expect(check(s)).toMatch(/stage 1: move after line 41/);
    });
  });
});
