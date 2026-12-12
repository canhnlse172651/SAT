import { expect, test } from '@playwright/test';
import { PHONE, balanceOf, closeOpened, evidence, newHv, openMap, pastMidnight, preset, resetClock, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-8.2] TC-043 rewards never credit themselves: 100 xu after S26 and after 00:00', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  try {
    await wallet(page, 100, 0);
    await preset(page, ['topic@sieu-thi-cho', 'temple', 'run-1'], [3, 2, 1], false);
    // 1. S26, close the box, claim nothing
    await openMap(page);
    await page.waitForTimeout(2000);
    expect(await balanceOf(page)).toBe(100);
    await expect(page.getByText('100 xu', { exact: true }).first()).toBeVisible();
    await evidence(page, 'TC-043', 1);
    // 2. past 00:00
    await pastMidnight(page);
    await openMap(page);
    // 3. the wallet
    expect(await balanceOf(page)).toBe(100);
    await expect(page.getByText('100 xu', { exact: true }).first()).toBeVisible();
    await evidence(page, 'TC-043', 2);
  } finally {
    await resetClock(page);
  }
});
