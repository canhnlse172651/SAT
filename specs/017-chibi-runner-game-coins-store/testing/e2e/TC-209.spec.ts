import { expect, test } from '@playwright/test';
import { MongoClient, ObjectId } from 'mongodb';
import { api, call, closeOpened, evidence, MAP, newHv, quietMap, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

// SAT_QA_MONGO = MongoDB trong bộ nhớ của server hermetic (như TC-103).
test('[017:AC-8.4] TC-209 giao dịch cũ "Chế độ đơn giản" vẫn đọc được trong "Lịch sử xu"', async ({ browser }) => {
  test.setTimeout(90_000);
  const uri = process.env.SAT_QA_MONGO;
  expect(uri, 'SAT_QA_MONGO').toBeTruthy();
  const { page, id } = await newHv(browser);
  const ws = (await api(page, 'GET', '/api/session')).workspace.id as string;
  // giao dịch cũ "Chế độ đơn giản" +35 (lượt trước V26-96), số dư 35
  await wallet(page, { balance: 35 });
  const oldAt = new Date(Date.now() - 2 * 3600_000);
  const client = await MongoClient.connect(uri!);
  try {
    await client.db().collection('coin_transactions').insertOne({
      _id: `qa-simple-${id}` as unknown as ObjectId,
      workspaceId: new ObjectId(ws),
      userId: new ObjectId(id),
      at: oldAt,
      kind: 'simple',
      amount: 35,
      balanceAfter: 35,
      runId: null,
      itemId: null,
      createdAt: oldAt,
      updatedAt: oldAt,
    });
  } finally {
    await client.close();
  }
  // một lượt 3D được cộng c ≥ 1 xu (đồng hồ thực)
  const r = await startRun(page, { level: 1, sound: false });
  expect(r.status).toBe(201);
  await page.waitForTimeout(1300);
  const res = await call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, {
    submissionId: crypto.randomUUID(), endedAt: new Date(Date.parse(r.body.startedAt) + 1000).toISOString(), activeMs: 1000, coins: 2, distance: 8, endReason: 'ended', answers: [],
  });
  expect(res.status, JSON.stringify(res.body)).toBe(200);
  const c = res.body.credited as number;
  expect(c).toBeGreaterThanOrEqual(1);
  // 1. S26, "Lịch sử xu"
  await quietMap(page);
  await page.goto(MAP);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
  const rows = sheet.locator('li');
  await expect(rows).toHaveCount(2, { timeout: 15_000 });
  await expect(rows.nth(0).locator('.coin-history__label')).toHaveText('Lượt chơi');
  await expect(rows.nth(0).locator('.coin-history__amount')).toHaveText(`+${c} xu`);
  await expect(rows.nth(0).locator('.coin-history__balance')).toHaveText(`Số dư ${35 + c} xu`);
  await expect(rows.nth(1).locator('.coin-history__label')).toHaveText('Chế độ đơn giản');
  await expect(rows.nth(1).locator('.coin-history__amount')).toHaveText('+35 xu');
  await expect(rows.nth(1).locator('.coin-history__balance')).toHaveText('Số dư 35 xu');
  const vn = new Date(oldAt.getTime() + 7 * 3600_000);
  const p2 = (n: number) => String(n).padStart(2, '0');
  await expect(rows.nth(1).locator('.coin-history__when')).toHaveText(
    `${p2(vn.getUTCDate())}/${p2(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()} ${p2(vn.getUTCHours())}:${p2(vn.getUTCMinutes())}`,
  );
  await evidence(page, 'TC-209');
});
