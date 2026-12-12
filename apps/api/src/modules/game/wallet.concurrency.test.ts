import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { type CoinTxKind, STORE_ITEMS } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { type TestApp, createTestApp, loginAs } from '../../test/index.js';
import {
  COIN_TRANSACTION_MODEL,
  type CoinTransactionDoc,
  GAME_WALLET_MODEL,
  type GameWalletDoc,
} from './wallet.model.js';
import { WalletService } from './wallet.service.js';

/**
 * QA F1 (017 TC-061, TC-150 – TC-153; 018 TC-102, TC-123; 021 TC-079; 023 TC-055; 024 TC-070): concurrent wallet
 * operations on one HV never answer 5xx, never lose or double a ledger row, and a flush problem after the
 * compare-and-set commit never fails the caller's request.
 */
let t: TestApp;
let wallet: WalletService;
let wallets: Model<GameWalletDoc>;
let ledger: Model<CoinTransactionDoc>;

beforeAll(async () => {
  t = await createTestApp();
  wallet = t.app.get(WalletService);
  wallets = t.app.get(getModelToken(GAME_WALLET_MODEL));
  ledger = t.app.get(getModelToken(COIN_TRANSACTION_MODEL));
}, 60_000);
afterAll(async () => {
  await t?.close();
});
afterEach(() => {
  vi.restoreAllMocks();
});

async function hv() {
  return loginAs(t.app, 'HV');
}

const oid = (id: string) => new Types.ObjectId(id);

async function pendingOf(workspaceId: string, userId: string) {
  const doc = await wallets.findOne({ workspaceId: oid(workspaceId), userId: oid(userId) }).lean();
  return doc?.pending ?? [];
}

async function ledgerCount(workspaceId: string, userId: string, kind?: CoinTxKind) {
  return ledger.countDocuments({
    workspaceId: oid(workspaceId),
    userId: oid(userId),
    ...(kind ? { kind } : {}),
  });
}

/** A row left in the outbox that a concurrent flush already copied to `coin_transactions`. */
async function leaveCopiedRow(workspaceId: string, userId: string) {
  const row = {
    id: `offering:${userId}:${randomUUID()}`,
    at: t.clock.now(),
    kind: 'offering' as CoinTxKind,
    amount: -10,
    balanceAfter: 0,
    runId: null,
    itemId: null,
  };
  await wallets.updateOne(
    { workspaceId: oid(workspaceId), userId: oid(userId) },
    { $push: { pending: row }, $inc: { version: 1 } },
  );
  await ledger.create({
    _id: row.id,
    workspaceId: oid(workspaceId),
    userId: oid(userId),
    at: row.at,
    kind: row.kind,
    amount: row.amount,
    balanceAfter: row.balanceAfter,
    runId: null,
    itemId: null,
  });
  return row.id;
}

describe('wallet flush after the commit (F1)', () => {
  it('a single duplicate row in the outbox is harmless: the request succeeds and the outbox empties', async () => {
    const u = await hv();
    await wallet.devSet(u.workspaceId, u.userId, { balance: 100 });
    await leaveCopiedRow(u.workspaceId, u.userId);

    const out = await wallet.offering(u.workspaceId, u.userId, {
      requestId: randomUUID(),
      amount: 10,
      at: t.clock.now(),
    });

    expect(out).toMatchObject({ ok: true, replayed: false, balance: 90 });
    expect(await pendingOf(u.workspaceId, u.userId)).toEqual([]);
    expect(await ledgerCount(u.workspaceId, u.userId, 'offering')).toBe(2);
  });

  it('flushPending copies a leftover duplicate row without failing; the history answers 200', async () => {
    const u = await hv();
    await wallet.ensure(u.workspaceId, u.userId);
    await leaveCopiedRow(u.workspaceId, u.userId);

    await expect(wallet.flushPending(u.workspaceId, u.userId)).resolves.toBeUndefined();
    expect(await pendingOf(u.workspaceId, u.userId)).toEqual([]);

    await leaveCopiedRow(u.workspaceId, u.userId);
    const res = await t.http.get('/api/game/transactions').set('Cookie', u.cookie);
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(2);
    expect(await pendingOf(u.workspaceId, u.userId)).toEqual([]);
  });

  it('a ledger failure after the commit is logged, keeps the rows for later and still answers the committed result', async () => {
    const u = await hv();
    await wallet.devSet(u.workspaceId, u.userId, { balance: 100 });
    const errors = vi.spyOn(Logger.prototype, 'error');
    vi.spyOn(ledger, 'insertMany').mockRejectedValueOnce(new Error('ledger unavailable'));

    const out = await wallet.offering(u.workspaceId, u.userId, {
      requestId: randomUUID(),
      amount: 10,
      at: t.clock.now(),
    });

    expect(out).toMatchObject({ ok: true, replayed: false, balance: 90 });
    expect(errors).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'wallet.flush', result: 'error' }),
    );
    expect(await pendingOf(u.workspaceId, u.userId)).toHaveLength(1);

    const history = await wallet.transactions(u.workspaceId, u.userId);
    expect(history).toHaveLength(1);
    expect(await pendingOf(u.workspaceId, u.userId)).toEqual([]);
  });
});

describe('parallel operations on one wallet (F1)', () => {
  it('40 parallel offerings + mission claims: no failure, exact balance, one ledger row each', async () => {
    const u = await hv();
    await wallet.devSet(u.workspaceId, u.userId, { balance: 1000 });
    const day = '2026-01-01';
    const ops = Array.from({ length: 40 }, (_, i) =>
      i % 2 === 0
        ? wallet.offering(u.workspaceId, u.userId, {
            requestId: randomUUID(),
            amount: 10,
            at: t.clock.now(),
          })
        : wallet.missionClaim(u.workspaceId, u.userId, {
            claimId: `claim-${i}`,
            day,
            kind: 'mission',
            amount: 30,
            missionId: `m-${i}`,
            at: t.clock.now(),
          }),
    );
    const settled = await Promise.allSettled(ops);

    expect(settled.filter((s) => s.status === 'rejected')).toEqual([]);
    expect(await wallet.balance(u.workspaceId, u.userId)).toBe(1000 - 20 * 10 + 20 * 30);
    await wallet.flushPending(u.workspaceId, u.userId);
    expect(await pendingOf(u.workspaceId, u.userId)).toEqual([]);
    expect(await ledgerCount(u.workspaceId, u.userId)).toBe(40);
  }, 60_000);

  it('34 parallel store purchases over HTTP: all 201, balance = 1000 − Σ price, ledger = purchases', async () => {
    const u = await hv();
    await wallet.devSet(u.workspaceId, u.userId, { balance: 1_000_000 });
    const prices = new Map<string, number>();
    const responses = await Promise.all(
      STORE_ITEMS.map((item) =>
        t.http
          .post('/api/store/purchases')
          .set('Cookie', u.cookie)
          .send({ itemId: item.id, price: item.defaultPrice, requestId: randomUUID() })
          .then((res) => {
            if (res.status === 201) prices.set(item.id, res.body.price as number);
            return res.status;
          }),
      ),
    );

    expect(responses.filter((s) => s !== 201)).toEqual([]);
    const spent = [...prices.values()].reduce((a, b) => a + b, 0);
    const res = await t.http.get('/api/game/transactions').set('Cookie', u.cookie);
    expect(res.status).toBe(200);
    expect(await wallet.balance(u.workspaceId, u.userId)).toBe(1_000_000 - spent);
    expect(await ledgerCount(u.workspaceId, u.userId, 'purchase')).toBe(prices.size);
    expect(await pendingOf(u.workspaceId, u.userId)).toEqual([]);
  }, 60_000);
});

describe('runs under contention (F1: 017 TC-061, TC-151, TC-153)', () => {
  async function playableHv() {
    const u = await hv();
    const seeded = await t.http
      .post('/api/dev/game/vocabulary')
      .set('Cookie', u.cookie)
      .send({ preset: 'sample' });
    expect(seeded.status).toBe(200);
    return u;
  }

  it('121 parallel run starts: 120 × 201 and 1 × 429 RATE_LIMITED, never 503', async () => {
    const u = await playableHv();
    const statuses = await Promise.all(
      Array.from({ length: 121 }, () =>
        t.http
          .post('/api/game/runs')
          .set('Cookie', u.cookie)
          .send({ level: 1, sound: false })
          .then((res) => ({ status: res.status, code: res.body?.error?.code as string })),
      ),
    );

    const count = (s: number) => statuses.filter((r) => r.status === s).length;
    expect(count(201)).toBe(120);
    expect(count(429)).toBe(1);
    expect(statuses.find((r) => r.status === 429)?.code).toBe('RATE_LIMITED');
  }, 120_000);

  async function startedRun(cookie: string) {
    const res = await t.http
      .post('/api/game/runs')
      .set('Cookie', cookie)
      .send({ level: 1, sound: false });
    expect(res.status).toBe(201);
    t.clock.advance(40_000);
    return res.body.runId as string;
  }

  const result = (submissionId: string) => ({
    submissionId,
    endedAt: t.clock.now().toISOString(),
    activeMs: 30_000,
    coins: 10,
    distance: 50,
    endReason: 'lives',
    answers: [],
  });

  it('5 identical results in parallel: credited once, one answer replayed:false and four replayed:true', async () => {
    const u = await playableHv();
    const runId = await startedRun(u.cookie);
    const body = result(randomUUID());
    const answers = await Promise.all(
      Array.from({ length: 5 }, () =>
        t.http.post(`/api/game/runs/${runId}/result`).set('Cookie', u.cookie).send(body),
      ),
    );

    expect(answers.map((a) => a.status)).toEqual([200, 200, 200, 200, 200]);
    expect(new Set(answers.map((a) => a.body.credited as number))).toEqual(new Set([10]));
    expect(answers.filter((a) => a.body.replayed === false)).toHaveLength(1);
    expect(answers.filter((a) => a.body.replayed === true)).toHaveLength(4);
    expect(await wallet.balance(u.workspaceId, u.userId)).toBe(10);
  }, 60_000);

  it('a result for an ended run with another submissionId is refused notActive and logged game.run.rejected', async () => {
    const u = await playableHv();
    const runId = await startedRun(u.cookie);
    const first = await t.http
      .post(`/api/game/runs/${runId}/result`)
      .set('Cookie', u.cookie)
      .send(result(randomUUID()));
    expect(first.status).toBe(200);

    const warn = vi.spyOn(Logger.prototype, 'warn');
    const again = await t.http
      .post(`/api/game/runs/${runId}/result`)
      .set('Cookie', u.cookie)
      .send(result(randomUUID()));

    expect(again.status).toBe(422);
    expect(again.body.error.details).toEqual({ reason: 'notActive' });
    expect(warn).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'game.run.rejected', runId, reason: 'notActive' }),
    );
  }, 60_000);
});
