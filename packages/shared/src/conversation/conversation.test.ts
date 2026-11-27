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
  it('[022:AC-11.1] has exactly 8 topics in §7 order: topics 2 – 8 with 3 situations, Nhà hàng a story (V26-55)', () => {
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
    expect(CONV_TOPICS.filter((t) => t.story).map((t) => t.id)).toEqual(['nha-hang']);
    for (const t of CONV_TOPICS.filter((x) => !x.story)) {
      expect(t.situations.map((s) => s.k)).toEqual([1, 2, 3]);
      for (const s of t.situations) expect(s.id).toBe(`${t.id}-${s.k}`);
    }
  });

  it('[022:AC-11.1] levels of the 21 situations: 3 × HSK 1, 11 × HSK 2, 7 × HSK 3; every topic has one at HSK 1 or 2', () => {
    const all = CONV_TOPICS.filter((t) => !t.story).flatMap((t) => t.situations);
    expect(all.filter((s) => s.level === 1)).toHaveLength(3);
    expect(all.filter((s) => s.level === 2)).toHaveLength(11);
    expect(all.filter((s) => s.level === 3)).toHaveLength(7);
    for (const t of CONV_TOPICS.filter((x) => !x.story))
      expect(
        t.situations.some((s) => s.level <= 2),
        t.id,
      ).toBe(true);
  });

  it('[022:AC-3.2] the hotel topic reads as in §7', () => {
    const t = convTopic('khach-san');
    expect(t).toMatchObject({ hanzi: '酒店', pinyin: 'jiǔdiàn' });
    expect(t?.situations[0]).toMatchObject({
      name: 'Nhận phòng',
      hanzi: '入住',
      pinyin: 'rùzhù',
      level: 2,
      you: 'Khách',
      other: { name: 'Lễ tân', hanzi: '前台', pinyin: 'qiántái' },
      goal: 'Báo đã đặt phòng, đưa hộ chiếu, hỏi tầng và giờ ăn sáng.',
    });
  });

  it('[022:AC-1.5] looks topics and situations up by id, unknown → undefined', () => {
    expect(convSituation('ga-tau-san-bay-3')?.name).toBe('Tàu bị trễ');
    expect(convTopic('vu-tru')).toBeUndefined();
    expect(convSituation('khach-san-4')).toBeUndefined();
    // the restaurant's situations are its S31 stages (`nha-hang-c<k>`); ids of before V26-55 stay unknown
    expect(convSituation('nha-hang-1')).toBeUndefined();
    expect(convSituation('nha-hang-c2')?.name).toBe('Gọi thêm và đổi món');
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

describe('022 built-in content of topics 2 – 8 (AC-11.1 – AC-11.5, NFR-4; the story: story.test.ts)', () => {
  const ids = CONV_TOPICS.filter((t) => !t.story).flatMap((t) => t.situations.map((s) => s.id));

  it('[022:AC-11.1] every situation of the catalogue has its script', () => {
    expect(Object.keys(SCRIPTS).sort()).toEqual([...ids].sort());
  });

  it.each(ids)('[022:NFR-4] %s follows every automated content rule', (id) => {
    const script = SCRIPTS[id];
    expect(script).toBeDefined();
    if (script) expect(checkScript(script)).toEqual([]);
  });
});
