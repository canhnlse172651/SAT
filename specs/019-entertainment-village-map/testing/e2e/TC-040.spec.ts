import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, evidence, newHv, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.3] TC-040 an old "simple" choice on the device is ignored: no mode, S23 runs in 3D', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  // the device still holds the old choice before the page opens
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('sat.village.runnerMode', 'simple');
    } catch {
      /* no storage */
    }
  });
  // 1. the lobby's "Cài đặt"
  await page.goto(RUNNER);
  await expect(page.getByLabel('Cấp HSK')).toBeVisible({ timeout: 20_000 });
  expect(await page.evaluate(() => localStorage.getItem('sat.village.runnerMode'))).toBe('simple');
  await expect(page.getByText('Chế độ chơi')).toHaveCount(0);
  await expect(page.getByText('Chế độ đơn giản')).toHaveCount(0);
  // 2. "HSK 1", "Vào chơi" → S23 in 3D
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' });
  const req = page.waitForRequest((r) => r.url().endsWith('/api/game/runs') && r.method() === 'POST');
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  const body = (await req).postDataJSON();
  console.log('[TC-040] start body', JSON.stringify(body));
  expect(String(body.level)).toBe('1');
  expect(body.mode).toBeUndefined();
  await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\/luot-choi/, { timeout: 20_000 });
  await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Chế độ đơn giản')).toHaveCount(0);
  await evidence(page, 'TC-040', 1);
});
