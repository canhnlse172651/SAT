import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, missionsButton, newHv, openMap, preset, sameHvOtherDevice } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-5.1] TC-031 the panel opened first on device 2 (box not yet shown): device 1 never shows the box', async ({ browser }) => {
  test.setTimeout(120_000);
  const one = await newHv(browser, { viewport: PHONE });
  // the rules box of 020 is seen once for the account (here on device 1, on another page) so device 2 can open the panel
  await one.page.goto('/giai-tri');
  await one.page.getByRole('button', { name: 'Tôi đã hiểu' }).click({ timeout: 10_000 }).catch(() => undefined);
  await preset(one.page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  // 1. device 2 opens the panel with the button before any box shows
  const two = await sameHvOtherDevice(browser, one.ctx, { viewport: PHONE });
  // 020 answers late (the box waits ≤ 4 s for it): the HV presses the button before any box can show
  await two.page.route('**/api/city/me', async (r) => { await new Promise((res) => setTimeout(res, 3500)); await r.continue().catch(() => undefined); });
  await two.page.goto('/giai-tri');
  await missionsButton(two.page).click({ timeout: 30_000 });
  const box2 = two.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  if (await box2.isVisible().catch(() => false)) throw new Error('the box showed on device 2 before the panel could be opened');
  await expect(two.page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toBeVisible();
  await two.page.waitForTimeout(1000);
  // 2. device 1 opens S26
  await openMap(one.page, { keepBox: true });
  await one.page.waitForTimeout(6000);
  await expect(one.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
  await evidence(one.page, 'TC-031', 1);
});
