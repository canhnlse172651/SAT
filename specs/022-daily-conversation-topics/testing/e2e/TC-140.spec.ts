/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, newHv, openMap3d, playAll, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-12.5] TC-140 the whole restaurant story gives no xu, no transaction, no score change', async ({ browser }) => {
  test.setTimeout(480_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await api(page, 'POST', '/api/dev/game/wallet', { balance: 100 });
  const tx0 = await api(page, 'GET', '/api/game/transactions');
  const score0 = await page.request.get('/api/learn/ranking/classes').then(async (r) => `${r.status()} ${await r.text()}`).catch(() => '');
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await playAll(page);
  await evidence(page, 'TC-140', 1);
  const g = await api(page, 'GET', '/api/game');
  expect(JSON.stringify(g)).toMatch(/"balance":100\b/);
  const tx1 = await api(page, 'GET', '/api/game/transactions');
  expect(tx1.items.length).toBe(tx0.items.length);
  const score1 = await page.request.get('/api/learn/ranking/classes').then(async (r) => `${r.status()} ${await r.text()}`).catch(() => '');
  expect(score1).toBe(score0);
  await openMap3d(page);
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  const dlg = page.getByRole('dialog').filter({ hasText: 'Lịch sử xu' }).first();
  await expect(dlg).toBeVisible();
  await expect(dlg.getByText(/Nhà hàng|Giao tiếp|câu chuyện|chặng/i)).toHaveCount(0);
  console.log('[TC-140] map xu', (await page.getByText(/\bxu\b/).allInnerTexts()).join(' | '));
  await expect(page.getByText(/(^|\D)100 xu/).first()).toBeVisible();
  await evidence(page, 'TC-140', 2);
});
