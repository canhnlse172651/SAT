import { describe, expect, it } from 'vitest';
import type { WalletState } from './game.js';
import { coinTransactionSchema } from './game.js';
import {
  LUCKY_RULES,
  addDays,
  applyLuckyBuy,
  applyLuckySettle,
  drawInstant,
  firstDrawDay,
  lastDueDay,
  luckyBuyRequestSchema,
  luckyDayLabel,
  luckyHanzi,
  luckyPinyin,
  openDrawDay,
  pickWinners,
} from './lucky.js';

const wallet = (over: Partial<WalletState> = {}): WalletState => ({
  balance: 1000,
  days: [],
  best: null,
  lastLevel: null,
  owned: [],
  startTimes: [],
  openRuns: [],
  recent: [],
  pending: [],
  ...over,
});
const at = (iso: string) => new Date(iso).getTime();
const uid = 'u1';

describe('021 numbers in Chinese (AC-3.1, AC-3.2)', () => {
  it('[021:AC-3.1] writes 1 … 100 as in the §7 table', () => {
    const table: Record<number, [string, string]> = {
      1: ['一', 'yī'],
      2: ['二', 'èr'],
      10: ['十', 'shí'],
      11: ['十一', 'shíyī'],
      12: ['十二', "shí'èr"],
      19: ['十九', 'shíjiǔ'],
      20: ['二十', 'èrshí'],
      22: ['二十二', "èrshí'èr"],
      32: ['三十二', "sānshí'èr"],
      38: ['三十八', 'sānshíbā'],
      45: ['四十五', 'sìshíwǔ'],
      60: ['六十', 'liùshí'],
      77: ['七十七', 'qīshíqī'],
      99: ['九十九', 'jiǔshíjiǔ'],
      100: ['一百', 'yìbǎi'],
    };
    for (const [n, [hanzi, pinyin]] of Object.entries(table)) {
      expect(luckyHanzi(Number(n))).toBe(hanzi);
      expect(luckyPinyin(Number(n))).toBe(pinyin);
    }
  });

  it('[021:AC-3.1] gives 100 distinct numerals, never 两, never a digit', () => {
    const all = Array.from({ length: 100 }, (_, i) => luckyHanzi(i + 1));
    expect(new Set(all).size).toBe(100);
    for (const h of all) expect(h).not.toMatch(/[两0-9]/);
  });

  it('[021:AC-3.2] pinyin is lowercase, one word, an apostrophe only before a non-initial èr', () => {
    for (let n = 1; n <= 100; n++) {
      const p = luckyPinyin(n);
      expect(p).toBe(p.toLowerCase());
      expect(p).not.toMatch(/\s/);
      if (p.includes("'")) expect(p).toMatch(/.'èr$/);
      if (n % 10 === 2 && n > 10) expect(p.endsWith("'èr")).toBe(true);
    }
  });

  it('refuses numbers outside 1 … 100', () => {
    expect(() => luckyHanzi(0)).toThrow();
    expect(() => luckyPinyin(101)).toThrow();
  });
});

describe('021 draw days (AC-6.1, AC-10.1, AC-10.4)', () => {
  it('[021:AC-6.1] the open draw is today before 20:00:00 VN and tomorrow from 20:00:00', () => {
    expect(openDrawDay(at('2026-11-09T12:59:59.999Z'))).toBe('2026-11-09');
    expect(openDrawDay(at('2026-11-09T13:00:00.000Z'))).toBe('2026-11-10');
    // 00:30 VN on the 10th is still before that day's draw
    expect(openDrawDay(at('2026-11-09T17:30:00.000Z'))).toBe('2026-11-10');
  });

  it('[021:AC-10.4] the draw instant is 20:00:00 VN = 13:00 UTC of its day', () => {
    expect(drawInstant('2026-11-09').toISOString()).toBe('2026-11-09T13:00:00.000Z');
  });

  it('[021:AC-12.1] the latest due draw is the most recent 20:00 that has passed', () => {
    expect(lastDueDay(at('2026-11-09T12:59:59.999Z'))).toBe('2026-11-08');
    expect(lastDueDay(at('2026-11-09T13:00:00.000Z'))).toBe('2026-11-09');
  });

  it('[021:AC-10.1] the first draw is the first 20:00 strictly after the shop exists', () => {
    expect(firstDrawDay(at('2026-11-09T14:00:00.000Z'))).toBe('2026-11-10');
    expect(firstDrawDay(at('2026-11-09T02:00:00.000Z'))).toBe('2026-11-09');
  });

  it('adds days across months and labels a day dd/MM/yyyy', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(luckyDayLabel('2026-11-09')).toBe('09/11/2026');
  });
});

describe('021 winners (AC-10.2)', () => {
  it('[021:AC-10.2] picks 10 distinct numbers of 1 … 100, sorted, from the given random source', () => {
    let seed = 7;
    const rand = (max: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed % max;
    };
    for (let k = 0; k < 200; k++) {
      const w = pickWinners(rand);
      expect(w).toHaveLength(LUCKY_RULES.winners);
      expect(new Set(w).size).toBe(10);
      expect(w.every((n) => Number.isInteger(n) && n >= 1 && n <= 100)).toBe(true);
      expect([...w].sort((a, b) => a - b)).toEqual(w);
    }
  });

  it('[021:AC-10.2] can draw every number (the last index too)', () => {
    // always the last index left: 100 first, then the swapped-in low numbers
    expect(pickWinners((max) => max - 1)).toContain(100);
    expect(pickWinners(() => 0)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});

describe('021 buying (AC-7.3, AC-8.1 – AC-8.3, AC-8.5)', () => {
  const buy = (state: WalletState, numbers: number[], requestId = 'r1', day = '2026-11-09') =>
    applyLuckyBuy(state, { day, numbers, requestId, userId: uid, at: at('2026-11-09T08:00:00Z') });

  it('[021:AC-7.3] debits n × 100 once, keeps the tickets of the day and one ledger row', () => {
    const out = buy(wallet(), [38, 8, 18]);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.replayed).toBe(false);
    expect(out.state.balance).toBe(700);
    expect(out.state.lucky).toEqual([
      { day: '2026-11-09', numbers: [8, 18, 38], requests: ['r1'] },
    ]);
    expect(out.tickets).toEqual([8, 18, 38]);
    expect(out.state.pending).toEqual([
      expect.objectContaining({
        id: 'luckybuy:u1:r1',
        kind: 'luckyBuy',
        amount: -300,
        balanceAfter: 700,
      }),
    ]);
  });

  it('[021:AC-8.5] a request id seen before is a replay: no second debit', () => {
    const first = buy(wallet(), [1, 2]);
    if (!first.ok) throw new Error('first buy failed');
    const again = buy(first.state, [1, 2]);
    expect(again).toMatchObject({ ok: true, replayed: true, tickets: [1, 2] });
    if (again.ok) expect(again.state).toBe(first.state);
  });

  it('[021:AC-8.1] refuses when the balance is below n × 100', () => {
    expect(buy(wallet({ balance: 299 }), [1, 2, 3])).toEqual({
      ok: false,
      reason: 'INSUFFICIENT_COINS',
      balance: 299,
    });
    expect(buy(wallet({ balance: 300 }), [1, 2, 3]).ok).toBe(true);
  });

  it('[021:AC-8.2] refuses the whole request when a number is already held for that draw', () => {
    const first = buy(wallet(), [38]);
    if (!first.ok) throw new Error('first buy failed');
    expect(buy(first.state, [38, 40], 'r2')).toEqual({
      ok: false,
      reason: 'ALREADY_BOUGHT',
      balance: 900,
      numbers: [38],
      tickets: [38],
    });
  });

  it('[021:AC-8.3] refuses more than 10 tickets per draw and says how many are left', () => {
    const first = buy(wallet({ balance: 5000 }), [1, 2, 3, 4, 5, 6, 7]);
    if (!first.ok) throw new Error('first buy failed');
    expect(buy(first.state, [8, 9, 10, 11], 'r2')).toEqual({
      ok: false,
      reason: 'LIMIT',
      balance: 4300,
      remaining: 3,
      tickets: [1, 2, 3, 4, 5, 6, 7],
    });
    expect(buy(first.state, [8, 9, 10], 'r3').ok).toBe(true);
  });

  it('counts the 10 tickets per draw day: the next day has its own limit', () => {
    const today = buy(wallet({ balance: 5000 }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    if (!today.ok) throw new Error('first buy failed');
    const tomorrow = buy(today.state, [1, 2], 'r2', '2026-11-10');
    expect(tomorrow.ok).toBe(true);
    if (tomorrow.ok) expect(tomorrow.state.lucky).toHaveLength(2);
  });
});

describe('021 settling a draw (AC-11.1 – AC-11.3, AC-10.5)', () => {
  const settle = (state: WalletState, winners: number[], expected?: number[]) =>
    applyLuckySettle(state, {
      day: '2026-11-09',
      winners,
      userId: uid,
      at: at('2026-11-09T13:00:10Z'),
      ...(expected ? { expected } : {}),
    });
  const holding = wallet({
    balance: 700,
    lucky: [{ day: '2026-11-09', numbers: [8, 18, 38], requests: ['r1'] }],
  });
  const winners = [3, 14, 27, 38, 41, 55, 60, 72, 86, 99];

  it('[021:AC-11.2] credits 1.000 xu per winning ticket once with one luckyWin row and drops the row', () => {
    const out = settle(holding, winners);
    expect(out).toMatchObject({ settled: true, numbers: [8, 18, 38], wins: [38], payout: 1000 });
    expect(out.state.balance).toBe(1700);
    expect(out.state.lucky).toEqual([]);
    expect(out.state.pending).toEqual([
      expect.objectContaining({
        id: 'luckywin:u1:2026-11-09',
        kind: 'luckyWin',
        amount: 1000,
        balanceAfter: 1700,
      }),
    ]);
    expect(settle(out.state, winners).settled).toBe(false);
  });

  it('[021:AC-11.3] a draw without a winning ticket changes no xu and adds no row', () => {
    const out = settle(holding, [1, 2, 3, 4, 5, 6, 7, 9, 10, 11]);
    expect(out).toMatchObject({ settled: true, wins: [], payout: 0 });
    expect(out.state.balance).toBe(700);
    expect(out.state.pending).toEqual([]);
  });

  it('[021:AC-10.4] settles only the expected tickets: a row that changed meanwhile is left for a re-read', () => {
    const out = settle(holding, winners, [8, 18]);
    expect(out).toMatchObject({ settled: false, numbers: [8, 18, 38] });
    expect(out.state).toBe(holding);
  });
});

describe('021 request and ledger schemas (NFR-6, AC-13.1)', () => {
  const ok = {
    day: '2026-11-09',
    numbers: [1, 100],
    requestId: '3f1c1a4e-8a7b-4c39-9b2e-1d2f3a4b5c6d',
  };

  it('[021:NFR-6] accepts 1 – 10 distinct integers 1 … 100 for a real day', () => {
    expect(luckyBuyRequestSchema.safeParse(ok).success).toBe(true);
  });

  it.each([
    ['0', { numbers: [0] }],
    ['101', { numbers: [101] }],
    ['3.5', { numbers: [3.5] }],
    ['a string', { numbers: ['3'] }],
    ['duplicates', { numbers: [5, 5] }],
    ['none', { numbers: [] }],
    ['11 numbers', { numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }],
    ['a bad day', { day: '2026-02-30' }],
    ['a price', { price: 1 }],
    ['a bad request id', { requestId: 'x' }],
  ])('[021:NFR-6] refuses %s', (_name, change) => {
    expect(luckyBuyRequestSchema.safeParse({ ...ok, ...change }).success).toBe(false);
  });

  it('[021:AC-13.1] the coin history knows the luckyBuy / luckyWin kinds', () => {
    for (const kind of ['luckyBuy', 'luckyWin'])
      expect(
        coinTransactionSchema.safeParse({
          at: '2026-11-09T08:00:00.000Z',
          kind,
          amount: 100,
          balanceAfter: 100,
          itemId: null,
        }).success,
      ).toBe(true);
  });
});
