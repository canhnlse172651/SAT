import { z } from 'zod';
import { hskBandSchema } from './hsk.js';
import { formatNumber } from './numbers.js';
import { QUIZ_RULES } from './quiz.js';

/*
 * Feature 017 — game rules, DTO schemas, messages and the pure money / plausibility rules.
 *
 * SERVER-ONLY: `checkRunPlausibility`, `isTooFast`, `WalletState` and the wallet transitions (`applyRunStart`,
 * `applyRunCredit`, `applyPurchase`, `applyConversionGifts`, `pruneOpenRuns`) are anti-fraud / money rules. They live
 * here only so that they are foundation code with unit tests. The web bundle must never import them.
 *
 * Conventions: every time is epoch milliseconds, ids are strings, transitions are pure (no clock, no randomness, no
 * input mutation) and work on a Mongoose-free `WalletState` that the API maps from / to its document.
 */

const H = 3_600_000;

/** Constants of data-model §1 — rules, not configuration. */
export const GAME_RULES = {
  lives: 3,
  hitGraceMs: 2000,
  xuPerCoin: 1,
  xuPerCorrect: 5,
  dailyCap: 300,
  maxCoinsPerSecond: 2,
  maxActiveMs: 60 * 60_000,
  minAnswerGapMs: 1500,
  firstBannerMs: 10_000,
  nextBannerMs: 20_000,
  gatesAfterBannerMs: 5000,
  minWordsPerLevel: 10,
  simpleQuestions: 10,
  startsPerWindow: 120,
  startWindowMs: 60 * 60_000,
  offlineRetentionMs: 24 * H,
  acceptanceWindowMs: 25 * H,
  pruneAgeMs: 26 * H,
  historyRows: 100,
  baseSpeed: 8,
  maxSpeedFactor: 2,
  rampMs: 180_000,
  priceMin: 10,
  priceMax: 100_000,
} as const;

export const GAME_ERROR_CODES = {
  NOT_ENOUGH_WORDS: 'NOT_ENOUGH_WORDS',
  RUN_REJECTED: 'RUN_REJECTED',
  INSUFFICIENT_COINS: 'INSUFFICIENT_COINS',
  ALREADY_OWNED: 'ALREADY_OWNED',
  PRICE_CHANGED: 'PRICE_CHANGED',
} as const;
export type GameErrorCode = (typeof GAME_ERROR_CODES)[keyof typeof GAME_ERROR_CODES];

const formatXu = (n: number): string => `${formatNumber(n)} xu`;

/** Exact spec wording (AC-1.5, AC-7.x, AC-8.x, AC-10.x). */
export const GAME_MESSAGES = {
  cardName: 'Trò chơi',
  cardDescription: 'Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu.',
  notRecorded: 'Không ghi nhận được kết quả lượt chơi này.',
  saveFailed: 'Chưa lưu được kết quả. Đang thử lại…',
  tooManyStarts: 'Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.',
  insufficientCoins: 'Bạn không đủ xu để mua món này.',
  alreadyOwned: 'Bạn đã sở hữu món này.',
  credited: (credited: number): string => `Được cộng: ${credited} xu`,
  creditedCapped: (credited: number, cap: number): string =>
    `Được cộng: ${credited} xu (đã đạt giới hạn ${cap} xu hôm nay)`,
  dailyCapReached: (cap: number): string =>
    `Bạn đã nhận đủ ${cap} xu hôm nay. Bạn vẫn có thể chơi để luyện tập.`,
  balance: (balance: number): string => formatXu(balance),
  purchased: (itemName: string): string => `Đã mua ${itemName}.`,
} as const;

/* ------------------------------------------------------------------------------------------------------------------
 * Schemas (loose numeric bounds on purpose: implausible values reach `checkRunPlausibility` and get 422, not 400)
 * ---------------------------------------------------------------------------------------------------------------- */

const nonNegInt = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const variantSchema = z.enum(['listen', 'meaning']);
const questionTypeSchema = z.enum(['meaningToHanzi', 'hanziToPinyin', 'listenToHanzi']);
const nullableString = z.string().nullable();

export const gameModeSchema = z.enum(['3d', 'simple']);
export type GameMode = z.infer<typeof gameModeSchema>;

export const startRunRequestSchema = z
  .object({ mode: gameModeSchema, level: hskBandSchema, sound: z.boolean() })
  .strict();
export type StartRunRequest = z.infer<typeof startRunRequestSchema>;

export const runResultRequestSchema = z
  .object({
    submissionId: z.uuid(),
    endedAt: z.iso.datetime({ offset: true }),
    activeMs: nonNegInt,
    coins: nonNegInt,
    distance: nonNegInt.nullable(),
    endReason: z.enum(['lives', 'ended', 'slowSwitch', 'simpleDone']),
    answers: z
      .array(
        z
          .object({
            i: nonNegInt.max(1000),
            choice: z.number().int().min(0).max(2),
            variant: variantSchema.optional(),
          })
          .strict(),
      )
      .max(1000),
  })
  .strict();
export type RunResultRequest = z.infer<typeof runResultRequestSchema>;

export const answerRequestSchema = z
  .object({
    i: nonNegInt.max(1000),
    choice: z.number().int().min(0).max(2),
    variant: variantSchema.optional(),
    answerId: z.uuid(),
  })
  .strict();
export type AnswerRequest = z.infer<typeof answerRequestSchema>;

/** Simple-mode question as sent at start: nothing identifies the correct option (AC-12.8). */
export const simpleQuestionSchema = z
  .object({
    i: z.number().int().min(0).max(9),
    type: questionTypeSchema,
    prompt: z
      .object({ meaning: nullableString, hanzi: nullableString, audioUrl: nullableString })
      .strict(),
    options: z.array(z.string()).length(3),
  })
  .strict();
export type SimpleQuestion = z.infer<typeof simpleQuestionSchema>;

const wordSchema = z.object({
  hanzi: z.string(),
  pinyin: z.string(),
  meaning: z.string(),
  audioUrl: nullableString,
});

/** 3D-mode question (instant offline gate feedback). */
export const gameQuestionSchema = z.object({
  i: nonNegInt,
  type: questionTypeSchema,
  options: z.array(z.object({ hanzi: z.string(), pinyin: z.string() })).length(3),
  correct: z.number().int().min(0).max(2),
  word: wordSchema,
});
export type GameQuestion = z.infer<typeof gameQuestionSchema>;

export const answerGradedSchema = z.object({
  i: nonNegInt,
  correct: z.boolean(),
  correctIndex: z.number().int().min(0).max(2),
  word: wordSchema,
});
export type AnswerGraded = z.infer<typeof answerGradedSchema>;

export const walletSummarySchema = z.object({
  balance: nonNegInt,
  earnedToday: nonNegInt.max(GAME_RULES.dailyCap),
  dailyCap: z.literal(GAME_RULES.dailyCap),
  best: nonNegInt.nullable(),
});
export type WalletSummary = z.infer<typeof walletSummarySchema>;

export const gameHomeSchema = z.object({
  wallet: walletSummarySchema,
  levels: z
    .array(z.object({ level: hskBandSchema, published: nonNegInt, playable: z.boolean() }))
    .length(7),
  lastLevel: hskBandSchema.nullable(),
  figure: z.string().nullable(),
});
export type GameHome = z.infer<typeof gameHomeSchema>;

export const runStartedSchema = z.object({
  runId: z.string(),
  mode: gameModeSchema,
  level: hskBandSchema,
  seed: z.number().int().min(0).max(4_294_967_295),
  startedAt: z.iso.datetime({ offset: true }),
  questions: z.array(z.union([gameQuestionSchema, simpleQuestionSchema])).max(144),
});
export type RunStarted = z.infer<typeof runStartedSchema>;

export const runOutcomeSchema = z.object({
  coins: nonNegInt,
  bonus: nonNegInt,
  correct: nonNegInt,
  asked: nonNegInt,
  raw: nonNegInt,
  credited: nonNegInt,
  capped: z.boolean(),
  distance: nonNegInt.nullable().optional(),
  newRecord: z.boolean(),
  wallet: walletSummarySchema,
  replayed: z.boolean(),
});
export type RunOutcome = z.infer<typeof runOutcomeSchema>;

export const coinTransactionSchema = z.object({
  at: z.iso.datetime({ offset: true }),
  kind: z.enum([
    'run3d',
    'simple',
    'purchase',
    'quizBet',
    'quizWin',
    'luckyBuy',
    'luckyWin',
    'mission',
    'missionBonus',
    'offering',
  ]),
  amount: z.number().int(),
  balanceAfter: nonNegInt,
  itemId: z.string().nullable(),
});
export type CoinTransactionDto = z.infer<typeof coinTransactionSchema>;

/** `GET /api/game/transactions` — "Lịch sử xu", at most 100 rows newest first (AC-8.4). */
export const coinHistorySchema = z.object({ items: z.array(coinTransactionSchema).max(100) });

/* ------------------------------------------------------------------------------------------------------------------
 * Helpers used by both sides
 * ---------------------------------------------------------------------------------------------------------------- */

const VN_OFFSET_MS = 7 * H;

/** Vietnam calendar day (UTC+7) of an instant, 'YYYY-MM-DD' (AC-7.2). */
export function vnDayKey(at: number | Date): string {
  const ms = typeof at === 'number' ? at : at.getTime();
  return new Date(ms + VN_OFFSET_MS).toISOString().slice(0, 10);
}

/** Xu actually credited: the raw amount limited to what is left of the day cap (AC-7.2 – AC-7.4). */
export function capCredit(raw: number, earnedToday: number): number {
  return Math.min(raw, Math.max(0, GAME_RULES.dailyCap - earnedToday));
}

export function runEarnings(
  coins: number,
  correct: number,
): { coins: number; bonus: number; raw: number } {
  const bonus = correct * GAME_RULES.xuPerCorrect;
  return { coins, bonus, raw: coins * GAME_RULES.xuPerCoin + bonus };
}

/** Gates a 3D run can have passed: the first after 15 s, then one per 25 s (data-model §1). */
export function maxQuestions3d(activeMs: number): number {
  const first = GAME_RULES.firstBannerMs + GAME_RULES.gatesAfterBannerMs;
  const step = GAME_RULES.nextBannerMs + GAME_RULES.gatesAfterBannerMs;
  return activeMs < first ? 0 : 1 + Math.floor((activeMs - first) / step);
}

export function maxCoins(activeMs: number): number {
  return Math.floor((GAME_RULES.maxCoinsPerSecond * activeMs) / 1000);
}

/** Furthest distance (m) of the speed profile — 8 m/s ramping linearly to 16 m/s over 180 s — plus 1 % tolerance. */
export function maxDistance(activeMs: number): number {
  const { baseSpeed, maxSpeedFactor, rampMs } = GAME_RULES;
  const t = activeMs / 1000;
  const ramp = rampMs / 1000;
  const slope = (baseSpeed * (maxSpeedFactor - 1)) / ramp;
  const exact =
    t <= ramp
      ? baseSpeed * t + (slope * t * t) / 2
      : baseSpeed * ramp + (slope * ramp * ramp) / 2 + baseSpeed * maxSpeedFactor * (t - ramp);
  return exact * 1.01;
}

/* ------------------------------------------------------------------------------------------------------------------
 * Server-only: plausibility of a result
 * ---------------------------------------------------------------------------------------------------------------- */

/** An answer arrived under 1.5 s after the previous one (exactly 1,500 ms is valid — AC-7.9). */
export function isTooFast(previousAtMs: number, receivedAtMs: number): boolean {
  return receivedAtMs - previousAtMs < GAME_RULES.minAnswerGapMs;
}

export type PlausibilityReason =
  | 'tooLong'
  | 'tooManyCoins'
  | 'tooFarDistance'
  | 'unknownQuestion'
  | 'duplicateAnswer'
  | 'outOfOrder'
  | 'tooManyQuestions'
  | 'endedInFuture'
  | 'tooLate'
  | 'modeMismatch'
  | 'tooFast';

export type PlausibilityResult = { ok: true } | { ok: false; reason: PlausibilityReason };

export interface PlausibilityRun {
  mode: GameMode;
  startedAt: number;
  questionCount: number;
  storedAnswers: readonly { tooFast: boolean }[];
}

export function checkRunPlausibility(
  run: PlausibilityRun,
  body: RunResultRequest,
  now: number,
): PlausibilityResult {
  const refuse = (reason: PlausibilityReason): PlausibilityResult => ({ ok: false, reason });
  const is3d = run.mode === '3d';

  if (
    is3d
      ? body.distance === null
      : body.answers.length > 0 || body.coins > 0 || body.distance !== null
  ) {
    return refuse('modeMismatch');
  }
  if (now - run.startedAt > GAME_RULES.acceptanceWindowMs) return refuse('tooLate');
  if (body.activeMs > GAME_RULES.maxActiveMs) return refuse('tooLong');
  if (body.activeMs > now - run.startedAt) return refuse('endedInFuture');

  if (is3d) {
    if (body.coins > maxCoins(body.activeMs)) return refuse('tooManyCoins');
    if (body.distance !== null && body.distance > maxDistance(body.activeMs))
      return refuse('tooFarDistance');
    const seen = new Set<number>();
    for (const [position, answer] of body.answers.entries()) {
      if (answer.i >= run.questionCount) return refuse('unknownQuestion');
      if (seen.has(answer.i)) return refuse('duplicateAnswer');
      if (answer.i !== position) return refuse('outOfOrder');
      seen.add(answer.i);
    }
    if (body.answers.length > maxQuestions3d(body.activeMs)) return refuse('tooManyQuestions');
  }

  if (run.storedAnswers.some((a) => a.tooFast)) return refuse('tooFast');
  return { ok: true };
}

/* ------------------------------------------------------------------------------------------------------------------
 * Server-only: wallet state and pure transitions (data-model §3)
 * ---------------------------------------------------------------------------------------------------------------- */

/**
 * `quizBet` / `quizWin`: 018 "AI là triệu phú" (AC-12.1); the label shown comes from the game's current name (AC-12.6).
 * `luckyBuy` / `luckyWin`: 021 Cửa hàng số may mắn (AC-13.1). `mission` / `missionBonus`: 023 rewards (AC-11.1; `itemId` = the
 * mission id). `offering`: 024 "Cúng dường ở chùa" (AC-10.4).
 */
export type CoinTxKind =
  | 'run3d'
  | 'simple'
  | 'purchase'
  | 'quizBet'
  | 'quizWin'
  | 'luckyBuy'
  | 'luckyWin'
  | 'mission'
  | 'missionBonus'
  | 'offering';

export interface CoinTxRow {
  id: string;
  at: number;
  kind: CoinTxKind;
  amount: number;
  balanceAfter: number;
  runId: string | null;
  itemId: string | null;
}

export interface OwnedEntry {
  itemId: string;
  source: 'purchase' | 'conversion';
  at: number;
  price: number | null;
  requestId: string | null;
}

export interface RecentOutcome {
  runId: string;
  credited: number;
  capped: boolean;
  newRecord: boolean;
}

export interface WalletState {
  balance: number;
  days: { day: string; earned: number }[];
  best: number | null;
  lastLevel: z.infer<typeof hskBandSchema> | null;
  owned: OwnedEntry[];
  startTimes: number[];
  openRuns: { runId: string; startedAt: number }[];
  recent: RecentOutcome[];
  pending: CoinTxRow[];
  /** 018: the HV's open round (at most one, AC-4.6); absent on wallets written before 018. */
  quiz?: { roundId: string; requestId: string; bet: number } | null;
  /** 018: the latest bet request ids and their rounds, so a resent confirmation is a replay (AC-4.6). */
  quizBets?: { requestId: string; roundId: string }[];
  /** 021: the tickets of draws not settled yet, per draw day (AC-7.3); absent on wallets written before 021. */
  lucky?: { day: string; numbers: number[]; requests: string[] }[];
  /** 023: claim ids of mission rewards of today and yesterday, so a resent claim is a replay (AC-10.1). */
  missionClaims?: { id: string; day: string }[];
  /** 024: the total offered at the temple (private, AC-9.1) and the latest offering request ids (replays, AC-10.2). */
  offered?: number;
  offerings?: string[];
}

const RECENT_KEEP = 20;

/** Keep the days a still-open run may settle on, and at least today and yesterday. */
function trimDays(state: WalletState, at: number): WalletState {
  let keepFrom = vnDayKey(at - 24 * H);
  for (const entry of state.openRuns) {
    const day = vnDayKey(entry.startedAt);
    if (day < keepFrom) keepFrom = day;
  }
  return { ...state, days: state.days.filter((d) => d.day >= keepFrom) };
}

export function applyRunStart(
  state: WalletState,
  input: { runId: string; startedAt: number; level: z.infer<typeof hskBandSchema> },
): { ok: true; state: WalletState } | { ok: false; reason: 'RATE_LIMITED' } {
  const windowStart = input.startedAt - GAME_RULES.startWindowMs;
  const startTimes = state.startTimes.filter((t) => t >= windowStart);
  if (startTimes.length >= GAME_RULES.startsPerWindow) return { ok: false, reason: 'RATE_LIMITED' };
  const next: WalletState = {
    ...state,
    startTimes: [...startTimes, input.startedAt],
    openRuns: [...state.openRuns, { runId: input.runId, startedAt: input.startedAt }],
    lastLevel: input.level,
  };
  return { ok: true, state: trimDays(next, input.startedAt) };
}

export interface RunCreditInput {
  runId: string;
  kind: 'run3d' | 'simple';
  at: number;
  raw: number;
  day: string;
  distance: number | null;
}

export interface CreditOutcome {
  raw: number;
  credited: number;
  capped: boolean;
  newRecord: boolean;
}

/** Credit a run once: a run that is not in `openRuns` (already credited, pruned or never started) is a no-op. */
export function applyRunCredit(
  state: WalletState,
  input: RunCreditInput,
): { state: WalletState; outcome: CreditOutcome | null } {
  if (!state.openRuns.some((e) => e.runId === input.runId)) {
    const prior = state.recent.find((r) => r.runId === input.runId);
    const outcome = prior
      ? {
          raw: input.raw,
          credited: prior.credited,
          capped: prior.capped,
          newRecord: prior.newRecord,
        }
      : null;
    return { state, outcome };
  }

  const earned = state.days.find((d) => d.day === input.day)?.earned ?? 0;
  const credited = capCredit(input.raw, earned);
  const capped = credited < input.raw;
  const newRecord =
    input.kind === 'run3d' && input.distance !== null && input.distance > (state.best ?? 0);
  const balance = state.balance + credited;

  const days =
    credited > 0
      ? state.days.some((d) => d.day === input.day)
        ? state.days.map((d) =>
            d.day === input.day ? { day: d.day, earned: d.earned + credited } : d,
          )
        : [...state.days, { day: input.day, earned: credited }]
      : state.days;
  const pending =
    credited > 0
      ? [
          ...state.pending,
          {
            id: input.runId,
            at: input.at,
            kind: input.kind,
            amount: credited,
            balanceAfter: balance,
            runId: input.runId,
            itemId: null,
          },
        ]
      : state.pending;

  const next: WalletState = {
    ...state,
    balance,
    days,
    best: newRecord ? input.distance : state.best,
    openRuns: state.openRuns.filter((e) => e.runId !== input.runId),
    recent: [...state.recent, { runId: input.runId, credited, capped, newRecord }].slice(
      -RECENT_KEEP,
    ),
    pending,
  };
  return {
    state: trimDays(next, input.at),
    outcome: { raw: input.raw, credited, capped, newRecord },
  };
}

/** Drop `openRuns` entries older than `cutoff` (strictly) unless their run is in `keep`. */
export function pruneOpenRuns(
  state: WalletState,
  input: { cutoff: number; keep: readonly string[] },
): WalletState {
  return {
    ...state,
    openRuns: state.openRuns.filter(
      (e) => e.startedAt >= input.cutoff || input.keep.includes(e.runId),
    ),
  };
}

export type PurchaseResult =
  | { ok: true; state: WalletState; replayed: boolean }
  | { ok: false; reason: 'ALREADY_OWNED' | 'INSUFFICIENT_COINS'; balance: number };

export function applyPurchase(
  state: WalletState,
  input: { itemId: string; price: number; requestId: string; at: number },
): PurchaseResult {
  if (state.owned.some((o) => o.requestId === input.requestId))
    return { ok: true, state, replayed: true };
  if (state.owned.some((o) => o.itemId === input.itemId)) {
    return { ok: false, reason: 'ALREADY_OWNED', balance: state.balance };
  }
  if (state.balance < input.price)
    return { ok: false, reason: 'INSUFFICIENT_COINS', balance: state.balance };

  const balance = state.balance - input.price;
  const next: WalletState = {
    ...state,
    balance,
    owned: [
      ...state.owned,
      {
        itemId: input.itemId,
        source: 'purchase',
        at: input.at,
        price: input.price,
        requestId: input.requestId,
      },
    ],
    pending: [
      ...state.pending,
      {
        id: `purchase:${input.requestId}`,
        at: input.at,
        kind: 'purchase',
        amount: -input.price,
        balanceAfter: balance,
        runId: null,
        itemId: input.itemId,
      },
    ],
  };
  return { ok: true, state: trimDays(next, input.at), replayed: false };
}

/** Add each item not yet owned as a conversion gift: no xu change, no ledger row (011 AC-19.1). */
export function applyConversionGifts(
  state: WalletState,
  input: { itemIds: readonly string[]; at: number },
): WalletState {
  const owned = [...state.owned];
  for (const itemId of input.itemIds) {
    if (owned.some((o) => o.itemId === itemId)) continue;
    owned.push({ itemId, source: 'conversion', at: input.at, price: null, requestId: null });
  }
  return { ...state, owned };
}

/* ------------------------------------------------------------------------------------------------------------------
 * Server-only: 018 "AI là triệu phú" bets (data: WalletState.quiz / quizBets)
 * ---------------------------------------------------------------------------------------------------------------- */

export type QuizBetResult =
  | { ok: true; state: WalletState; roundId: string; replayed: boolean }
  | { ok: false; reason: 'INSUFFICIENT_COINS' | 'INVALID_BET'; balance: number }
  | { ok: false; reason: 'ROUND_OPEN'; balance: number; roundId: string };

/**
 * Place a bet (018 AC-4.3, AC-4.6): debit `bet` and open `roundId` in the same write. A request id seen before is a
 * replay of its round; another bet while a round is open is refused with that round; never below 0.
 */
export function applyQuizBet(
  state: WalletState,
  input: { roundId: string; requestId: string; bet: number; at: number },
): QuizBetResult {
  const seen =
    state.quiz?.requestId === input.requestId
      ? state.quiz.roundId
      : state.quizBets?.find((b) => b.requestId === input.requestId)?.roundId;
  if (seen) return { ok: true, state, roundId: seen, replayed: true };
  if (state.quiz) {
    return { ok: false, reason: 'ROUND_OPEN', balance: state.balance, roundId: state.quiz.roundId };
  }
  if (!Number.isSafeInteger(input.bet) || input.bet < QUIZ_RULES.minBet) {
    return { ok: false, reason: 'INVALID_BET', balance: state.balance };
  }
  if (state.balance < input.bet) {
    return { ok: false, reason: 'INSUFFICIENT_COINS', balance: state.balance };
  }
  const balance = state.balance - input.bet;
  const next: WalletState = {
    ...state,
    balance,
    quiz: { roundId: input.roundId, requestId: input.requestId, bet: input.bet },
    quizBets: [
      ...(state.quizBets ?? []),
      { requestId: input.requestId, roundId: input.roundId },
    ].slice(-QUIZ_RULES.recentBets),
    pending: [
      ...state.pending,
      {
        id: `quizbet:${input.roundId}`,
        at: input.at,
        kind: 'quizBet',
        amount: -input.bet,
        balanceAfter: balance,
        runId: input.roundId,
        itemId: null,
      },
    ],
  };
  return { ok: true, state: trimDays(next, input.at), roundId: input.roundId, replayed: false };
}

/**
 * Close the open round `roundId` once (018 AC-10.1, AC-10.2): a win credits `payout` with one `quizWin` row, a loss
 * changes no xu. A round that is not the open one (already settled, unknown) is a no-op.
 */
export function applyQuizSettle(
  state: WalletState,
  input: { roundId: string; payout: number; at: number },
): { state: WalletState; settled: boolean } {
  if (state.quiz?.roundId !== input.roundId) return { state, settled: false };
  const balance = state.balance + input.payout;
  const pending =
    input.payout > 0
      ? [
          ...state.pending,
          {
            id: `quizwin:${input.roundId}`,
            at: input.at,
            kind: 'quizWin' as const,
            amount: input.payout,
            balanceAfter: balance,
            runId: input.roundId,
            itemId: null,
          },
        ]
      : state.pending;
  return { state: { ...state, balance, quiz: null, pending }, settled: true };
}
