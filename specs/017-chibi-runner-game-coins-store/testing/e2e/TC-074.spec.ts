/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, evidence, MAP, newHv, quietMap, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-96: 2 lượt 3D được cộng (API, đồng hồ thực), không lượt đơn giản.
test('[017:AC-8.4] TC-074 "Lịch sử xu": ba dòng mới nhất trước, nhãn, số tiền, số dư, giờ VN', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  // 2 lượt 3D (API, đồng hồ thực): c₁ = 2, rồi c₂ = 3
  const credit: number[] = [];
  for (const [ms, coins] of [[1000, 2], [1500, 3]] as const) {
    const r = await startRun(page, { level: 1, sound: false });
    expect(r.status).toBe(201);
    await page.waitForTimeout(ms + 300);
    const a = await call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, {
      submissionId: crypto.randomUUID(), endedAt: new Date(Date.parse(r.body.startedAt) + ms).toISOString(), activeMs: ms, coins, distance: 8, endReason: 'ended', answers: [],
    });
    expect(a.status, JSON.stringify(a.body)).toBe(200);
    credit.push(a.body.credited);
  }
  const [c1, c2] = credit as [number, number];
  expect(c1).toBeGreaterThanOrEqual(1);
  expect(c2).toBeGreaterThanOrEqual(1);
  // mua Vương miện 2.000 xu (ví đặt 2.322)
  await wallet(page, { balance: 2322 });
  await api(page, 'POST', '/api/store/purchases', { itemId: 'hat:crown', price: 2000, requestId: crypto.randomUUID() });
  await quietMap(page);
  await page.goto(MAP);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
  const rows = sheet.locator('li');
  await expect(rows).toHaveCount(3);
  const when = /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/;
  await expect(rows.nth(0).locator('.coin-history__label')).toHaveText('Mua Vương miện');
  await expect(rows.nth(0).locator('.coin-history__amount')).toHaveText('−2.000 xu');
  await expect(rows.nth(0).locator('.coin-history__balance')).toHaveText('Số dư 322 xu');
  await expect(rows.nth(1).locator('.coin-history__label')).toHaveText('Lượt chơi');
  await expect(rows.nth(1).locator('.coin-history__amount')).toHaveText(`+${c2} xu`);
  await expect(rows.nth(2).locator('.coin-history__label')).toHaveText('Lượt chơi');
  await expect(rows.nth(2).locator('.coin-history__amount')).toHaveText(`+${c1} xu`);
  await expect(sheet.getByText('Chế độ đơn giản')).toHaveCount(0);
  for (let k = 0; k < 3; k++) await expect(rows.nth(k).locator('.coin-history__when')).toHaveText(when);
  // giờ VN của dòng mới nhất
  const vn = new Date(Date.now() + 7 * 3600_000);
  const hh = String(vn.getUTCHours()).padStart(2, '0');
  await expect(rows.nth(0).locator('.coin-history__when')).toContainText(`${String(vn.getUTCDate()).padStart(2, '0')}/${String(vn.getUTCMonth() + 1).padStart(2, '0')}/${vn.getUTCFullYear()} ${hh}:`);
  await evidence(page, 'TC-074');
});
