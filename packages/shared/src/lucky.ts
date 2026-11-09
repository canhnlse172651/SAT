/**
 * Module 021 — Cửa hàng số may mắn (S28): the numerals of the 100 lucky numbers, the daily draw at 20:00 Vietnam time,
 * the pure wallet transitions (buy / settle on `WalletState.lucky`) and the API contracts shared by api and web.
 */
import { z } from 'zod';
import { type CoinTxRow, type WalletState, vnDayKey } from './game.js';

export const LUCKY_NAME = 'Cửa hàng số may mắn';

/** Fixed rules (AC-13.4): price, payout, tickets per draw, winners per draw, numbers 1 … size, history length. */
export const LUCKY_RULES = {
  price: 100,
  payout: 1000,
  maxTickets: 10,
  winners: 10,
  size: 100,
  /** A draw finished later than this after 20:00 was missed and held late (AC-10.6). */
  lateAfterMs: 5 * 60_000,
  history: 7,
} as const;

export const LUCKY_ERROR_CODES = {
  DRAW_CLOSED: 'LUCKY_DRAW_CLOSED',
  DRAW_NOT_OPEN: 'LUCKY_DRAW_NOT_OPEN',
  ALREADY_BOUGHT: 'LUCKY_ALREADY_BOUGHT',
  LIMIT: 'LUCKY_LIMIT',
} as const;

/* ---------- numerals (§7 "100 số may mắn") ---------- */

const HANZI = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const;
const PINYIN = ['', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'] as const;

function check(n: number): void {
  if (!Number.isInteger(n) || n < 1 || n > LUCKY_RULES.size)
    throw new RangeError(`not a lucky number: ${n}`);
}

/** 一 … 十, 十一 … 十九, 二十 … 九十九, 一百 — always 二, never 两 (AC-3.1). */
export function luckyHanzi(n: number): string {
  check(n);
  if (n === 100) return '一百';
  const tens = Math.floor(n / 10);
  const units = n % 10;
  if (tens === 0) return HANZI[units] ?? '';
  return `${tens > 1 ? HANZI[tens] : ''}十${HANZI[units] ?? ''}`;
}

/** Lowercase, one word, each syllable in its own tone, "'" before a non-initial èr, only 一百 → yìbǎi (AC-3.2). */
export function luckyPinyin(n: number): string {
  check(n);
  if (n === 100) return 'yìbǎi';
  const tens = Math.floor(n / 10);
  const units = n % 10;
  if (tens === 0) return PINYIN[units] ?? '';
  const head = `${tens > 1 ? PINYIN[tens] : ''}shí`;
  if (units === 0) return head;
  return `${head}${units === 2 ? "'" : ''}${PINYIN[units] ?? ''}`;
}

/* ---------- draw days (Vietnam time; 20:00 VN = 13:00 UTC) ---------- */

/** The instant of the draw of `day` ('YYYY-MM-DD', Vietnam date): 20:00:00 VN. */
export function drawInstant(day: string): Date {
  return new Date(`${day}T13:00:00.000Z`);
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const ms = (at: number | Date) => (typeof at === 'number' ? at : at.getTime());

/** The open draw (AC-6.1): today's before 20:00:00 VN, tomorrow's from 20:00:00. */
export function openDrawDay(at: number | Date): string {
  const today = vnDayKey(ms(at));
  return ms(at) < drawInstant(today).getTime() ? today : addDays(today, 1);
}

/** The draw whose instant passed most recently ("Kết quả mới nhất", AC-12.1). */
export function lastDueDay(at: number | Date): string {
  const today = vnDayKey(ms(at));
  return ms(at) >= drawInstant(today).getTime() ? today : addDays(today, -1);
}

/** The first draw of a workspace whose shop exists since `since`: the first 20:00 strictly after it (AC-10.1). */
export function firstDrawDay(since: number | Date): string {
  return openDrawDay(since);
}

/** 'YYYY-MM-DD' → 'dd/MM/yyyy'. */
export function luckyDayLabel(day: string): string {
  const [y, m, d] = day.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * 10 distinct numbers of 1 … 100, sorted (AC-10.2): a partial Fisher–Yates shuffle driven by `randomInt(max)` → an
 * integer in [0, max) — the server passes `node:crypto` `randomInt`, so every set of 10 is equally likely.
 */
export function pickWinners(randomInt: (max: number) => number): number[] {
  const pool = Array.from({ length: LUCKY_RULES.size }, (_, i) => i + 1);
  for (let i = 0; i < LUCKY_RULES.winners; i++) {
    const j = i + randomInt(pool.length - i);
    const a = pool[i] as number;
    pool[i] = pool[j] as number;
    pool[j] = a;
  }
  return pool.slice(0, LUCKY_RULES.winners).sort((a, b) => a - b);
}

/* ---------- wallet transitions (server only; data: WalletState.lucky) ---------- */

/** The HV's tickets of one draw not settled yet, and the request ids that bought them (replays, AC-8.5). */
export interface LuckyRow {
  day: string;
  numbers: number[];
  requests: string[];
}

const sorted = (list: readonly number[]) => [...list].sort((a, b) => a - b);

export type LuckyBuyResult =
  | { ok: true; state: WalletState; replayed: boolean; tickets: number[] }
  | { ok: false; reason: 'INSUFFICIENT_COINS'; balance: number }
  | { ok: false; reason: 'ALREADY_BOUGHT'; balance: number; numbers: number[]; tickets: number[] }
  | { ok: false; reason: 'LIMIT'; balance: number; remaining: number; tickets: number[] };

/**
 * Buy `numbers` for the draw of `day` (AC-7.3, AC-8.1 – AC-8.3, AC-8.5): all or nothing — debit n × 100, add the tickets
 * and one `luckyBuy` ledger row in the same state; a request id seen before is a replay. The caller checks that `day`
 * is the open draw at the time the request was received (AC-8.4).
 */
export function applyLuckyBuy(
  state: WalletState,
  input: { day: string; numbers: readonly number[]; requestId: string; userId: string; at: number },
): LuckyBuyResult {
  const rows = state.lucky ?? [];
  const seen = rows.find((r) => r.requests.includes(input.requestId));
  if (seen) return { ok: true, state, replayed: true, tickets: seen.numbers };
  const row = rows.find((r) => r.day === input.day);
  const held = row?.numbers ?? [];
  const taken = input.numbers.filter((n) => held.includes(n));
  if (taken.length)
    return {
      ok: false,
      reason: 'ALREADY_BOUGHT',
      balance: state.balance,
      numbers: sorted(taken),
      tickets: held,
    };
  if (held.length + input.numbers.length > LUCKY_RULES.maxTickets)
    return {
      ok: false,
      reason: 'LIMIT',
      balance: state.balance,
      remaining: LUCKY_RULES.maxTickets - held.length,
      tickets: held,
    };
  const cost = input.numbers.length * LUCKY_RULES.price;
  if (state.balance < cost)
    return { ok: false, reason: 'INSUFFICIENT_COINS', balance: state.balance };

  const balance = state.balance - cost;
  const tickets = sorted([...held, ...input.numbers]);
  const next: LuckyRow = {
    day: input.day,
    numbers: tickets,
    requests: [...(row?.requests ?? []), input.requestId],
  };
  const tx: CoinTxRow = {
    id: `luckybuy:${input.userId}:${input.requestId}`,
    at: input.at,
    kind: 'luckyBuy',
    amount: -cost,
    balanceAfter: balance,
    runId: null,
    itemId: null,
  };
  return {
    ok: true,
    replayed: false,
    tickets,
    state: {
      ...state,
      balance,
      lucky: [...rows.filter((r) => r.day !== input.day), next],
      pending: [...state.pending, tx],
    },
  };
}

export interface LuckySettleResult {
  state: WalletState;
  settled: boolean;
  numbers: number[];
  wins: number[];
  payout: number;
}

/**
 * Settle the HV's tickets of `day` once (AC-11.1 – AC-11.3): a winning ticket pays 1.000 xu (one `luckyWin` row for all
 * of them), a losing one nothing; the row is dropped. With `expected`, only a row holding exactly those numbers is
 * settled — a purchase that landed meanwhile makes the caller re-read (AC-10.4). No row = already settled (AC-10.5).
 */
export function applyLuckySettle(
  state: WalletState,
  input: {
    day: string;
    winners: readonly number[];
    userId: string;
    at: number;
    expected?: readonly number[];
  },
): LuckySettleResult {
  const rows = state.lucky ?? [];
  const row = rows.find((r) => r.day === input.day);
  if (!row) return { state, settled: false, numbers: [], wins: [], payout: 0 };
  const numbers = sorted(row.numbers);
  if (input.expected && sorted(input.expected).join() !== numbers.join())
    return { state, settled: false, numbers, wins: [], payout: 0 };
  const wins = numbers.filter((n) => input.winners.includes(n));
  const payout = wins.length * LUCKY_RULES.payout;
  const balance = state.balance + payout;
  const pending: CoinTxRow[] =
    payout > 0
      ? [
          ...state.pending,
          {
            id: `luckywin:${input.userId}:${input.day}`,
            at: input.at,
            kind: 'luckyWin',
            amount: payout,
            balanceAfter: balance,
            runId: null,
            itemId: null,
          },
        ]
      : state.pending;
  return {
    state: { ...state, balance, pending, lucky: rows.filter((r) => r !== row) },
    settled: true,
    numbers,
    wins,
    payout,
  };
}

/* ---------- API contracts ---------- */

export const luckyDaySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && addDays(d, 0) === d, 'not a day');
export const luckyNumberSchema = z.number().int().min(1).max(LUCKY_RULES.size);
const numberList = z.array(luckyNumberSchema);

/** "Xác nhận mua" (AC-7.3): the draw shown in the box, 1 – 10 distinct numbers, one id per confirmation. */
export const luckyBuyRequestSchema = z.strictObject({
  day: luckyDaySchema,
  numbers: numberList
    .min(1)
    .max(LUCKY_RULES.maxTickets)
    .refine((list) => new Set(list).size === list.length, 'duplicate numbers'),
  requestId: z.uuid(),
});
export type LuckyBuyRequest = z.infer<typeof luckyBuyRequestSchema>;

/** One finished draw seen by one HV: the 10 winners, the HV's tickets, the winning ones and the xu won. */
export const luckyResultSchema = z.object({
  day: luckyDaySchema,
  drawAt: z.iso.datetime(),
  winners: numberList,
  numbers: numberList,
  wins: numberList,
  payout: z.number().int().min(0),
  /** When a missed draw was held late (AC-10.6), else null. */
  lateAt: z.iso.datetime().nullable(),
});
export type LuckyResult = z.infer<typeof luckyResultSchema>;

/** `GET /api/lucky` — S28. Winners only once the draw is done (AC-10.3). */
export const luckyStateSchema = z.object({
  now: z.iso.datetime(),
  balance: z.number().int().min(0),
  open: z.object({ day: luckyDaySchema, drawAt: z.iso.datetime(), tickets: numberList }),
  latest: z.discriminatedUnion('status', [
    z.object({ status: z.literal('none'), firstDay: luckyDaySchema }),
    z.object({
      status: z.literal('drawing'),
      day: luckyDaySchema,
      drawAt: z.iso.datetime(),
      numbers: numberList,
    }),
    luckyResultSchema.extend({ status: z.literal('done') }),
  ]),
  /** The latest finished draw the HV had tickets in and has not seen the result box of (AC-12.4). */
  unseen: luckyResultSchema.nullable(),
  rulesSeen: z.boolean(),
});
export type LuckyState = z.infer<typeof luckyStateSchema>;

export const luckyBuyResponseSchema = z.object({
  day: luckyDaySchema,
  numbers: numberList,
  tickets: numberList,
  balance: z.number().int().min(0),
});
export type LuckyBuyResponse = z.infer<typeof luckyBuyResponseSchema>;

/** `GET /api/lucky/history` — up to 7 finished draws, newest first (AC-12.5). */
export const luckyHistorySchema = z.object({ draws: z.array(luckyResultSchema) });
export type LuckyHistory = z.infer<typeof luckyHistorySchema>;

/** Refusals returned by the API (REQ-8), worded as on S28 (§7). */
export const LUCKY_MESSAGES = {
  insufficient: 'Bạn không đủ xu để mua các số này.',
  alreadyBought:
    'Một số bạn chọn đã được mua trước đó cho lần quay số này. Danh sách đã được cập nhật.',
  limit: (left: number): string =>
    `Mỗi lần quay số bạn chỉ mua được tối đa 10 số. Bạn còn mua được ${left} số.`,
  closed: (closedDay: string, openDay: string): string =>
    `Lần quay số ngày ${luckyDayLabel(closedDay)} đã đóng lúc 20:00. Hãy mua lại cho lần quay số ngày ${luckyDayLabel(openDay)}.`,
  notOpen: 'Lần quay số này chưa mở.',
} as const;
