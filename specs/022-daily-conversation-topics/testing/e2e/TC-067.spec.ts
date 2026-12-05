/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, api, closeOpened, evidence, newHv, openMap3d, playAll, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-12.5] TC-067 learning a whole story gives no xu and changes no class score', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await api(page, 'POST', '/api/dev/game/wallet', { balance: 100 });
  const tx0 = await api(page, 'GET', '/api/game/transactions');
  await page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(page, ['await']);
  await playAll(page);
  await evidence(page, 'TC-067', 1);
  const g = await api(page, 'GET', '/api/game');
  console.log('[TC-067] game', JSON.stringify(g).slice(0, 300));
  expect(JSON.stringify(g)).toMatch(/"balance":100\b/);
  const tx1 = await api(page, 'GET', '/api/game/transactions');
  expect(tx1.items.length).toBe(tx0.items.length);
  await openMap3d(page);
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  const dlg = page.getByRole('dialog').filter({ hasText: 'Lịch sử xu' }).first();
  await expect(dlg).toBeVisible();
  await expect(dlg.getByText(/Ngân hàng|Giao tiếp|câu chuyện|Nhà hàng|chặng/i)).toHaveCount(0);
  await evidence(page, 'TC-067', 2);
  await page.goto('/hv/xep-hang');
  await page.waitForLoadState('networkidle');
  await expect(page.getByText(/Ngân hàng & bưu điện|Hôm nay \d\/\d/)).toHaveCount(0);
  await evidence(page, 'TC-067', 3);
});
