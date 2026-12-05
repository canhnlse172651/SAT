/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, evidence, MAP, newHv, quietMap, startRun, voc30Words, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-8.4] TC-074 "Lịch sử xu": ba dòng mới nhất trước, nhãn, số tiền, số dư, giờ VN', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  // lượt 3D +72 (36 giây thực)
  const r = await startRun(page, { mode: '3d', level: 1 });
  await page.waitForTimeout(37_000);
  const a = await call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, {
    submissionId: crypto.randomUUID(), endedAt: new Date().toISOString(), activeMs: 36_000, coins: 72, distance: 300, endReason: 'ended', answers: [],
  });
  expect(a.status, JSON.stringify(a.body)).toBe(200);
  // lượt đơn giản +35 (7 câu đúng)
  const vocab = voc30Words();
  const s = await startRun(page, { mode: 'simple', level: 1, sound: false });
  for (const q of s.body.questions as any[]) {
    await page.waitForTimeout(1650);
    const right = q.options.findIndex((o: string) =>
      q.prompt.meaning ? vocab.some((w) => w.hanzi === o && w.meaning === q.prompt.meaning) : vocab.some((w) => w.hanzi === q.prompt.hanzi && w.pinyin === o),
    );
    await api(page, 'POST', `/api/game/runs/${s.body.runId}/answers`, { i: q.i, choice: q.i < 7 ? right : (right + 1) % 3, answerId: crypto.randomUUID() });
  }
  const b = await call(page, 'POST', `/api/game/runs/${s.body.runId}/result`, {
    submissionId: crypto.randomUUID(), endedAt: new Date().toISOString(), activeMs: 15_000, coins: 0, distance: null, endReason: 'simpleDone', answers: [],
  });
  expect(b.status, JSON.stringify(b.body)).toBe(200);
  expect(b.body.credited).toBe(35);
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
  await expect(rows.nth(1).locator('.coin-history__label')).toHaveText('Chế độ đơn giản');
  await expect(rows.nth(1).locator('.coin-history__amount')).toHaveText('+35 xu');
  await expect(rows.nth(2).locator('.coin-history__label')).toHaveText('Lượt chơi');
  await expect(rows.nth(2).locator('.coin-history__amount')).toHaveText('+72 xu');
  for (let k = 0; k < 3; k++) await expect(rows.nth(k).locator('.coin-history__when')).toHaveText(when);
  // giờ VN của dòng mới nhất
  const vn = new Date(Date.now() + 7 * 3600_000);
  const hh = String(vn.getUTCHours()).padStart(2, '0');
  await expect(rows.nth(0).locator('.coin-history__when')).toContainText(`${String(vn.getUTCDate()).padStart(2, '0')}/${String(vn.getUTCMonth() + 1).padStart(2, '0')}/${vn.getUTCFullYear()} ${hh}:`);
  await evidence(page, 'TC-074');
});
