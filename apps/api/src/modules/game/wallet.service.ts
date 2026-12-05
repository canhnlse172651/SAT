import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  type CoinTransactionDto,
  GAME_RULES,
  HSK_BANDS,
  type CreditOutcome,
  type PurchaseResult,
  type RunCreditInput,
  type WalletState,
  type WalletSummary,
  applyConversionGifts,
  applyLuckyBuy,
  applyLuckySettle,
  applyMissionClaim,
  applyOffering,
  type LuckyBuyResult,
  type LuckySettleResult,
  applyPurchase,
  applyQuizBet,
  applyQuizSettle,
  type QuizBetResult,
  applyRunCredit,
  applyRunStart,
  pruneOpenRuns,
  vnDayKey,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import { casUpdate } from '../../common/persistence/cas.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { AppError } from '../../errors.js';
import {
  COIN_TRANSACTION_MODEL,
  type CoinTransactionDoc,
  GAME_WALLET_MODEL,
  type GameWalletDoc,
} from './wallet.model.js';

/** "Lịch sử xu" shows the newest 100 transactions (AC-8.4). */
const TRANSACTIONS_SHOWN = 100;

const CAS_ATTEMPTS = 8;
/**
 * F1: rounds of `casUpdate` before a write gives up. Inside this process the writes of one wallet are queued, so a lost
 * race only comes from another API process; each further round waits a jittered, doubling pause (≈ 20, 40, 80 ms…).
 */
const CAS_ROUNDS = 5;
const CAS_BACKOFF_MS = 20;
type Level = NonNullable<WalletState['lastLevel']>;

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const casExhausted = (err: unknown) =>
  err instanceof AppError && err.status === 503 && err.code === 'INTERNAL';

type WriteErrorLike = { code?: unknown; err?: { code?: unknown } } | null | undefined;

/**
 * F1: true when a ledger insert failed only because rows were already copied (E11000 — a concurrent flush got there
 * first). `writeErrors` may be an array or a single object, and Mongoose re-creates its entries as plain copies whose
 * code sits in `err.code`; without `writeErrors` the error's own `code` decides.
 */
export function onlyDuplicateKeys(err: unknown): boolean {
  const e = err as { code?: unknown; writeErrors?: WriteErrorLike | WriteErrorLike[] } | null;
  if (!e) return false;
  const list = ([] as WriteErrorLike[]).concat(e.writeErrors ?? []);
  if (list.length === 0) return e.code === 11000;
  return list.every((w) => (w?.code ?? w?.err?.code) === 11000);
}

/** The stored level ('1' … '6', '7-9' — Mongoose keeps it as a string) as an HSK band, or null. */
export const levelOf = (stored: string | number | null | undefined): Level | null =>
  stored == null ? null : (HSK_BANDS.find((b) => String(b) === String(stored)) ?? null);

/** Mongoose-free view of the wallet document for the pure transitions (epoch milliseconds). */
export function toWalletState(doc: GameWalletDoc): WalletState {
  return {
    balance: doc.balance,
    days: doc.days.map((d) => ({ day: d.day, earned: d.earned })),
    best: doc.best,
    lastLevel: levelOf(doc.lastLevel),
    owned: doc.owned.map((o) => ({
      itemId: o.itemId,
      source: o.source,
      at: o.at.getTime(),
      price: o.price,
      requestId: o.requestId,
    })),
    startTimes: doc.startTimes.map((t) => t.getTime()),
    openRuns: doc.openRuns.map((r) => ({ runId: r.runId, startedAt: r.startedAt.getTime() })),
    recent: doc.recent.map((r) => ({
      runId: r.runId,
      credited: r.credited,
      capped: r.capped,
      newRecord: r.newRecord,
    })),
    pending: doc.pending.map((p) => ({
      id: p.id,
      at: p.at.getTime(),
      kind: p.kind,
      amount: p.amount,
      balanceAfter: p.balanceAfter,
      runId: p.runId,
      itemId: p.itemId,
    })),
    quiz: doc.quiz
      ? { roundId: doc.quiz.roundId, requestId: doc.quiz.requestId, bet: doc.quiz.bet }
      : null,
    quizBets: (doc.quizBets ?? []).map((b) => ({ requestId: b.requestId, roundId: b.roundId })),
    lucky: (doc.lucky ?? []).map((r) => ({
      day: r.day,
      numbers: [...r.numbers],
      requests: [...r.requests],
    })),
    missionClaims: (doc.missionClaims ?? []).map((c) => ({ id: c.id, day: c.day })),
    offered: doc.offered ?? 0,
    offerings: [...(doc.offerings ?? [])],
  };
}

/** The `$set` for a transition: every state field, dates restored. */
export function toChanges(state: WalletState): Record<string, unknown> {
  return {
    balance: state.balance,
    days: state.days,
    best: state.best,
    lastLevel: state.lastLevel,
    owned: state.owned.map((o) => ({ ...o, at: new Date(o.at) })),
    startTimes: state.startTimes.map((t) => new Date(t)),
    openRuns: state.openRuns.map((r) => ({ runId: r.runId, startedAt: new Date(r.startedAt) })),
    recent: state.recent,
    pending: state.pending.map((p) => ({ ...p, at: new Date(p.at) })),
    quiz: state.quiz ?? null,
    quizBets: state.quizBets ?? [],
    lucky: state.lucky ?? [],
    missionClaims: state.missionClaims ?? [],
    offered: state.offered ?? 0,
    offerings: state.offerings ?? [],
  };
}

/** Runs before the wallet is read for S22, S24 or "Lịch sử xu" (018: settle a round that ended while the HV was away). */
export type WalletReadHook = (workspaceId: string, userId: string) => Promise<void>;

/** 024: the result of one offering on the wallet. */
export type OfferingOutcome =
  | { ok: true; replayed: boolean; balance: number; offered: number }
  | { ok: false; reason: 'INSUFFICIENT_COINS'; balance: number };

export type StartRunResult = { ok: true } | { ok: false; reason: 'RATE_LIMITED' };

/**
 * 017 wallet (data-model §2-§3, ADR-0009): lazy wallet at 0, every change = read -> pure `@sat/shared` transition ->
 * compare-and-set write (`casUpdate`), then the ledger outbox (`pending`) is copied to `coin_transactions`
 * (duplicate keys ignored) and pulled. Callers pass the workspace and HV explicitly.
 */
@Injectable()
export class WalletService {
  private readonly log = new Logger('game-wallet');
  private readonly readHooks: WalletReadHook[] = [];
  /** F1: the tail of each wallet's queue of writes in this process (removed when the queue is empty). */
  private readonly queues = new Map<string, Promise<void>>();

  constructor(
    @InjectModel(GAME_WALLET_MODEL) private readonly wallets: Model<GameWalletDoc>,
    @InjectModel(COIN_TRANSACTION_MODEL) private readonly ledger: Model<CoinTransactionDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  private scope(workspaceId: string) {
    return scoped(this.wallets, workspaceId);
  }

  private oid(userId: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(userId)) throw notFound();
    return new Types.ObjectId(userId);
  }

  /** The HV's wallet; created at balance 0 on first use (AC-8.1). */
  async ensure(workspaceId: string, userId: string): Promise<GameWalletDoc> {
    const scope = this.scope(workspaceId);
    const filter = { userId: this.oid(userId) };
    const found = await scope.findOne(filter);
    if (found) return found;
    try {
      return (await scope.create({ ...filter, balance: 0 })) as unknown as GameWalletDoc;
    } catch (err) {
      if ((err as { code?: number }).code !== 11000) throw err;
      const raced = await scope.findOne(filter);
      if (!raced) throw err;
      return raced;
    }
  }

  /**
   * F1: run `work` after every earlier write of the same wallet in this process has finished, so parallel requests of
   * one HV do not race their compare-and-set writes (cross-process races are still caught by the version guard).
   */
  private async serial<R>(workspaceId: string, userId: string, work: () => Promise<R>): Promise<R> {
    const key = `${workspaceId}:${userId}`;
    const previous = this.queues.get(key) ?? Promise.resolve();
    const run = previous.then(work);
    const tail = run.then(
      () => undefined,
      () => undefined,
    );
    this.queues.set(key, tail);
    try {
      return await run;
    } finally {
      if (this.queues.get(key) === tail) this.queues.delete(key);
    }
  }

  /** `casUpdate`, repeated after an exhausted round with a jittered, doubling pause (F1). */
  private async cas<R>(
    workspaceId: string,
    userId: string,
    transition: (state: WalletState) => { state: WalletState | null; result: R },
  ): Promise<{ doc: GameWalletDoc; result: R; changed: boolean }> {
    for (let round = 1; ; round += 1) {
      try {
        return await casUpdate<GameWalletDoc, R>(
          this.scope(workspaceId),
          { userId: this.oid(userId) },
          (current) => {
            const out = transition(toWalletState(current));
            return { changes: out.state ? toChanges(out.state) : null, result: out.result };
          },
          { attempts: CAS_ATTEMPTS },
        );
      } catch (err) {
        if (!casExhausted(err) || round >= CAS_ROUNDS) throw err;
        this.log.warn({ action: 'wallet.cas', result: 'retry', round });
        await pause(CAS_BACKOFF_MS * 2 ** (round - 1) * (0.5 + Math.random()));
      }
    }
  }

  /**
   * Run a pure transition under CAS, then flush the ledger outbox when the write added rows. The flush never fails the
   * call: the change is committed, and rows it could not copy stay in the outbox for `flushPending` (F1).
   */
  private async transact<R>(
    workspaceId: string,
    userId: string,
    transition: (state: WalletState) => { state: WalletState | null; result: R },
  ): Promise<R> {
    return this.serial(workspaceId, userId, async () => {
      await this.ensure(workspaceId, userId);
      const { doc, result, changed } = await this.cas(workspaceId, userId, transition);
      if (changed) await this.flush(workspaceId, doc);
      return result;
    });
  }

  /**
   * Copy `pending` rows to `coin_transactions` (idempotent on `_id`: a duplicate key = already copied) and remove them
   * from the wallet. Never throws (F1): on any other failure the rows stay in the outbox and the next flush copies them.
   */
  private async flush(workspaceId: string, wallet: GameWalletDoc): Promise<void> {
    const rows = wallet.pending;
    if (rows.length === 0) return;
    const ws = new Types.ObjectId(workspaceId);
    try {
      try {
        await this.ledger.insertMany(
          rows.map((r) => ({
            _id: r.id,
            workspaceId: ws,
            userId: wallet.userId,
            at: r.at,
            kind: r.kind,
            amount: r.amount,
            balanceAfter: r.balanceAfter,
            runId: r.runId,
            itemId: r.itemId,
          })),
          { ordered: false },
        );
      } catch (err) {
        if (!onlyDuplicateKeys(err)) throw err;
      }
      await this.scope(workspaceId).updateOne(
        { _id: wallet._id },
        {
          $pull: { pending: { id: { $in: rows.map((r) => r.id) } } },
          // A concurrent CAS that read the old `pending` must retry rather than re-add copied rows.
          $inc: { version: 1 },
        },
      );
      this.log.log({ action: 'wallet.flush', result: 'ok', rows: rows.length });
    } catch (err) {
      this.log.error({
        action: 'wallet.flush',
        result: 'error',
        rows: rows.length,
        code: (err as { code?: unknown } | null)?.code ?? null,
      });
    }
  }

  /** 018 AC-10.2, AC-12.4: e.g. a won round credited before S22 / S24 / the history show the balance. */
  beforeRead(hook: WalletReadHook): void {
    this.readHooks.push(hook);
  }

  private async runReadHooks(workspaceId: string, userId: string): Promise<void> {
    for (const hook of this.readHooks) await hook(workspaceId, userId);
  }

  /**
   * Copy rows a crash or a failed flush left in the outbox (call before reading the ledger); queued behind the wallet's
   * writes in this process and never throws for a flush problem (F1).
   */
  async flushPending(workspaceId: string, userId: string): Promise<void> {
    await this.serial(workspaceId, userId, async () =>
      this.flush(workspaceId, await this.ensure(workspaceId, userId)),
    );
  }

  /**
   * "Lịch sử xu" (017 AC-8.4, AC-8.5): the outbox is flushed first so every credit and purchase shows, then the 100
   * newest rows of the HV's own ledger, newest first; a new HV gets an empty list.
   */
  async transactions(workspaceId: string, userId: string): Promise<CoinTransactionDto[]> {
    await this.runReadHooks(workspaceId, userId);
    await this.flushPending(workspaceId, userId);
    const rows = await scoped(this.ledger, workspaceId)
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ at: -1, _id: -1 })
      .limit(TRANSACTIONS_SHOWN)
      .lean<CoinTransactionDoc[]>();
    return rows.map((r) => ({
      at: new Date(r.at).toISOString(),
      kind: r.kind,
      amount: r.amount,
      balanceAfter: r.balanceAfter,
      itemId: r.itemId ?? null,
    }));
  }

  async summary(workspaceId: string, userId: string): Promise<WalletSummary> {
    await this.runReadHooks(workspaceId, userId);
    const doc = await this.ensure(workspaceId, userId);
    const today = vnDayKey(this.clock.now());
    const earned = doc.days.find((d) => d.day === today)?.earned ?? 0;
    return {
      balance: doc.balance,
      earnedToday: Math.min(earned, GAME_RULES.dailyCap),
      dailyCap: GAME_RULES.dailyCap,
      best: doc.best,
    };
  }

  /** `startedAt` is read once by the caller and reused for the run document (data-model §3). */
  async startRun(
    workspaceId: string,
    userId: string,
    input: { runId: string; startedAt: Date; level: Level },
  ): Promise<StartRunResult> {
    const start = (state: WalletState) =>
      applyRunStart(state, {
        runId: input.runId,
        startedAt: input.startedAt.getTime(),
        level: input.level,
      });
    let result: StartRunResult;
    try {
      result = await this.transact<StartRunResult>(workspaceId, userId, (state) => {
        const out = start(state);
        return out.ok
          ? { state: out.state, result: { ok: true } }
          : { state: null, result: { ok: false, reason: out.reason } };
      });
    } catch (err) {
      // F1 (AC-7.10): a start that could not be written because the hour's starts are used up is a 429, not a 503
      if (!casExhausted(err)) throw err;
      const out = start(toWalletState(await this.ensure(workspaceId, userId)));
      if (out.ok) throw err;
      result = { ok: false, reason: out.reason };
    }
    if (!result.ok) this.log.warn({ action: 'wallet.start', result: 'rateLimited' });
    return result;
  }

  /** Credit an accepted run once; `null` = the run is not open (already credited with no memory, pruned, unknown). */
  async creditRun(
    workspaceId: string,
    userId: string,
    input: Omit<RunCreditInput, 'at'> & { at: Date },
  ): Promise<CreditOutcome | null> {
    return this.transact<CreditOutcome | null>(workspaceId, userId, (state) => {
      const out = applyRunCredit(state, { ...input, at: input.at.getTime() });
      return { state: out.state !== state ? out.state : null, result: out.outcome };
    });
  }

  async pruneOpenRuns(
    workspaceId: string,
    userId: string,
    input: { cutoff: Date; keep: readonly string[] },
  ): Promise<void> {
    await this.transact<null>(workspaceId, userId, (state) => {
      const next = pruneOpenRuns(state, { cutoff: input.cutoff.getTime(), keep: input.keep });
      return { state: next.openRuns.length === state.openRuns.length ? null : next, result: null };
    });
  }

  async purchase(
    workspaceId: string,
    userId: string,
    input: { itemId: string; price: number; requestId: string },
  ): Promise<PurchaseResult> {
    const at = this.clock.now().getTime();
    const result = await this.transact<PurchaseResult>(workspaceId, userId, (state) => {
      const out = applyPurchase(state, { ...input, at });
      return { state: out.ok && !out.replayed ? out.state : null, result: out };
    });
    this.log.log({
      action: 'wallet.purchase',
      result: result.ok ? (result.replayed ? 'replayed' : 'ok') : result.reason,
    });
    return result;
  }

  /** 018 AC-4.3, AC-4.6: debit a bet and open its round in one compare-and-set write. */
  async quizBet(
    workspaceId: string,
    userId: string,
    input: { roundId: string; requestId: string; bet: number },
  ): Promise<QuizBetResult> {
    const at = this.clock.now().getTime();
    const result = await this.transact<QuizBetResult>(workspaceId, userId, (state) => {
      const out = applyQuizBet(state, { ...input, at });
      return { state: out.ok && !out.replayed ? out.state : null, result: out };
    });
    this.log.log({
      action: 'wallet.quizBet',
      roundId: result.ok ? result.roundId : input.roundId,
      amount: input.bet,
      result: result.ok ? (result.replayed ? 'replayed' : 'ok') : result.reason,
    });
    return result;
  }

  /** 018 AC-10.1, AC-10.2: close the open round once; a win credits `payout`. */
  async quizSettle(
    workspaceId: string,
    userId: string,
    input: { roundId: string; payout: number; at: Date },
  ): Promise<boolean> {
    const settled = await this.transact<boolean>(workspaceId, userId, (state) => {
      const out = applyQuizSettle(state, { ...input, at: input.at.getTime() });
      return { state: out.settled ? out.state : null, result: out.settled };
    });
    if (settled)
      this.log.log({
        action: 'wallet.quizSettle',
        roundId: input.roundId,
        amount: input.payout,
        result: input.payout > 0 ? 'won' : 'lost',
      });
    return settled;
  }

  /**
   * 021 AC-7.3, AC-8.1 – AC-8.3, AC-8.5: debit the tickets and keep them in the wallet in one compare-and-set write;
   * `at` is when the request was received (the caller checked that `day` is the open draw then).
   */
  async luckyBuy(
    workspaceId: string,
    userId: string,
    input: { day: string; numbers: readonly number[]; requestId: string; at: Date },
  ): Promise<LuckyBuyResult> {
    return this.transact<LuckyBuyResult>(workspaceId, userId, (state) => {
      const out = applyLuckyBuy(state, { ...input, userId, at: input.at.getTime() });
      return { state: out.ok && !out.replayed ? out.state : null, result: out };
    });
  }

  /** 021 AC-11.1 – AC-11.3: settle the HV's tickets of `day` once — only if they are still exactly `expected`. */
  async luckySettle(
    workspaceId: string,
    userId: string,
    input: { day: string; winners: readonly number[]; expected: readonly number[]; at: Date },
  ): Promise<Omit<LuckySettleResult, 'state'>> {
    return this.transact(workspaceId, userId, (state) => {
      const { state: next, ...out } = applyLuckySettle(state, {
        ...input,
        userId,
        at: input.at.getTime(),
      });
      return { state: out.settled ? next : null, result: out };
    });
  }

  /** 021: the HVs of a workspace holding tickets of `day`, with those tickets. */
  async luckyHolders(
    workspaceId: string,
    day: string,
  ): Promise<{ userId: string; numbers: number[] }[]> {
    const docs = await this.scope(workspaceId)
      .find({ 'lucky.day': day })
      .select({ userId: 1, lucky: 1 })
      .lean<Pick<GameWalletDoc, 'userId' | 'lucky'>[]>();
    return docs.map((d) => ({
      userId: String(d.userId),
      numbers: d.lucky.find((r) => r.day === day)?.numbers ?? [],
    }));
  }

  /**
   * 021 draw job (no request context): every workspace + draw day up to `maxDay` still held in some wallet — the
   * system-wide pass reads across workspaces, and each result names its workspace.
   */
  async luckyDue(maxDay: string): Promise<{ workspaceId: string; day: string }[]> {
    const rows = await this.wallets.aggregate<{ _id: { w: Types.ObjectId; d: string } }>([
      { $match: { 'lucky.day': { $lte: maxDay } } },
      { $unwind: '$lucky' },
      { $match: { 'lucky.day': { $lte: maxDay } } },
      { $group: { _id: { w: '$workspaceId', d: '$lucky.day' } } },
      { $sort: { '_id.d': 1 } },
    ]);
    return rows.map((r) => ({ workspaceId: String(r._id.w), day: r._id.d }));
  }

  /** 021: the HV's unsettled tickets per draw day, without creating a wallet (dev checks). */
  async luckyRowsOf(
    workspaceId: string,
    userId: string,
  ): Promise<{ day: string; numbers: number[] }[]> {
    if (!Types.ObjectId.isValid(userId)) return [];
    const doc = await this.scope(workspaceId).findOne({ userId: new Types.ObjectId(userId) });
    return (doc?.lucky ?? []).map((r) => ({ day: r.day, numbers: [...r.numbers] }));
  }

  /**
   * 023 AC-8.1, AC-9.3, AC-10.1, AC-11.2: credit a mission reward once — balance, ledger row and claim id in one
   * compare-and-set write; a known claim id is a replay. The caller checked the day and that the reward is earned.
   */
  async missionClaim(
    workspaceId: string,
    userId: string,
    input: {
      claimId: string;
      day: string;
      kind: 'mission' | 'missionBonus';
      amount: number;
      missionId: string | null;
      at: Date;
    },
  ): Promise<{ replayed: boolean; balance: number }> {
    return this.transact(workspaceId, userId, (state) => {
      const out = applyMissionClaim(state, { ...input, at: input.at.getTime() });
      return {
        state: out.replayed ? null : out.state,
        result: { replayed: out.replayed, balance: out.state.balance },
      };
    });
  }

  /**
   * 024 AC-9.5, AC-10.1, AC-10.2, AC-10.5: one temple offering — debit, private total, request id and ledger row
   * `offering:<userId>:<requestId>` in one compare-and-set write; a known request id is a replay; never below 0.
   */
  async offering(
    workspaceId: string,
    userId: string,
    input: { requestId: string; amount: number; at: Date },
  ): Promise<OfferingOutcome> {
    return this.transact<OfferingOutcome>(workspaceId, userId, (state) => {
      const out = applyOffering(state, {
        id: `offering:${userId}:${input.requestId}`,
        requestId: input.requestId,
        amount: input.amount,
        at: input.at.getTime(),
      });
      if (!out.ok) return { state: null, result: out };
      return {
        state: out.replayed ? null : out.state,
        result: {
          ok: true as const,
          replayed: out.replayed,
          balance: out.state.balance,
          offered: out.state.offered ?? 0,
        },
      };
    });
  }

  /** 023: the claim ids kept in the wallet (today + yesterday), without running read hooks. */
  async missionClaims(
    workspaceId: string,
    userId: string,
  ): Promise<{ ids: Set<string>; balance: number }> {
    const doc = await this.ensure(workspaceId, userId);
    return { ids: new Set((doc.missionClaims ?? []).map((c) => c.id)), balance: doc.balance };
  }

  /** The open round id of the HV (018), without creating a wallet. */
  async openQuizRound(workspaceId: string, userId: string): Promise<string | null> {
    if (!Types.ObjectId.isValid(userId)) return null;
    const doc = await this.scope(workspaceId).findOne({ userId: new Types.ObjectId(userId) });
    return doc?.quiz?.roundId ?? null;
  }

  /** The current balance without running read hooks (018 views). */
  async balance(workspaceId: string, userId: string): Promise<number> {
    return (await this.ensure(workspaceId, userId)).balance;
  }

  /** 011 AC-19.1: conversion gifts, no xu change and no ledger row. */
  async grant(workspaceId: string, userId: string, itemIds: readonly string[]): Promise<void> {
    const at = this.clock.now().getTime();
    await this.transact<null>(workspaceId, userId, (state) => {
      const next = applyConversionGifts(state, { itemIds, at });
      return { state: next.owned.length === state.owned.length ? null : next, result: null };
    });
  }

  /**
   * Dev / test only (`POST /api/dev/game/wallet`, registered with `devHelpers`): QA preconditions. Sets the balance,
   * today's earnings and the record directly and adds owned items as conversion gifts — no ledger row; open runs, start
   * times and the outbox are untouched (analysis F13). Returns the time from which money invariants are measured.
   */
  async devSet(
    workspaceId: string,
    userId: string,
    input: {
      balance?: number;
      earnedToday?: number;
      best?: number | null;
      owned?: readonly string[];
    },
  ): Promise<{ wallet: WalletSummary; setAt: string }> {
    const now = this.clock.now();
    const at = now.getTime();
    const today = vnDayKey(now);
    await this.transact<null>(workspaceId, userId, (state) => {
      let next: WalletState = { ...state };
      if (input.balance !== undefined) next.balance = input.balance;
      if (input.best !== undefined) next.best = input.best;
      if (input.earnedToday !== undefined) {
        const others = next.days.filter((d) => d.day !== today);
        next.days = [...others, { day: today, earned: input.earnedToday }];
      }
      if (input.owned?.length) next = applyConversionGifts(next, { itemIds: input.owned, at });
      return { state: next, result: null };
    });
    return { wallet: await this.summary(workspaceId, userId), setAt: now.toISOString() };
  }
}
