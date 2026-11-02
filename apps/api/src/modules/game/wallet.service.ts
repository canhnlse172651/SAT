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
  applyPurchase,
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
import {
  COIN_TRANSACTION_MODEL,
  type CoinTransactionDoc,
  GAME_WALLET_MODEL,
  type GameWalletDoc,
} from './wallet.model.js';

/** "Lịch sử xu" shows the newest 100 transactions (AC-8.4). */
const TRANSACTIONS_SHOWN = 100;

const CAS_ATTEMPTS = 8;
type Level = NonNullable<WalletState['lastLevel']>;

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
  };
}

export type StartRunResult = { ok: true } | { ok: false; reason: 'RATE_LIMITED' };

/**
 * 017 wallet (data-model §2-§3, ADR-0009): lazy wallet at 0, every change = read -> pure `@sat/shared` transition ->
 * compare-and-set write (`casUpdate`), then the ledger outbox (`pending`) is copied to `coin_transactions`
 * (duplicate keys ignored) and pulled. Callers pass the workspace and HV explicitly.
 */
@Injectable()
export class WalletService {
  private readonly log = new Logger('game-wallet');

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

  /** Run a pure transition under CAS, then flush the ledger outbox when the write added rows. */
  private async transact<R>(
    workspaceId: string,
    userId: string,
    transition: (state: WalletState) => { state: WalletState | null; result: R },
  ): Promise<R> {
    await this.ensure(workspaceId, userId);
    const { doc, result, changed } = await casUpdate<GameWalletDoc, R>(
      this.scope(workspaceId),
      { userId: this.oid(userId) },
      (current) => {
        const out = transition(toWalletState(current));
        return { changes: out.state ? toChanges(out.state) : null, result: out.result };
      },
      { attempts: CAS_ATTEMPTS },
    );
    if (changed) await this.flush(workspaceId, doc);
    return result;
  }

  /** Copy `pending` rows to `coin_transactions` (idempotent on `_id`) and remove them from the wallet. */
  private async flush(workspaceId: string, wallet: GameWalletDoc): Promise<void> {
    const rows = wallet.pending;
    if (rows.length === 0) return;
    const ws = new Types.ObjectId(workspaceId);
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
      const writeErrors = (err as { writeErrors?: { code?: number }[] }).writeErrors;
      const onlyDuplicates =
        Array.isArray(writeErrors) &&
        writeErrors.length > 0 &&
        writeErrors.every((e) => e.code === 11000);
      if (!onlyDuplicates) {
        // Rows stay in the outbox; the next flush copies them.
        this.log.error({ action: 'wallet.flush', result: 'error', rows: rows.length });
        throw err;
      }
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
  }

  /** Copy rows a crash left in the outbox (call before reading the history). */
  async flushPending(workspaceId: string, userId: string): Promise<void> {
    await this.flush(workspaceId, await this.ensure(workspaceId, userId));
  }

  /**
   * "Lịch sử xu" (017 AC-8.4, AC-8.5): the outbox is flushed first so every credit and purchase shows, then the 100
   * newest rows of the HV's own ledger, newest first; a new HV gets an empty list.
   */
  async transactions(workspaceId: string, userId: string): Promise<CoinTransactionDto[]> {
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
    const result = await this.transact<StartRunResult>(workspaceId, userId, (state) => {
      const out = applyRunStart(state, {
        runId: input.runId,
        startedAt: input.startedAt.getTime(),
        level: input.level,
      });
      return out.ok
        ? { state: out.state, result: { ok: true } }
        : { state: null, result: { ok: false, reason: out.reason } };
    });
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
