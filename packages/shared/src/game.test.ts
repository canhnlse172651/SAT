import { describe, expect, it } from 'vitest';
import {
  GAME_ERROR_CODES,
  GAME_MESSAGES,
  GAME_RULES,
  answerRequestSchema,
  applyConversionGifts,
  applyPurchase,
  applyQuizBet,
  applyQuizSettle,
  applyRunCredit,
  applyRunStart,
  capCredit,
  checkRunPlausibility,
  isTooFast,
  maxCoins,
  maxDistance,
  maxQuestions3d,
  pruneOpenRuns,
  runEarnings,
  runResultRequestSchema,
  simpleQuestionSchema,
  startRunRequestSchema,
  vnDayKey,
  type WalletState,
} from './game.js';

/*
 * Feature 017, T002 — failing tests for the game money and plausibility rules (T003 implements `game.ts`).
 *
 * Contract fixed by these tests (everything is epoch milliseconds, ids are strings, transitions are pure and never
 * mutate their input — the property loops pass deep-frozen states):
 *   vnDayKey(ms | Date) -> 'YYYY-MM-DD' (Vietnam day)           capCredit(raw, earnedToday) -> credited
 *   runEarnings(coins, correct) -> { coins, bonus, raw }          maxQuestions3d / maxCoins / maxDistance(activeMs)
 *   isTooFast(previousAtMs, receivedAtMs)
 *   checkRunPlausibility({ mode, startedAt, questionCount, storedAnswers }, body, now) -> { ok: true } | { ok: false, reason }
 *   applyRunStart(state, { runId, startedAt, level }) -> { ok: true, state } | { ok: false, reason: 'RATE_LIMITED' }
 *   applyRunCredit(state, { runId, kind, at, raw, day, distance }) -> { state, outcome: { raw, credited, capped, newRecord } | null }
 *   pruneOpenRuns(state, { cutoff, keep }) -> state
 *   applyPurchase(state, { itemId, price, requestId, at }) -> { ok: true, state, replayed } | { ok: false, reason, balance }
 *   applyConversionGifts(state, { itemIds, at }) -> state
 * Pending ledger rows: { id, at, kind, amount, balanceAfter, runId, itemId }.
 */

const H = 3_600_000;
const MIN = 60_000;
const S = Date.UTC(2026, 0, 10, 3, 0, 0); // 10:00 Vietnam time
const UUID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const emptyWallet = (): WalletState => ({
  balance: 0,
  days: [],
  best: null,
  lastLevel: null,
  owned: [],
  startTimes: [],
  openRuns: [],
  recent: [],
  pending: [],
});

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value as Record<string, unknown>)) deepFreeze(v);
  }
  return value;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function startOk(
  state: WalletState,
  runId: string,
  startedAt: number,
  level: 1 | 2 = 1,
): WalletState {
  const r = applyRunStart(state, { runId, startedAt, level });
  if (!r.ok) throw new Error(`start refused: ${r.reason}`);
  return r.state;
}

function credit(
  state: WalletState,
  p: {
    runId: string;
    at: number;
    raw: number;
    day: string;
    distance?: number | null;
    kind?: 'run3d' | 'simple';
  },
) {
  return applyRunCredit(state, {
    runId: p.runId,
    kind: p.kind ?? 'run3d',
    at: p.at,
    raw: p.raw,
    day: p.day,
    distance: p.distance ?? null,
  });
}

describe('vnDayKey', () => {
  it('[017:AC-7.2] changes the day at 17:00:00Z (00:00 in Vietnam), not at 16:59:59Z', () => {
    expect(vnDayKey(new Date('2026-03-31T16:59:59.999Z'))).toBe('2026-03-31');
    expect(vnDayKey(new Date('2026-03-31T17:00:00.000Z'))).toBe('2026-04-01');
  });
  it('[017:AC-7.2] accepts epoch milliseconds and zero-pads month and day', () => {
    expect(vnDayKey(Date.UTC(2026, 0, 5, 16, 59, 59))).toBe('2026-01-05');
    expect(vnDayKey(Date.UTC(2026, 0, 5, 17, 0, 0))).toBe('2026-01-06');
  });
  it('[017:AC-7.2] a run ending 23:59:50 and settled 00:00:20 counts for the end day', () => {
    const end = Date.UTC(2026, 5, 1, 16, 59, 50); // 23:59:50 VN on 01/06
    expect(vnDayKey(end)).toBe('2026-06-01');
    expect(vnDayKey(end + 30_000)).toBe('2026-06-02');
  });
});

describe('GAME_RULES', () => {
  it('[017:AC-7.2] pins the constants of data-model §1', () => {
    expect(GAME_RULES.dailyCap).toBe(300);
    expect(GAME_RULES.xuPerCoin).toBe(1);
    expect(GAME_RULES.xuPerCorrect).toBe(5);
    expect(GAME_RULES.maxActiveMs).toBe(60 * MIN);
    expect(GAME_RULES.minAnswerGapMs).toBe(1500);
    expect(GAME_RULES.startsPerWindow).toBe(120);
    expect(GAME_RULES.startWindowMs).toBe(60 * MIN);
  });
  it('[017:AC-7.11] acceptance window is 25 h and the prune age 26 h (1 h margin, NFR-4)', () => {
    expect(GAME_RULES.acceptanceWindowMs).toBe(25 * H);
    expect(GAME_RULES.pruneAgeMs).toBe(26 * H);
    expect(GAME_RULES.pruneAgeMs).toBeGreaterThan(GAME_RULES.acceptanceWindowMs);
  });
});

describe('capCredit and runEarnings', () => {
  it('[017:AC-7.2] credits everything while the remaining cap is large enough', () => {
    expect(capCredit(0, 0)).toBe(0);
    expect(capCredit(72, 0)).toBe(72);
    expect(capCredit(300, 0)).toBe(300);
  });
  it('[017:AC-7.3] credits only the remainder of the day cap', () => {
    expect(capCredit(50, 280)).toBe(20);
    expect(capCredit(1000, 120)).toBe(180);
  });
  it('[017:AC-7.2] exact cap is credited in full, beyond it only the cap', () => {
    expect(capCredit(50, 250)).toBe(50);
    expect(capCredit(51, 250)).toBe(50);
    expect(capCredit(301, 0)).toBe(300);
  });
  it('[017:AC-7.4] credits 0 once the cap is reached (or exceeded)', () => {
    expect(capCredit(80, 300)).toBe(0);
    expect(capCredit(80, 320)).toBe(0);
  });
  it('[017:AC-7.1] runEarnings = 1 xu per coin + 5 xu per correct answer', () => {
    expect(runEarnings(0, 0)).toEqual({ coins: 0, bonus: 0, raw: 0 });
    expect(runEarnings(37, 7)).toEqual({ coins: 37, bonus: 35, raw: 72 });
    expect(runEarnings(0, 7)).toEqual({ coins: 0, bonus: 35, raw: 35 });
  });
});

describe('maxQuestions3d, maxCoins, maxDistance, isTooFast', () => {
  it('[017:AC-7.5] maxQuestions3d: first gate after 15 s, then one per 25 s, 144 in 60 min', () => {
    expect(maxQuestions3d(0)).toBe(0);
    expect(maxQuestions3d(14_000)).toBe(0);
    expect(maxQuestions3d(14_999)).toBe(0);
    expect(maxQuestions3d(15_000)).toBe(1);
    expect(maxQuestions3d(39_999)).toBe(1);
    expect(maxQuestions3d(40_000)).toBe(2);
    expect(maxQuestions3d(60 * MIN)).toBe(144);
  });
  it('[017:AC-7.5] maxCoins is 2 per active second, rounded down', () => {
    expect(maxCoins(0)).toBe(0);
    expect(maxCoins(10_000)).toBe(20);
    expect(maxCoins(10_499)).toBe(20);
    expect(maxCoins(10_500)).toBe(21);
    expect(maxCoins(60 * MIN)).toBe(7200);
  });
  it('[017:NFR-5] maxDistance follows the speed profile (8 m/s ramping to 16 m/s over 180 s, +1 %)', () => {
    expect(maxDistance(0)).toBe(0);
    const d10 = maxDistance(10_000); // 8*10 + 10^2/45 = 82.2, +1 % = 83.0
    expect(d10).toBeGreaterThanOrEqual(82);
    expect(d10).toBeLessThanOrEqual(84);
    const d180 = maxDistance(180_000); // 2160 m, +1 % = 2181.6
    expect(d180).toBeGreaterThanOrEqual(2160);
    expect(d180).toBeLessThanOrEqual(2185);
    const d200 = maxDistance(200_000); // 20 s at 16 m/s more
    expect(d200 - d180).toBeGreaterThanOrEqual(318);
    expect(d200 - d180).toBeLessThanOrEqual(326);
    expect(maxDistance(30_000)).toBeGreaterThan(maxDistance(29_999));
  });
  it('[017:AC-7.9] isTooFast: 1,499 ms is too fast, exactly 1,500 ms is valid', () => {
    expect(isTooFast(1000, 1000 + 1499)).toBe(true);
    expect(isTooFast(1000, 1000 + 1500)).toBe(false);
    expect(isTooFast(1000, 1000 + 1501)).toBe(false);
    expect(isTooFast(1000, 1000)).toBe(true);
  });
});

describe('checkRunPlausibility', () => {
  const run3d = (over: Record<string, unknown> = {}) => ({
    mode: '3d' as const,
    startedAt: S,
    questionCount: 144,
    storedAnswers: [] as { tooFast: boolean }[],
    ...over,
  });
  const runSimple = (over: Record<string, unknown> = {}) => ({
    mode: 'simple' as const,
    startedAt: S,
    questionCount: 10,
    storedAnswers: [] as { tooFast: boolean }[],
    ...over,
  });
  const body3d = (over: Record<string, unknown> = {}) => ({
    submissionId: UUID,
    endedAt: new Date(S + 60_000).toISOString(),
    activeMs: 60_000,
    coins: 30,
    distance: 500,
    answers: [
      { i: 0, choice: 1 },
      { i: 1, choice: 0 },
    ],
    endReason: 'lives' as const,
    ...over,
  });
  const bodySimple = (over: Record<string, unknown> = {}) => ({
    submissionId: UUID,
    endedAt: new Date(S + 60_000).toISOString(),
    activeMs: 30_000,
    coins: 0,
    distance: null,
    answers: [],
    endReason: 'simpleDone' as const,
    ...over,
  });
  const now = S + 2 * MIN;

  it('[017:AC-7.1] a valid 3D run is ok', () => {
    expect(checkRunPlausibility(run3d(), body3d(), now)).toEqual({ ok: true });
  });
  it('[017:AC-12.8] a valid simple run (no answers, 0 coins, no distance, no too-fast stored answer) is ok', () => {
    const stored = [{ tooFast: false }, { tooFast: false }];
    expect(checkRunPlausibility(runSimple({ storedAnswers: stored }), bodySimple(), now)).toEqual({
      ok: true,
    });
  });

  it('[017:AC-7.6] tooLong above 3,600,000 ms active; exactly 60 minutes is fine', () => {
    const at = S + 2 * H;
    const b = { coins: 0, distance: 0, answers: [] };
    expect(checkRunPlausibility(run3d(), body3d({ ...b, activeMs: 3_600_001 }), at)).toEqual({
      ok: false,
      reason: 'tooLong',
    });
    expect(checkRunPlausibility(run3d(), body3d({ ...b, activeMs: 3_600_000 }), at)).toEqual({
      ok: true,
    });
  });
  it('[017:AC-7.5] tooManyCoins above 2 coins per active second', () => {
    const base = { activeMs: 10_000, answers: [], distance: 0 };
    expect(checkRunPlausibility(run3d(), body3d({ ...base, coins: 21 }), now)).toEqual({
      ok: false,
      reason: 'tooManyCoins',
    });
    expect(checkRunPlausibility(run3d(), body3d({ ...base, coins: 20 }), now)).toEqual({
      ok: true,
    });
  });
  it('[017:NFR-5] tooFarDistance above the speed profile', () => {
    const base = { activeMs: 60_000, coins: 0, answers: [] };
    const limit = Math.floor(maxDistance(60_000));
    expect(checkRunPlausibility(run3d(), body3d({ ...base, distance: limit + 1 }), now)).toEqual({
      ok: false,
      reason: 'tooFarDistance',
    });
    expect(checkRunPlausibility(run3d(), body3d({ ...base, distance: limit }), now)).toEqual({
      ok: true,
    });
  });
  it('[017:AC-7.5] unknownQuestion when an answer refers to a question the run never got', () => {
    const answers = [
      { i: 0, choice: 1 },
      { i: 5, choice: 0 },
    ];
    expect(checkRunPlausibility(run3d({ questionCount: 5 }), body3d({ answers }), now)).toEqual({
      ok: false,
      reason: 'unknownQuestion',
    });
  });
  it('[017:AC-7.5] duplicateAnswer when a question is answered twice', () => {
    const answers = [
      { i: 0, choice: 1 },
      { i: 0, choice: 1 },
    ];
    expect(checkRunPlausibility(run3d(), body3d({ answers }), now)).toEqual({
      ok: false,
      reason: 'duplicateAnswer',
    });
  });
  it('[017:AC-7.5] outOfOrder when the gates are not 0, 1, 2… in order', () => {
    const answers = [
      { i: 1, choice: 1 },
      { i: 0, choice: 0 },
    ];
    expect(checkRunPlausibility(run3d(), body3d({ answers }), now)).toEqual({
      ok: false,
      reason: 'outOfOrder',
    });
  });
  it('[017:AC-7.5] tooManyQuestions: 145 answers in 60 min, and any answer before the first gate (14 s)', () => {
    const answers = Array.from({ length: 145 }, (_, i) => ({ i, choice: 0 }));
    const at = S + 2 * H;
    const base = { activeMs: 3_600_000, coins: 0, distance: 0 };
    expect(
      checkRunPlausibility(run3d({ questionCount: 150 }), body3d({ ...base, answers }), at),
    ).toEqual({
      ok: false,
      reason: 'tooManyQuestions',
    });
    expect(
      checkRunPlausibility(
        run3d({ questionCount: 150 }),
        body3d({ ...base, answers: answers.slice(0, 144) }),
        at,
      ),
    ).toEqual({ ok: true });
    const early = body3d({
      activeMs: 14_000,
      coins: 0,
      distance: 0,
      answers: [{ i: 0, choice: 0 }],
    });
    expect(checkRunPlausibility(run3d(), early, now)).toEqual({
      ok: false,
      reason: 'tooManyQuestions',
    });
  });
  it('[017:AC-7.9] tooFast when any stored simple answer arrived under 1.5 s after the previous one', () => {
    const stored = [{ tooFast: false }, { tooFast: true }, { tooFast: false }];
    expect(checkRunPlausibility(runSimple({ storedAnswers: stored }), bodySimple(), now)).toEqual({
      ok: false,
      reason: 'tooFast',
    });
  });
  it('[017:AC-12.8] modeMismatch: simple body with answers, coins or a distance; 3D body without a distance', () => {
    const r = runSimple();
    const reason = { ok: false, reason: 'modeMismatch' };
    expect(checkRunPlausibility(r, bodySimple({ answers: [{ i: 0, choice: 1 }] }), now)).toEqual(
      reason,
    );
    expect(checkRunPlausibility(r, bodySimple({ coins: 3 }), now)).toEqual(reason);
    expect(checkRunPlausibility(r, bodySimple({ distance: 10 }), now)).toEqual(reason);
    expect(checkRunPlausibility(run3d(), body3d({ distance: null }), now)).toEqual(reason);
  });
  it('[017:NFR-5] endedInFuture when the active time exceeds the time since the server start', () => {
    const base = { coins: 0, distance: 0, answers: [] };
    const at = S + 60_000;
    expect(checkRunPlausibility(run3d(), body3d({ ...base, activeMs: 60_001 }), at)).toEqual({
      ok: false,
      reason: 'endedInFuture',
    });
    expect(checkRunPlausibility(run3d(), body3d({ ...base, activeMs: 60_000 }), at)).toEqual({
      ok: true,
    });
  });
  it('[017:AC-7.11] tooLate 25 h + 1 ms after the start, not at exactly 25 h', () => {
    const b = body3d({ activeMs: 60_000, coins: 0, distance: 0, answers: [] });
    expect(checkRunPlausibility(run3d(), b, S + 25 * H + 1)).toEqual({
      ok: false,
      reason: 'tooLate',
    });
    expect(checkRunPlausibility(run3d(), b, S + 25 * H)).toEqual({ ok: true });
    expect(checkRunPlausibility(run3d(), b, S + 25 * H - 1)).toEqual({ ok: true });
  });
  it('[017:AC-7.11] tooLate also applies to a simple run, whatever the device-side 24 h outbox rule says', () => {
    const r = runSimple();
    const b = bodySimple({ endedAt: new Date(S + 30_000).toISOString() });
    expect(checkRunPlausibility(r, b, S + 25 * H + 1)).toEqual({ ok: false, reason: 'tooLate' });
    expect(checkRunPlausibility(r, b, S + 25 * H)).toEqual({ ok: true });
  });
});

describe('request schemas (loose bounds — F03)', () => {
  const body = (over: Record<string, unknown> = {}) => ({
    submissionId: UUID,
    endedAt: '2026-01-10T03:01:00.000Z',
    activeMs: 60_000,
    coins: 10,
    distance: 300,
    answers: [{ i: 0, choice: 2, variant: 'meaning' }],
    endReason: 'ended',
    ...over,
  });
  const answers = (n: number) => Array.from({ length: n }, (_, i) => ({ i, choice: 0 }));

  it('[017:AC-7.6] accepts a normal result body', () => {
    expect(runResultRequestSchema.safeParse(body()).success).toBe(true);
    expect(
      runResultRequestSchema.safeParse(body({ distance: null, coins: 0, answers: [] })).success,
    ).toBe(true);
  });
  it('[017:NFR-5] activeMs 3,600,001 and 145 answers pass validation (the plausibility check refuses them with 422)', () => {
    expect(runResultRequestSchema.safeParse(body({ activeMs: 3_600_001 })).success).toBe(true);
    expect(runResultRequestSchema.safeParse(body({ answers: answers(145) })).success).toBe(true);
    expect(
      runResultRequestSchema.safeParse(body({ coins: 1_000_000, distance: 1_000_000 })).success,
    ).toBe(true);
  });
  it('[017:NFR-5] 1,000 answers pass, 1,001 answers fail', () => {
    expect(runResultRequestSchema.safeParse(body({ answers: answers(1000) })).success).toBe(true);
    expect(runResultRequestSchema.safeParse(body({ answers: answers(1001) })).success).toBe(false);
  });
  it('[017:NFR-5] negative or fractional numbers fail', () => {
    for (const over of [
      { activeMs: -1 },
      { coins: -1 },
      { distance: -1 },
      { activeMs: 1.5 },
      { coins: 0.5 },
      { answers: [{ i: -1, choice: 0 }] },
      { answers: [{ i: 0, choice: -1 }] },
      { answers: [{ i: 0, choice: 3 }] },
    ]) {
      expect(runResultRequestSchema.safeParse(body(over)).success, JSON.stringify(over)).toBe(
        false,
      );
    }
  });
  it('[017:NFR-5] unknown fields, bad enum, non-uuid submissionId and missing fields fail (strict body)', () => {
    expect(runResultRequestSchema.safeParse(body({ credited: 999 })).success).toBe(false);
    expect(runResultRequestSchema.safeParse(body({ endReason: 'won' })).success).toBe(false);
    expect(runResultRequestSchema.safeParse(body({ submissionId: 'abc' })).success).toBe(false);
    expect(
      runResultRequestSchema.safeParse(body({ answers: [{ i: 0, choice: 0, correct: true }] }))
        .success,
    ).toBe(false);
    const { coins: _coins, ...missing } = body();
    void _coins;
    expect(runResultRequestSchema.safeParse(missing).success).toBe(false);
  });
  it('[017:AC-12.8] answer request: i up to 1000, choice 0..2, strict', () => {
    const ok = { i: 3, choice: 2, answerId: UUID };
    expect(answerRequestSchema.safeParse(ok).success).toBe(true);
    expect(answerRequestSchema.safeParse({ ...ok, variant: 'listen' }).success).toBe(true);
    expect(answerRequestSchema.safeParse({ ...ok, i: 1000 }).success).toBe(true);
    expect(answerRequestSchema.safeParse({ ...ok, i: 1001 }).success).toBe(false);
    expect(answerRequestSchema.safeParse({ ...ok, choice: 3 }).success).toBe(false);
    expect(answerRequestSchema.safeParse({ ...ok, answerId: 'x' }).success).toBe(false);
    expect(answerRequestSchema.safeParse({ ...ok, correct: true }).success).toBe(false);
  });
  it('[017:AC-1.1] start request: mode 3d | simple, HSK band, sound flag, strict', () => {
    expect(startRunRequestSchema.safeParse({ mode: '3d', level: 1, sound: true }).success).toBe(
      true,
    );
    expect(
      startRunRequestSchema.safeParse({ mode: 'simple', level: '7-9', sound: false }).success,
    ).toBe(true);
    expect(startRunRequestSchema.safeParse({ mode: 'fast', level: 1, sound: true }).success).toBe(
      false,
    );
    expect(startRunRequestSchema.safeParse({ mode: '3d', level: 8, sound: true }).success).toBe(
      false,
    );
    expect(startRunRequestSchema.safeParse({ mode: '3d', level: 1 }).success).toBe(false);
    expect(
      startRunRequestSchema.safeParse({ mode: '3d', level: 1, sound: true, coins: 5 }).success,
    ).toBe(false);
  });
  it('[017:AC-12.8] the simple-mode question carries no correct answer and no word (strict)', () => {
    const q = {
      i: 0,
      type: 'meaningToHanzi',
      prompt: { meaning: 'xin chào', hanzi: null, audioUrl: null },
      options: ['你好', '再见', '谢谢'],
    };
    expect(simpleQuestionSchema.safeParse(q).success).toBe(true);
    expect(simpleQuestionSchema.safeParse({ ...q, correct: 0 }).success).toBe(false);
    expect(simpleQuestionSchema.safeParse({ ...q, word: { hanzi: '你好' } }).success).toBe(false);
    expect(simpleQuestionSchema.safeParse({ ...q, options: ['你好', '再见'] }).success).toBe(false);
    expect(simpleQuestionSchema.safeParse({ ...q, i: 10 }).success).toBe(false);
  });
});

describe('GAME_MESSAGES and GAME_ERROR_CODES (exact spec wording)', () => {
  it('[017:AC-1.5] the S13 card shows the name and description only', () => {
    expect(GAME_MESSAGES.cardName).toBe('Trò chơi');
    expect(GAME_MESSAGES.cardDescription).toBe(
      'Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu.',
    );
  });
  it('[017:AC-7.6] [017:AC-7.9] [017:AC-7.11] one refusal text for forged, too fast and too late results', () => {
    expect(GAME_MESSAGES.notRecorded).toBe('Không ghi nhận được kết quả lượt chơi này.');
  });
  it('[017:AC-7.7] save failure while offline', () => {
    expect(GAME_MESSAGES.saveFailed).toBe('Chưa lưu được kết quả. Đang thử lại…');
  });
  it('[017:AC-7.10] too many starts per hour', () => {
    expect(GAME_MESSAGES.tooManyStarts).toBe(
      'Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.',
    );
  });
  it('[017:AC-7.1] [017:AC-7.3] credited line, plain and capped', () => {
    expect(GAME_MESSAGES.credited(72)).toBe('Được cộng: 72 xu');
    expect(GAME_MESSAGES.creditedCapped(20, 300)).toBe(
      'Được cộng: 20 xu (đã đạt giới hạn 300 xu hôm nay)',
    );
  });
  it('[017:AC-7.4] daily cap reached on S22', () => {
    expect(GAME_MESSAGES.dailyCapReached(300)).toBe(
      'Bạn đã nhận đủ 300 xu hôm nay. Bạn vẫn có thể chơi để luyện tập.',
    );
  });
  it('[017:AC-8.1] [017:AC-8.2] balance with dot thousands separator, same on every screen', () => {
    expect(GAME_MESSAGES.balance(1250)).toBe('1.250 xu');
    expect(GAME_MESSAGES.balance(0)).toBe('0 xu');
    expect(GAME_MESSAGES.balance(322)).toBe('322 xu');
  });
  it('[017:AC-10.2] purchase success', () => {
    expect(GAME_MESSAGES.purchased('Vương miện')).toBe('Đã mua Vương miện.');
  });
  it('[017:NFR-4] [017:NFR-5] error codes are the contract names', () => {
    expect(GAME_ERROR_CODES).toMatchObject({
      NOT_ENOUGH_WORDS: 'NOT_ENOUGH_WORDS',
      RUN_REJECTED: 'RUN_REJECTED',
      INSUFFICIENT_COINS: 'INSUFFICIENT_COINS',
      ALREADY_OWNED: 'ALREADY_OWNED',
      PRICE_CHANGED: 'PRICE_CHANGED',
    });
  });
});

describe('applyRunStart', () => {
  it('[017:AC-7.10] pins openRuns.startedAt and startTimes to the input startedAt and sets lastLevel', () => {
    const state = startOk(emptyWallet(), 'r1', S, 2);
    expect(state.openRuns).toEqual([{ runId: 'r1', startedAt: S }]);
    expect(state.startTimes).toEqual([S]);
    expect(state.lastLevel).toBe(2);
    const second = startOk(state, 'r2', S + 5000, 1);
    expect(second.openRuns.map((e) => e.startedAt)).toEqual([S, S + 5000]);
    expect(second.startTimes).toEqual([S, S + 5000]);
  });
  it('[017:AC-7.10] 120 starts in an hour are fine, the 121st is refused and leaves the state unchanged', () => {
    let state = emptyWallet();
    for (let k = 0; k < 120; k++) state = startOk(state, `r${k}`, S + k * 1000);
    expect(state.startTimes).toHaveLength(120);
    const frozen = deepFreeze(state);
    const refused = applyRunStart(frozen, { runId: 'r120', startedAt: S + 120_000, level: 1 });
    expect(refused).toEqual({ ok: false, reason: 'RATE_LIMITED' });
    expect(frozen.openRuns).toHaveLength(120);
  });
  it('[017:AC-7.10] the slot frees when the oldest start leaves the 60-minute window', () => {
    let state = emptyWallet();
    for (let k = 0; k < 120; k++) state = startOk(state, `r${k}`, S + k * 1000);
    // the oldest start (S) is still inside the window exactly 60 minutes later, gone 1 ms after
    expect(applyRunStart(state, { runId: 'x', startedAt: S + H, level: 1 })).toEqual({
      ok: false,
      reason: 'RATE_LIMITED',
    });
    const freed = startOk(state, 'x', S + H + 1);
    expect(freed.startTimes).toHaveLength(120); // 119 old ones + the new start
    expect(freed.startTimes).not.toContain(S);
    expect(freed.startTimes).toContain(S + H + 1);
    // the next one is refused again until the second-oldest leaves
    expect(applyRunStart(freed, { runId: 'y', startedAt: S + H + 2, level: 1 })).toMatchObject({
      ok: false,
    });
    expect(startOk(freed, 'y', S + 1000 + H + 1).startTimes).toHaveLength(120);
  });
  it('[017:AC-7.10] refusal reads no clock: a start long after the window is always accepted', () => {
    let state = emptyWallet();
    for (let k = 0; k < 120; k++) state = startOk(state, `r${k}`, S + k);
    const later = startOk(state, 'z', S + 5 * H);
    expect(later.startTimes).toEqual([S + 5 * H]);
    expect(later.openRuns).toHaveLength(121); // entries leave openRuns only by credit or prune
  });
});

describe('applyRunCredit', () => {
  const day = vnDayKey(S);

  it('[017:AC-7.1] credits the run once: balance, day total, record, outcome and one ledger row', () => {
    const state = startOk(emptyWallet(), 'r1', S);
    const { state: next, outcome } = credit(state, {
      runId: 'r1',
      at: S + MIN,
      raw: 72,
      day,
      distance: 860,
    });
    expect(next.balance).toBe(72);
    expect(next.days).toContainEqual({ day, earned: 72 });
    expect(next.best).toBe(860);
    expect(next.openRuns).toEqual([]);
    expect(outcome).toEqual({ raw: 72, credited: 72, capped: false, newRecord: true });
    expect(next.recent).toContainEqual({
      runId: 'r1',
      credited: 72,
      capped: false,
      newRecord: true,
    });
    expect(next.pending).toHaveLength(1);
    expect(next.pending[0]).toMatchObject({
      id: 'r1',
      runId: 'r1',
      kind: 'run3d',
      amount: 72,
      balanceAfter: 72,
      itemId: null,
    });
  });
  it('[017:AC-7.1] repeating the credit of the same run (2–5 times) changes nothing and returns the same outcome', () => {
    let state = startOk(emptyWallet(), 'r1', S);
    const first = credit(state, { runId: 'r1', at: S + MIN, raw: 40, day, distance: 100 });
    state = first.state;
    for (let k = 0; k < 4; k++) {
      const again = credit(deepFreeze(state), {
        runId: 'r1',
        at: S + MIN * (2 + k),
        raw: 40,
        day,
        distance: 100,
      });
      expect(again.state.balance).toBe(40);
      expect(again.state.pending).toHaveLength(1);
      expect(again.outcome).toEqual(first.outcome);
      state = again.state;
    }
  });
  it('[017:AC-7.6] a run that never started (not in openRuns) is a no-op with a null outcome', () => {
    const state = deepFreeze(startOk(emptyWallet(), 'r1', S));
    const res = credit(state, { runId: 'ghost', at: S, raw: 300, day, distance: 5000 });
    expect(res.outcome).toBeNull();
    expect(res.state).toEqual(state);
  });
  it('[017:AC-7.3] only the remainder of the day cap is credited and the outcome says capped', () => {
    let state = startOk(startOk(emptyWallet(), 'a', S), 'b', S + 1);
    state = credit(state, { runId: 'a', at: S + MIN, raw: 280, day }).state;
    const res = credit(state, { runId: 'b', at: S + 2 * MIN, raw: 50, day });
    expect(res.outcome).toEqual({ raw: 50, credited: 20, capped: true, newRecord: false });
    expect(res.state.balance).toBe(300);
    expect(res.state.days.find((d) => d.day === day)?.earned).toBe(300);
    expect(res.state.pending.at(-1)).toMatchObject({ amount: 20, balanceAfter: 300 });
  });
  it('[017:AC-7.2] exactly reaching the cap is not "capped"', () => {
    let state = startOk(startOk(emptyWallet(), 'a', S), 'b', S + 1);
    state = credit(state, { runId: 'a', at: S + MIN, raw: 250, day }).state;
    const res = credit(state, { runId: 'b', at: S + 2 * MIN, raw: 50, day });
    expect(res.outcome).toEqual({ raw: 50, credited: 50, capped: false, newRecord: false });
  });
  it('[017:AC-7.4] at the cap the run credits 0 xu, writes no ledger row, but still leaves openRuns', () => {
    let state = startOk(startOk(emptyWallet(), 'a', S), 'b', S + 1);
    state = credit(state, { runId: 'a', at: S + MIN, raw: 300, day }).state;
    const pendingBefore = state.pending.length;
    const res = credit(state, { runId: 'b', at: S + 2 * MIN, raw: 80, day, distance: 400 });
    expect(res.outcome).toMatchObject({ credited: 0, capped: true });
    expect(res.state.balance).toBe(300);
    expect(res.state.pending).toHaveLength(pendingBefore);
    expect(res.state.openRuns).toEqual([]);
  });
  it('[017:AC-7.1] a run worth 0 xu writes no ledger row and is not capped', () => {
    const state = startOk(emptyWallet(), 'a', S);
    const res = credit(state, { runId: 'a', at: S + MIN, raw: 0, day });
    expect(res.outcome).toEqual({ raw: 0, credited: 0, capped: false, newRecord: false });
    expect(res.state.pending).toEqual([]);
  });
  it('[017:AC-6.4] the record only grows, simple runs (no distance) leave it alone, newRecord only when beaten', () => {
    let state = startOk(startOk(startOk(emptyWallet(), 'a', S), 'b', S + 1), 'c', S + 2);
    state = credit(state, { runId: 'a', at: S + MIN, raw: 10, day, distance: 500 }).state;
    const lower = credit(state, { runId: 'b', at: S + MIN, raw: 10, day, distance: 300 });
    expect(lower.outcome?.newRecord).toBe(false);
    expect(lower.state.best).toBe(500);
    const simple = credit(lower.state, {
      runId: 'c',
      at: S + MIN,
      raw: 10,
      day,
      distance: null,
      kind: 'simple',
    });
    expect(simple.state.best).toBe(500);
    expect(simple.outcome?.newRecord).toBe(false);
    expect(simple.state.pending.at(-1)).toMatchObject({ kind: 'simple' });
  });
  it('[017:AC-7.2] the cap of a late settlement uses the day total of its own end day (days window)', () => {
    const d1 = vnDayKey(Date.UTC(2026, 0, 10, 16, 0, 0)); // 23:00 VN day 1
    const startA = Date.UTC(2026, 0, 10, 16, 0, 0);
    const startB = startA + 30 * MIN;
    const d3 = Date.UTC(2026, 0, 12, 3, 0, 0);
    let state = startOk(startOk(emptyWallet(), 'A', startA), 'B', startB);
    state = credit(state, { runId: 'B', at: startB + 20 * MIN, raw: 250, day: d1 }).state;
    state = startOk(state, 'C', d3);
    state = credit(state, { runId: 'C', at: d3 + MIN, raw: 40, day: vnDayKey(d3) }).state;
    // A (still open, day 1) settles two days late: day 1 already holds 250 → only 50 more
    const late = credit(state, { runId: 'A', at: d3 + 2 * MIN, raw: 100, day: d1 });
    expect(late.outcome).toEqual({ raw: 100, credited: 50, capped: true, newRecord: false });
    expect(late.state.balance).toBe(250 + 40 + 50);
  });
  it('[017:NFR-4] days are trimmed to today and yesterday once no open run needs older days', () => {
    let state = emptyWallet();
    for (let k = 0; k < 6; k++) {
      const t = S + k * 24 * H;
      state = startOk(state, `r${k}`, t);
      state = credit(state, { runId: `r${k}`, at: t + MIN, raw: 10, day: vnDayKey(t) }).state;
    }
    const lastAt = S + 5 * 24 * H + MIN;
    const yesterday = vnDayKey(lastAt - 24 * H);
    expect(state.days.length).toBeLessThanOrEqual(2);
    expect(state.days.every((d) => d.day >= yesterday)).toBe(true);
    expect(state.days.some((d) => d.day === vnDayKey(lastAt))).toBe(true);
  });
  it('[017:NFR-4] recent keeps the outcomes of the last 20 credits only', () => {
    let state = emptyWallet();
    for (let k = 0; k < 25; k++) {
      state = startOk(state, `r${k}`, S + k * 1000);
      state = credit(state, {
        runId: `r${k}`,
        at: S + k * 1000 + MIN,
        raw: 1,
        day: vnDayKey(S),
      }).state;
    }
    expect(state.recent).toHaveLength(20);
    expect(state.recent.map((e) => e.runId)).toContain('r24');
    expect(state.recent.map((e) => e.runId)).not.toContain('r0');
  });
});

describe('pruneOpenRuns', () => {
  const build = () => {
    let state = emptyWallet();
    state = startOk(state, 'old', S);
    state = startOk(state, 'edge', S + 1);
    state = startOk(state, 'new', S + 2);
    return state;
  };
  it('[017:NFR-4] keeps an entry whose startedAt equals the cutoff, drops one 1 ms older', () => {
    const state = deepFreeze(build());
    const pruned = pruneOpenRuns(state, { cutoff: S + 1, keep: [] });
    expect(pruned.openRuns.map((e) => e.runId)).toEqual(['edge', 'new']);
    expect(pruneOpenRuns(state, { cutoff: S, keep: [] }).openRuns).toHaveLength(3);
  });
  it('[017:NFR-4] an entry older than the cutoff (26 h + 1 ms) is dropped unless its run is in keep', () => {
    const now = S + 26 * H + 1;
    const cutoff = now - GAME_RULES.pruneAgeMs;
    const state = deepFreeze(build());
    expect(pruneOpenRuns(state, { cutoff, keep: [] }).openRuns.map((e) => e.runId)).toEqual([
      'edge',
      'new',
    ]);
    const kept = pruneOpenRuns(state, { cutoff, keep: ['old'] });
    expect(kept.openRuns.map((e) => e.runId)).toEqual(['old', 'edge', 'new']);
  });
  it('[017:NFR-4] never touches balance, owned, pending or startTimes', () => {
    const state = deepFreeze(build());
    const pruned = pruneOpenRuns(state, { cutoff: S + 10 * H, keep: [] });
    expect(pruned.openRuns).toEqual([]);
    expect({ ...pruned, openRuns: [] }).toEqual({ ...state, openRuns: [], days: pruned.days });
  });
});

describe('boundary interleaving "accept ‖ prune" (data-model §3, precondition 2)', () => {
  const cases: { a: number; label: string }[] = [
    { a: S + 25 * H - 1, label: 'S + 25 h − 1 ms' },
    { a: S + 25 * H, label: 'S + 25 h' },
  ];
  const offsets: { off: number; label: string }[] = [
    { off: 0, label: 'p = a' },
    { off: H - 1, label: 'p = a + 59 min 59.999 s' },
  ];
  for (const { a, label } of cases) {
    for (const { off, label: plabel } of offsets) {
      it(`[017:NFR-4] [017:AC-7.11] accepted at ${label}, prune clock ${plabel}: credited exactly once`, () => {
        const day = vnDayKey(a);
        const state0 = startOk(emptyWallet(), 'R', S);
        // the result is accepted: plausibility passes at a
        const run = { mode: '3d' as const, startedAt: S, questionCount: 144, storedAnswers: [] };
        const body = {
          submissionId: UUID,
          endedAt: new Date(a).toISOString(),
          activeMs: 60_000,
          coins: 30,
          distance: 100,
          answers: [],
          endReason: 'ended' as const,
        };
        expect(checkRunPlausibility(run, body, a)).toEqual({ ok: true });
        // settleStuck read p and keep = ∅ BEFORE the acceptance, then pruned
        const p = a + off;
        const pruned = pruneOpenRuns(deepFreeze(state0), {
          cutoff: p - GAME_RULES.pruneAgeMs,
          keep: [],
        });
        expect(pruned.openRuns.map((e) => e.runId)).toEqual(['R']);
        const first = credit(pruned, { runId: 'R', at: a, raw: 30, day, distance: 100 });
        expect(first.outcome).toEqual({ raw: 30, credited: 30, capped: false, newRecord: true });
        const again = credit(first.state, { runId: 'R', at: a, raw: 30, day, distance: 100 });
        expect(again.state.balance).toBe(30);
        expect(again.state.pending).toHaveLength(1);
      });
    }
  }
  it('[017:AC-7.11] a result 1 ms past 25 h is refused as tooLate', () => {
    const run = { mode: '3d' as const, startedAt: S, questionCount: 144, storedAnswers: [] };
    const body = {
      submissionId: UUID,
      endedAt: new Date(S + 60_000).toISOString(),
      activeMs: 60_000,
      coins: 0,
      distance: 0,
      answers: [],
      endReason: 'ended' as const,
    };
    expect(checkRunPlausibility(run, body, S + 25 * H + 1)).toEqual({
      ok: false,
      reason: 'tooLate',
    });
  });
});

describe('applyPurchase', () => {
  const funded = (balance: number): WalletState => ({ ...emptyWallet(), balance });
  const req = (over: Record<string, unknown> = {}) => ({
    itemId: 'hat:crown',
    price: 2000,
    requestId: 'req-1',
    at: S,
    ...over,
  });

  it('[017:AC-10.2] debits the price, records the item and one ledger row', () => {
    const res = applyPurchase(deepFreeze(funded(2500)), req());
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.replayed).toBe(false);
    expect(res.state.balance).toBe(500);
    expect(res.state.owned).toHaveLength(1);
    expect(res.state.owned[0]).toMatchObject({
      itemId: 'hat:crown',
      source: 'purchase',
      price: 2000,
      requestId: 'req-1',
    });
    expect(res.state.pending).toHaveLength(1);
    expect(res.state.pending[0]).toMatchObject({
      kind: 'purchase',
      amount: -2000,
      balanceAfter: 500,
      itemId: 'hat:crown',
      runId: null,
    });
    expect(typeof res.state.pending[0]?.id).toBe('string');
  });
  it('[017:AC-10.2] a balance exactly equal to the price buys the item and leaves 0', () => {
    const res = applyPurchase(funded(2000), req());
    expect(res.ok && res.state.balance).toBe(0);
  });
  it('[017:AC-10.8] the same requestId again is a replay: success, no second debit', () => {
    const first = applyPurchase(funded(5000), req());
    if (!first.ok) throw new Error('expected success');
    const again = applyPurchase(deepFreeze(first.state), req());
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    expect(again.replayed).toBe(true);
    expect(again.state.balance).toBe(3000);
    expect(again.state.owned).toHaveLength(1);
    expect(again.state.pending).toHaveLength(1);
  });
  it('[017:AC-10.6] owning the item through another request is refused with ALREADY_OWNED', () => {
    const first = applyPurchase(funded(5000), req());
    if (!first.ok) throw new Error('expected success');
    const other = applyPurchase(first.state, req({ requestId: 'req-2' }));
    expect(other).toEqual({ ok: false, reason: 'ALREADY_OWNED', balance: 3000 });
  });
  it('[017:AC-10.6] a conversion gift counts as owned', () => {
    const gifted = applyConversionGifts(funded(5000), { itemIds: ['hat:crown'], at: S });
    expect(applyPurchase(gifted, req())).toMatchObject({ ok: false, reason: 'ALREADY_OWNED' });
  });
  it('[017:AC-10.5] [017:AC-8.1] not enough xu is refused with the current balance and never goes negative', () => {
    const res = applyPurchase(deepFreeze(funded(1999)), req());
    expect(res).toEqual({ ok: false, reason: 'INSUFFICIENT_COINS', balance: 1999 });
    expect(applyPurchase(funded(0), req())).toMatchObject({
      ok: false,
      reason: 'INSUFFICIENT_COINS',
    });
  });
});

describe('applyConversionGifts', () => {
  it('[017:AC-11.1] adds each missing item as a conversion without touching xu or the ledger', () => {
    const start: WalletState = { ...emptyWallet(), balance: 70 };
    const once = applyConversionGifts(deepFreeze(start), {
      itemIds: ['hat:cap', 'shoes:boots'],
      at: S,
    });
    expect(once.balance).toBe(70);
    expect(once.pending).toEqual([]);
    expect(once.owned.map((o) => o.itemId)).toEqual(['hat:cap', 'shoes:boots']);
    expect(once.owned[0]).toMatchObject({ source: 'conversion', price: null, requestId: null });
  });
  it('[017:AC-11.1] an item is owned at most once, also across repeated gifts and duplicates in the request', () => {
    const once = applyConversionGifts(emptyWallet(), { itemIds: ['hat:cap', 'hat:cap'], at: S });
    expect(once.owned).toHaveLength(1);
    const twice = applyConversionGifts(once, { itemIds: ['hat:cap', 'top:shirt'], at: S + 1 });
    expect(twice.owned.map((o) => o.itemId)).toEqual(['hat:cap', 'top:shirt']);
    expect(twice.owned[0]).toBe(once.owned[0]);
  });
});

/* ------------------------------------------------------------------------------------------------------------------
 * Property-style loops (seeded). A small model of the API drives the pure transitions: start / accept / settle (with
 * repeats and "crashes" between the wallet write and the run write) / prune (fresh and stale-keep, clock offsets < 1 h)
 * / purchase / gift. After every step the invariants of data-model §3 are asserted.
 * ---------------------------------------------------------------------------------------------------------------- */

type SimRun = {
  id: string;
  startedAt: number;
  status: 'active' | 'settling' | 'ended' | 'abandoned';
  result?: { raw: number; day: string; kind: 'run3d' | 'simple'; distance: number | null };
};
type Ledger = {
  id: string;
  amount: number;
  kind: string;
  itemId: string | null;
  runId: string | null;
};

const ITEMS = [
  'hat:cap',
  'hat:crown',
  'top:shirt',
  'bottom:pants',
  'accessory:wings',
  'shoes:boots',
];
const PRICES = [100, 150, 200, 250, 500, 1000];

const simCache = new Map<string, ReturnType<typeof simulateUncached>>();
function simulate(seed: number, steps: number) {
  const key = `${seed}:${steps}`;
  if (!simCache.has(key)) simCache.set(key, simulateUncached(seed, steps));
  return simCache.get(key)!;
}

function simulateUncached(seed: number, steps: number) {
  const rnd = mulberry32(seed);
  const int = (n: number) => Math.floor(rnd() * n);
  let state: WalletState = emptyWallet();
  let now = S;
  let nextRun = 0;
  const runs = new Map<string, SimRun>();
  const starts: number[] = [];
  const ledger: Ledger[] = [];
  const creditedByDay: Record<string, number> = {};
  const applied: Record<string, number> = {};
  const outcomes: Record<string, unknown> = {};
  const appliedIndex: Record<string, number> = {};
  let appliedTotal = 0;
  const stats = {
    starts: 0,
    refusedStarts: 0,
    accepted: 0,
    abandoned: 0,
    repeats: 0,
    crashes: 0,
    bought: 0,
    replays: 0,
    refusedBuys: 0,
    stalePrunes: 0,
  };

  const drain = () => {
    for (const row of state.pending) {
      if (!ledger.some((l) => l.id === row.id)) {
        ledger.push({
          id: row.id,
          amount: row.amount,
          kind: row.kind,
          itemId: row.itemId,
          runId: row.runId,
        });
      }
    }
    if (state.pending.length) state = { ...state, pending: [] };
  };
  const settlingIds = () =>
    [...runs.values()].filter((r) => r.status === 'settling').map((r) => r.id);

  const doStart = (at: number) => {
    const runId = `run${nextRun++}`;
    const res = applyRunStart(deepFreeze(state), { runId, startedAt: at, level: 1 });
    if (res.ok) {
      state = res.state;
      runs.set(runId, { id: runId, startedAt: at, status: 'active' });
      starts.push(at);
      stats.starts++;
    } else {
      stats.refusedStarts++;
      expect(res.reason).toBe('RATE_LIMITED');
    }
  };
  const pickRun = (status: SimRun['status']) => {
    const list = [...runs.values()].filter((r) => r.status === status);
    return list.length ? list[int(list.length)] : undefined;
  };
  const accept = (run: SimRun, at: number) => {
    if (at - run.startedAt > GAME_RULES.acceptanceWindowMs) {
      run.status = 'abandoned';
      stats.abandoned++;
      return false;
    }
    run.status = 'settling';
    run.result = {
      raw: int(401),
      day: vnDayKey(at),
      kind: rnd() < 0.5 ? 'run3d' : 'simple',
      distance: rnd() < 0.5 ? int(3000) : null,
    };
    stats.accepted++;
    return true;
  };
  const settleOnce = (run: SimRun, at: number) => {
    const result = run.result!;
    const before = state;
    const res = applyRunCredit(deepFreeze(state), {
      runId: run.id,
      kind: result.kind,
      at,
      raw: result.raw,
      day: result.day,
      distance: result.distance,
    });
    state = res.state;
    drain();
    const wasOpen = before.openRuns.some((e) => e.runId === run.id);
    if (wasOpen) {
      applied[run.id] = (applied[run.id] ?? 0) + 1;
      const earned = creditedByDay[result.day] ?? 0;
      const expected = Math.min(result.raw, Math.max(0, GAME_RULES.dailyCap - earned));
      expect(res.outcome, `${run.id} outcome`).toEqual({
        raw: result.raw,
        credited: expected,
        capped: expected < result.raw,
        newRecord: res.outcome?.newRecord ?? false,
      });
      creditedByDay[result.day] = earned + expected;
      outcomes[run.id] = res.outcome;
      appliedIndex[run.id] = appliedTotal++;
    } else {
      stats.repeats++;
      // `recent` keeps the last 20 credits; older outcomes are rebuilt from the ledger by the service (data-model §3)
      if (appliedTotal - (appliedIndex[run.id] ?? 0) <= 20) {
        expect(res.outcome, `${run.id} replay outcome`).toEqual(outcomes[run.id]);
      }
    }
    return res;
  };
  const prune = (p: number, keep: string[]) => {
    state = pruneOpenRuns(deepFreeze(state), { cutoff: p - GAME_RULES.pruneAgeMs, keep });
  };

  const check = () => {
    expect(state.balance).toBeGreaterThanOrEqual(0); // invariant 1
    expect(ledger.reduce((s, l) => s + l.amount, 0)).toBe(state.balance); // invariant 2
    const perRun = new Map<string, number>();
    for (const l of ledger) if (l.runId) perRun.set(l.runId, (perRun.get(l.runId) ?? 0) + 1);
    for (const n of perRun.values()) expect(n).toBeLessThanOrEqual(1); // invariant 3 (ledger)
    for (const n of Object.values(applied)) expect(n).toBeLessThanOrEqual(1);
    for (const total of Object.values(creditedByDay))
      expect(total).toBeLessThanOrEqual(GAME_RULES.dailyCap); // 4
    const ids = state.owned.map((o) => o.itemId);
    expect(new Set(ids).size).toBe(ids.length); // 5
    const debits =
      0 - ledger.filter((l) => l.kind === 'purchase').reduce((s, l) => s + l.amount, 0);
    const prices = state.owned
      .filter((o) => o.source === 'purchase')
      .reduce((s, o) => s + (o.price ?? 0), 0);
    expect(debits).toBe(prices);
    expect(state.startTimes.filter((t) => t >= now - H).length).toBeLessThanOrEqual(
      GAME_RULES.startsPerWindow,
    ); // 8
    for (const run of runs.values()) {
      // 3 + 10: an accepted run is either still in openRuns or already credited exactly once
      if (run.status === 'settling' && !applied[run.id]) {
        expect(
          state.openRuns.some((e) => e.runId === run.id),
          `${run.id} lost while settling`,
        ).toBe(true);
      }
    }
    for (const e of state.openRuns) {
      // invariant 9: the openRuns entry and the run document share one startedAt, startTimes holds it too
      expect(e.startedAt).toBe(runs.get(e.runId)?.startedAt);
    }
  };

  for (let step = 0; step < steps; step++) {
    now += int(40 * MIN);
    const dice = rnd();
    if (dice < 0.005) {
      // burst of starts: the hourly limit must hold and openRuns stays bounded
      for (let k = 0; k < 130; k++) {
        now += 100;
        doStart(now);
      }
    } else if (dice < 0.3) {
      doStart(now);
    } else if (dice < 0.5) {
      const run = pickRun('active');
      if (run) {
        const staleKeep = settlingIds(); // read BEFORE the acceptance
        const p = now + int(H); // prune clock read before/around the acceptance, offset < 1 h
        const ok = accept(run, now);
        if (rnd() < 0.5) {
          stats.stalePrunes++;
          prune(p, staleKeep);
          void ok;
        }
      }
    } else if (dice < 0.75) {
      const run = pickRun('settling');
      if (run) {
        const times = 1 + int(5);
        if (rnd() < 0.25) {
          stats.crashes++;
          settleOnce(run, now); // wallet written, run write lost: stays settling
        } else {
          for (let k = 0; k < times; k++) settleOnce(run, now + k);
          run.status = 'ended';
        }
      }
    } else if (dice < 0.85) {
      prune(now, settlingIds()); // settleStuck: fresh keep, fresh clock
      const cutoff = now - GAME_RULES.pruneAgeMs;
      const settling = new Set(settlingIds());
      for (const e of state.openRuns)
        expect(e.startedAt >= cutoff || settling.has(e.runId)).toBe(true);
      const recentStarts = starts.filter((t) => t >= cutoff).length;
      expect(state.openRuns.length).toBeLessThanOrEqual(recentStarts + settling.size); // size bound
    } else if (dice < 0.95) {
      const k = int(ITEMS.length);
      const itemId = ITEMS[k]!;
      const price = PRICES[int(PRICES.length)]!;
      const requestId = `req-${itemId}-${price}`;
      const res = applyPurchase(deepFreeze(state), { itemId, price, requestId, at: now });
      if (res.ok) {
        if (res.replayed) stats.replays++;
        else stats.bought++;
        state = res.state;
        drain();
      } else {
        stats.refusedBuys++;
        expect(['ALREADY_OWNED', 'INSUFFICIENT_COINS']).toContain(res.reason);
        expect(res.balance).toBe(state.balance);
      }
    } else {
      const ids = [ITEMS[int(ITEMS.length)]!, ITEMS[int(ITEMS.length)]!];
      state = applyConversionGifts(deepFreeze(state), { itemIds: ids, at: now });
    }
    check();
  }

  // finally every accepted run is settled (retry until done) and credited exactly once
  for (const run of runs.values()) {
    if (run.status === 'settling') {
      settleOnce(run, now);
      settleOnce(run, now);
      run.status = 'ended';
    }
  }
  check();
  for (const run of runs.values()) {
    if (run.result) expect(applied[run.id], `${run.id} credited exactly once`).toBe(1);
  }
  return { state, stats, creditedByDay };
}

describe('property loops over seeded random sequences', () => {
  const seeds = Array.from({ length: 24 }, (_, i) => 1000 + i * 7919);
  const LOOP_TIMEOUT = 120_000;

  it(
    '[017:AC-7.1] [017:AC-7.2] [017:AC-8.1] [017:AC-10.2] [017:AC-10.8] [017:NFR-4] invariants 1–10 hold after every step of 24 seeded sequences',
    () => {
      const total = {
        starts: 0,
        refusedStarts: 0,
        accepted: 0,
        abandoned: 0,
        repeats: 0,
        crashes: 0,
        bought: 0,
        replays: 0,
        refusedBuys: 0,
        stalePrunes: 0,
      };
      for (const seed of seeds) {
        const { stats } = simulate(seed, 400);
        for (const k of Object.keys(total) as (keyof typeof total)[]) total[k] += stats[k];
      }
      // the generator really exercises every branch (otherwise the loop proves nothing)
      expect(total.starts).toBeGreaterThan(500);
      expect(total.refusedStarts).toBeGreaterThan(0); // AC-7.10 limit reached by the bursts
      expect(total.accepted).toBeGreaterThan(200);
      expect(total.repeats).toBeGreaterThan(100); // repeated / interleaved credits
      expect(total.crashes).toBeGreaterThan(20); // crash between wallet write and run write
      expect(total.stalePrunes).toBeGreaterThan(100); // accept ‖ prune with clock offsets < 1 h
      expect(total.bought).toBeGreaterThan(20);
      expect(total.replays + total.refusedBuys).toBeGreaterThan(20);
    },
    LOOP_TIMEOUT,
  );

  it(
    '[017:AC-7.2] [017:NFR-4] per-day totals reach the 300 xu cap in some sequences and never pass it',
    () => {
      let reached = 0;
      for (const seed of seeds) {
        const { creditedByDay } = simulate(seed, 400);
        for (const total of Object.values(creditedByDay)) {
          expect(total).toBeLessThanOrEqual(300);
          if (total === 300) reached++;
        }
      }
      expect(reached).toBeGreaterThan(0);
    },
    LOOP_TIMEOUT,
  );

  it('[017:NFR-4] simulations are deterministic for a seed', () => {
    const a = simulate(4242, 150);
    const b = simulate(4242, 150);
    expect(a.state).toEqual(b.state);
  });
});

describe('applyQuizBet / applyQuizSettle (018, AC-4.3, AC-4.6, AC-10.2, AC-12.1, AC-12.3)', () => {
  const funded = (balance: number): WalletState => ({ ...emptyWallet(), balance });
  const bet = (over: Record<string, unknown> = {}) => ({
    roundId: 'r1',
    requestId: 'req-1',
    bet: 100,
    at: S,
    ...over,
  });

  it('[018:AC-4.3] [018:AC-12.1] debits the bet, opens the round and adds one quizBet ledger row', () => {
    const res = applyQuizBet(deepFreeze(funded(500)), bet());
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res).toMatchObject({ roundId: 'r1', replayed: false });
    expect(res.state.balance).toBe(400);
    expect(res.state.quiz).toEqual({ roundId: 'r1', requestId: 'req-1', bet: 100 });
    expect(res.state.pending).toEqual([
      {
        id: 'quizbet:r1',
        at: S,
        kind: 'quizBet',
        amount: -100,
        balanceAfter: 400,
        runId: 'r1',
        itemId: null,
      },
    ]);
  });

  it('[018:AC-3.1] the whole balance may be bet', () => {
    const res = applyQuizBet(funded(100), bet());
    expect(res.ok && res.state.balance).toBe(0);
  });

  it('[018:AC-4.4] [018:AC-12.3] more than the balance is refused and never goes negative', () => {
    expect(applyQuizBet(deepFreeze(funded(99)), bet())).toEqual({
      ok: false,
      reason: 'INSUFFICIENT_COINS',
      balance: 99,
    });
  });

  it('[018:AC-3.4] a bet under the minimum or not an integer is refused', () => {
    expect(applyQuizBet(funded(500), bet({ bet: 9 }))).toMatchObject({
      ok: false,
      reason: 'INVALID_BET',
    });
    expect(applyQuizBet(funded(500), bet({ bet: 12.5 }))).toMatchObject({
      ok: false,
      reason: 'INVALID_BET',
    });
  });

  it('[018:AC-4.6] the same request id again is a replay of the same round: no second debit', () => {
    const first = applyQuizBet(funded(500), bet());
    if (!first.ok) throw new Error('expected success');
    const again = applyQuizBet(deepFreeze(first.state), bet({ roundId: 'r2' }));
    expect(again).toMatchObject({ ok: true, roundId: 'r1', replayed: true });
    expect(again.ok && again.state).toBe(first.state);
  });

  it('[018:AC-4.6] the same request id after the round ended is still a replay (no new round)', () => {
    const first = applyQuizBet(funded(500), bet());
    if (!first.ok) throw new Error('expected success');
    const settled = applyQuizSettle(first.state, { roundId: 'r1', payout: 0, at: S + 1000 }).state;
    expect(applyQuizBet(settled, bet({ roundId: 'r9' }))).toMatchObject({
      ok: true,
      roundId: 'r1',
      replayed: true,
    });
  });

  it('[018:AC-11.7] [018:AC-4.6] another request while a round is open is refused with that round', () => {
    const first = applyQuizBet(funded(500), bet());
    if (!first.ok) throw new Error('expected success');
    expect(applyQuizBet(first.state, bet({ roundId: 'r2', requestId: 'req-2' }))).toEqual({
      ok: false,
      reason: 'ROUND_OPEN',
      balance: 400,
      roundId: 'r1',
    });
  });

  it('[018:AC-10.2] [018:AC-12.1] a win credits 3 × bet exactly once with one quizWin row', () => {
    const first = applyQuizBet(funded(500), bet());
    if (!first.ok) throw new Error('expected success');
    const win = applyQuizSettle(deepFreeze(first.state), { roundId: 'r1', payout: 300, at: S + 5 });
    expect(win.settled).toBe(true);
    expect(win.state.balance).toBe(700);
    expect(win.state.quiz).toBeNull();
    expect(win.state.pending.at(-1)).toEqual({
      id: 'quizwin:r1',
      at: S + 5,
      kind: 'quizWin',
      amount: 300,
      balanceAfter: 700,
      runId: 'r1',
      itemId: null,
    });
    const again = applyQuizSettle(win.state, { roundId: 'r1', payout: 300, at: S + 9 });
    expect(again.settled).toBe(false);
    expect(again.state).toBe(win.state);
  });

  it('[018:AC-10.1] [018:AC-12.1] a loss closes the round without any row or refund', () => {
    const first = applyQuizBet(funded(500), bet());
    if (!first.ok) throw new Error('expected success');
    const lost = applyQuizSettle(first.state, { roundId: 'r1', payout: 0, at: S + 5 });
    expect(lost.settled).toBe(true);
    expect(lost.state.balance).toBe(400);
    expect(lost.state.quiz).toBeNull();
    expect(lost.state.pending).toHaveLength(1);
  });

  it('[018:AC-12.3] a wallet without quiz fields (017 documents) reads as no open round', () => {
    const res = applyQuizBet(funded(50), bet({ bet: 10 }));
    expect(res.ok).toBe(true);
    expect(applyQuizSettle(funded(50), { roundId: 'x', payout: 30, at: S }).settled).toBe(false);
  });

  it('[018:AC-12.3] interleaved with purchases the balance is never negative and adds up', () => {
    const rand = mulberry32(1804);
    let state = funded(1000);
    let expected = 1000;
    let n = 0;
    for (let k = 0; k < 400; k += 1) {
      const r = rand();
      if (r < 0.4) {
        const amount = 10 + Math.floor(rand() * 400);
        const res = applyQuizBet(state, {
          roundId: `r${n}`,
          requestId: `q${n}`,
          bet: amount,
          at: S + k,
        });
        n += 1;
        if (res.ok && !res.replayed) {
          state = res.state;
          expected -= amount;
        }
      } else if (r < 0.7 && state.quiz) {
        const payout = rand() < 0.5 ? state.quiz.bet * 3 : 0;
        state = applyQuizSettle(state, { roundId: state.quiz.roundId, payout, at: S + k }).state;
        expected += payout;
      } else {
        const price = 10 + Math.floor(rand() * 300);
        const res = applyPurchase(state, {
          itemId: `i${k}`,
          price,
          requestId: `p${k}`,
          at: S + k,
        });
        if (res.ok) {
          state = res.state;
          expected -= price;
        }
      }
      expect(state.balance).toBeGreaterThanOrEqual(0);
      expect(state.balance).toBe(expected);
    }
  });
});
