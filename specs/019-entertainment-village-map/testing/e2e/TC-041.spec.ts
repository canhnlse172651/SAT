import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, newHv, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.3] TC-041 "Vào chơi" starts S23 with the chosen level and mode', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  for (const mode of ['Chế độ đơn giản', '3D']) {
    await page.goto(RUNNER);
    await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' });
    await page.getByRole('radio', { name: mode }).check();
    const req = page.waitForRequest((r) => r.url().endsWith('/api/game/runs') && r.method() === 'POST');
    await page.getByRole('button', { name: 'Vào chơi' }).click();
    const body = (await req).postDataJSON();
    console.log('[TC-041]', mode, JSON.stringify(body));
    await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\/(chay|choi|lượt|[a-z-]+)/);
    expect(String(body.level)).toBe('1');
    expect(body.mode).toBe(mode === '3D' ? '3d' : 'simple');
    if (mode === '3D') await expect(page.locator('canvas').first()).toBeVisible({ timeout: 20_000 });
    else await expect(page.getByRole('button', { name: 'Kết thúc lượt' })).toBeVisible();
  }
});
