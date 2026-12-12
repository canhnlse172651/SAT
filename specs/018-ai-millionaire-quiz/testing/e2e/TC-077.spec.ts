import { expect, test } from '@playwright/test';
import { apiBet, apiSeq, balanceOf, closeOpened, evidence, newHv, quietMap, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-12.2] TC-077 Tiền thắng không tính vào 300 xu/ngày; cược 6.000 chỉ giới hạn bởi số dư', async () => {
  const h = await newHv({ balance: 5000 });
  await (await import('./helpers')).setWallet(h.page, 5000, { earnedToday: 0 });
  const page = h.page;
  const r = await apiBet(page, 2000);
  expect((await apiSeq(page, r.body.roundId, 0, 'r'.repeat(20))).status).toBe('won');
  expect(await balanceOf(page)).toBe(9000);
  await quietMap(page);
  await page.goto('/giai-tri/chay-cung-chibi');
  await expect(page.getByText('Hôm nay: 0/300 xu')).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-077', 1);
  await startRound(page, '6.000');
  expect(await balanceOf(page)).toBe(3000);
  await evidence(page, 'TC-077', 2);
});
