import { describe, expect, it } from 'vitest';
import {
  CONV_TOPICS,
  checkScript,
  convSituation,
  convTopic,
  hanziCount,
  pinyinProblems,
  pinyinSyllables,
  type ConvScript,
} from './index.js';
import { SCRIPTS } from './scripts.js';

describe('022 catalogue (AC-11.1, §7 "Chủ đề và tình huống")', () => {
  it('[022:AC-11.1] has exactly 8 topics of 3 situations, in §7 order', () => {
    expect(CONV_TOPICS.map((t) => t.name)).toEqual([
      'Nhà hàng',
      'Khách sạn',
      'Siêu thị & chợ',
      'Trà sữa & cà phê',
      'Đi lại & hỏi đường',
      'Bệnh viện & nhà thuốc',
      'Ngân hàng & bưu điện',
      'Ga tàu & sân bay',
    ]);
    for (const t of CONV_TOPICS) {
      expect(t.situations.map((s) => s.k)).toEqual([1, 2, 3]);
      for (const s of t.situations) expect(s.id).toBe(`${t.id}-${s.k}`);
    }
  });

  it('[022:AC-11.1] levels: 3 × HSK 1, 13 × HSK 2, 8 × HSK 3; every topic has one at HSK 1 or 2', () => {
    const all = CONV_TOPICS.flatMap((t) => t.situations);
    expect(all.filter((s) => s.level === 1)).toHaveLength(3);
    expect(all.filter((s) => s.level === 2)).toHaveLength(13);
    expect(all.filter((s) => s.level === 3)).toHaveLength(8);
    for (const t of CONV_TOPICS)
      expect(
        t.situations.some((s) => s.level <= 2),
        t.id,
      ).toBe(true);
  });

  it('[022:AC-3.2] the restaurant topic reads as in §7', () => {
    const t = convTopic('nha-hang');
    expect(t).toMatchObject({ hanzi: '餐厅', pinyin: 'cāntīng' });
    expect(t?.situations[0]).toMatchObject({
      name: 'Gọi món',
      hanzi: '点菜',
      pinyin: 'diǎn cài',
      level: 2,
      you: 'Khách',
      other: { name: 'Phục vụ', hanzi: '服务员', pinyin: 'fúwùyuán' },
      goal: 'Báo số người, gọi món ăn và đồ uống, xác nhận lại món.',
    });
  });

  it('[022:AC-1.5] looks topics and situations up by id, unknown → undefined', () => {
    expect(convSituation('ga-tau-san-bay-3')?.name).toBe('Tàu bị trễ');
    expect(convTopic('vu-tru')).toBeUndefined();
    expect(convSituation('nha-hang-4')).toBeUndefined();
  });
});

describe('022 pinyin helpers (AC-11.5, NFR-4)', () => {
  it('counts syllables by vowel groups, apostrophes split, erhua r does not add', () => {
    expect(pinyinSyllables('Huānyíng guānglín! Qǐngwèn jǐ wèi?')).toBe(8);
    expect(pinyinSyllables('niúròumiàn')).toBe(3);
    expect(pinyinSyllables("nǚ'ér")).toBe(2);
    expect(pinyinSyllables('diǎnr')).toBe(1);
    expect(pinyinSyllables('Bú kèqi, cài mǎshàng jiù lái.')).toBe(8);
  });

  it('counts Hanzi ideographs only', () => {
    expect(hanziCount('欢迎光临！请问几位？')).toBe(8);
    expect(hanziCount('点儿')).toBe(2);
  });

  it('accepts Latin letters, tone marks, apostrophes and Latin punctuation only', () => {
    expect(pinyinProblems('Wǒ yào yì wǎn niúròumiàn.')).toEqual([]);
    expect(pinyinProblems('Wǒ yào yi3 wǎn。')).not.toEqual([]);
  });
});

describe('022 content check (NFR-4) on a small fixture', () => {
  const zh = (hanzi: string, pinyin: string, meaning = 'nghĩa') => ({ hanzi, pinyin, meaning });
  const wrong = (hanzi: string, pinyin: string, hint = 'Gợi ý.') => ({
    ...zh(hanzi, pinyin),
    kind: 'meaning' as const,
    hint,
  });
  const good: ConvScript = {
    context: 'Bạn vào quán.',
    lines: [
      { speaker: 'other', ...zh('你好！', 'Nǐ hǎo!') },
      {
        speaker: 'you',
        ...zh('你好！', 'Nǐ hǎo!'),
        wrong: [wrong('再见！', 'Zàijiàn!'), wrong('谢谢！', 'Xièxie!')],
      },
      { speaker: 'other', ...zh('你要什么？', 'Nǐ yào shénme?') },
      {
        speaker: 'you',
        ...zh('我要茶。', 'Wǒ yào chá.'),
        wrong: [wrong('我是茶。', 'Wǒ shì chá.'), wrong('不要。', 'Bú yào.')],
      },
      {
        speaker: 'you',
        prompt: 'Hỏi giá.',
        ...zh('多少钱？', 'Duōshao qián?'),
        wrong: [wrong('几点？', 'Jǐ diǎn?'), wrong('在哪儿？', 'Zài nǎr?')],
      },
      { speaker: 'other', ...zh('五块。', 'Wǔ kuài.') },
    ],
    words: [
      zh('茶', 'chá'),
      zh('要', 'yào'),
      zh('钱', 'qián'),
      zh('块', 'kuài'),
      zh('多少', 'duōshao'),
    ],
  };

  it('a script that follows the rules has no problem', () => {
    expect(checkScript(good)).toEqual([]);
  });

  it('[022:AC-11.2] finds too few lines or turns', () => {
    expect(checkScript({ ...good, lines: good.lines.slice(0, 3) }).length).toBeGreaterThan(0);
  });

  it('[022:AC-11.3] finds a turn without a prompt, duplicate options, a hint quoting the answer', () => {
    const lines = good.lines.map((l, i) => (i === 4 ? { ...l, prompt: undefined } : l));
    expect(checkScript({ ...good, lines }).join()).toMatch(/prompt/);
    const dup = good.lines.map((l, i) =>
      i === 1
        ? { ...l, wrong: [wrong('你好！', 'Nǐ hǎo!'), wrong('谢谢！', 'Xièxie!')] as const }
        : l,
    );
    expect(checkScript({ ...good, lines: dup as ConvScript['lines'] }).join()).toMatch(/distinct/);
    const quoting = good.lines.map((l, i) =>
      i === 3
        ? {
            ...l,
            wrong: [
              wrong('我是茶。', 'Wǒ shì chá.', 'Nói 我要茶。'),
              wrong('不要。', 'Bú yào.'),
            ] as const,
          }
        : l,
    );
    expect(checkScript({ ...good, lines: quoting as ConvScript['lines'] }).join()).toMatch(/hint/);
  });

  it('[022:NFR-4] finds a pinyin whose syllables do not match the Hanzi', () => {
    const lines = good.lines.map((l, i) => (i === 0 ? { ...l, pinyin: 'Nǐ hǎo ma!' } : l));
    expect(checkScript({ ...good, lines }).join()).toMatch(/syllables/);
  });

  it('[022:AC-9.3] finds a word list outside 5 – 10', () => {
    expect(checkScript({ ...good, words: good.words.slice(0, 4) }).join()).toMatch(/words/);
  });
});

describe('022 built-in content (AC-11.1 – AC-11.6, NFR-4)', () => {
  const ids = CONV_TOPICS.flatMap((t) => t.situations.map((s) => s.id));

  it('[022:AC-11.1] every situation of the catalogue has its script', () => {
    expect(Object.keys(SCRIPTS).sort()).toEqual([...ids].sort());
  });

  it.each(ids)('[022:NFR-4] %s follows every automated content rule', (id) => {
    const script = SCRIPTS[id];
    expect(script).toBeDefined();
    if (script) expect(checkScript(script)).toEqual([]);
  });

  it('[022:AC-11.6] "Nhà hàng · Gọi món" is the reference script of §7, word for word', () => {
    const s = SCRIPTS['nha-hang-1'];
    expect(s?.context).toBe('Bạn và một người bạn vào một nhà hàng mì vào buổi trưa. Phục vụ ra đón ở cửa.');
    expect(s?.lines.map((l) => [l.speaker, l.hanzi, l.pinyin])).toEqual([
      ['other', '欢迎光临！请问几位？', 'Huānyíng guānglín! Qǐngwèn jǐ wèi?'],
      ['you', '两位。', 'Liǎng wèi.'],
      ['other', '这边请。这是菜单，您想吃点儿什么？', 'Zhèbiān qǐng. Zhè shì càidān, nín xiǎng chī diǎnr shénme?'],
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
    const wrong = s?.lines.flatMap((l) => (l.speaker === 'you' ? l.wrong.map((w) => [w.hanzi, w.kind]) : []));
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
    const first = s?.lines[1];
    expect(first?.speaker === 'you' && first.wrong[1].hint).toBe(
      'Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二.',
    );
    expect(s?.words.map((w) => w.hanzi)).toEqual([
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
  });
});
