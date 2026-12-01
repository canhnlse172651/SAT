import { expect, test } from '@playwright/test';
import { HD, ORIGIN, closeOpened, evidence, kneelingHv, openPrayer, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-8.1] TC-048 pasting 600 characters keeps the first 500, counter "500/500"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await kneelingHv(browser, { viewport: HD });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ORIGIN });
  // 600 characters, every 10th position numbered so the cut point is visible
  const long = Array.from({ length: 60 }, (_, i) => `${String(i + 1).padStart(3, '0')}-abcdef`).join('');
  expect(long.length).toBe(600);
  await openPrayer(page);
  await page.evaluate((t) => navigator.clipboard.writeText(t), long);
  // 1. Dán đoạn 600 ký tự
  await prayerField(page).click();
  await page.keyboard.press('Control+V');
  await expect(prayerField(page)).toHaveValue(long.slice(0, 500));
  await expect(prayerBox(page).getByText('500/500', { exact: true })).toBeVisible();
  await evidence(page, 'TC-048', 1);
});
