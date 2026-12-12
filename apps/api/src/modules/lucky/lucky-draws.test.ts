import { randomUUID } from 'node:crypto';
import { getModelToken } from '@nestjs/mongoose';
import { type CoinTxKind, drawInstant, openDrawDay } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type TestApp, createTestApp, loginAs } from '../../test/index.js';
import {
  COIN_TRANSACTION_MODEL,
  type CoinTransactionDoc,
  GAME_WALLET_MODEL,
  type GameWalletDoc,
} from '../game/wallet.model.js';
import { WalletService } from '../game/wallet.service.js';
import { LuckyDraws } from './lucky-draws.js';
import { LUCKY_DRAW_MODEL, type LuckyDrawDoc } from './lucky.model.js';

/**
 * QA F1 (021 TC-079, TC-081): a ledger row left in a holder's wallet outbox (already copied by a concurrent flush) never
 * blocks the workspace's 20:00 draw — the sweep pays the holder and marks the draw done in one pass.
 */
let t: TestApp;

beforeAll(async () => {
  t = await createTestApp();
}, 60_000);
afterAll(async () => {
  await t?.close();
});

describe('021 draw sweep with a leftover outbox row (F1)', () => {
  it('pays the holder, empties the outbox and finishes the draw in one pass', async () => {
    const wallet = t.app.get(WalletService);
    const wallets: Model<GameWalletDoc> = t.app.get(getModelToken(GAME_WALLET_MODEL));
    const ledger: Model<CoinTransactionDoc> = t.app.get(getModelToken(COIN_TRANSACTION_MODEL));
    const draws: Model<LuckyDrawDoc> = t.app.get(getModelToken(LUCKY_DRAW_MODEL));
    const sweeper = t.app.get(LuckyDraws);

    const u = await loginAs(t.app, 'HV');
    const ws = new Types.ObjectId(u.workspaceId);
    const userId = new Types.ObjectId(u.userId);
    await wallet.devSet(u.workspaceId, u.userId, { balance: 1000 });
    const day = openDrawDay(t.clock.now());
    const bought = await wallet.luckyBuy(u.workspaceId, u.userId, {
      day,
      numbers: [1, 2],
      requestId: randomUUID(),
      at: t.clock.now(),
    });
    expect(bought.ok).toBe(true);

    // a row a concurrent flush already copied, still in the outbox
    const id = `luckybuy:${u.userId}:${randomUUID()}`;
    const row = {
      at: t.clock.now(),
      kind: 'luckyBuy' as CoinTxKind,
      amount: -100,
      balanceAfter: 700,
    };
    await wallets.updateOne(
      { workspaceId: ws, userId },
      { $push: { pending: { id, ...row, runId: null, itemId: null } }, $inc: { version: 1 } },
    );
    await ledger.create({ _id: id, workspaceId: ws, userId, ...row, runId: null, itemId: null });

    t.clock.set(new Date(drawInstant(day).getTime() + 10_000));
    await sweeper.sweep({ force: true });

    const draw = await draws.findOne({ workspaceId: ws, day }).lean();
    expect(draw?.status).toBe('done');
    const after = await wallets.findOne({ workspaceId: ws, userId }).lean();
    expect(after?.lucky ?? []).toEqual([]);
    expect(after?.pending).toEqual([]);
  }, 60_000);
});
