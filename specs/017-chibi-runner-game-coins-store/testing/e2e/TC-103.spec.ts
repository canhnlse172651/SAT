import { expect, test } from '@playwright/test';
import { MongoClient, ObjectId } from 'mongodb';
import { api, closeOpened, gv, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

// Runs against the hermetic server's in-memory MongoDB instead of `npm run dev` + mongosh (its URI is not printed):
// SAT_QA_MONGO=mongodb://127.0.0.1:<port>/sat-e2e
test('[017:AC-11.5] TC-103 xóa HV: không còn ví, giao dịch, lượt chơi của HV', async ({ browser }) => {
  test.setTimeout(60_000);
  const uri = process.env.SAT_QA_MONGO;
  expect(uri, 'SAT_QA_MONGO').toBeTruthy();
  const { page, id } = await newHv(browser);
  await wallet(page, { balance: 300, best: 500, owned: ['shoes:leather'] });
  const run = await api(page, 'POST', '/api/game/runs', { mode: 'simple', level: 1, sound: false });
  await page.waitForTimeout(1700);
  await api(page, 'POST', `/api/game/runs/${run.runId}/answers`, { i: 0, choice: 0, answerId: crypto.randomUUID() });
  await api(page, 'POST', `/api/game/runs/${run.runId}/result`, {
    submissionId: crypto.randomUUID(),
    endedAt: new Date().toISOString(),
    activeMs: 1500,
    coins: 0,
    distance: null,
    endReason: 'simpleDone',
    answers: [],
  });
  await api(page, 'POST', '/api/store/purchases', { itemId: 'shoes:sandals', price: 100, requestId: crypto.randomUUID() });
  const client = await MongoClient.connect(uri!);
  try {
    const db = client.db();
    const uid = new ObjectId(id);
    const count = async () => ({
      wallets: await db.collection('game_wallets').countDocuments({ userId: uid }),
      tx: await db.collection('coin_transactions').countDocuments({ userId: uid }),
      runs: await db.collection('game_runs').countDocuments({ userId: uid }),
    });
    const before = await count();
    console.log('before', before);
    expect(before.wallets).toBe(1);
    expect(before.tx).toBeGreaterThanOrEqual(1);
    expect(before.runs).toBe(1);
    const g = await gv(browser);
    await api(g.page, 'DELETE', `/api/students/${id}`, undefined, 204);
    await expect.poll(count, { timeout: 30_000 }).toEqual({ wallets: 0, tx: 0, runs: 0 });
  } finally {
    await client.close();
  }
});
