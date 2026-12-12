import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, newHv, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.3] TC-041 "Vào chơi" starts a 3D run of S23 at the chosen level (HSK 1, then HSK 2)', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  for (const level of ['1', '2']) {
    await page.goto(RUNNER);
    await expect(page.getByLabel('Cấp HSK')).toBeVisible({ timeout: 20_000 });
    await page.getByLabel('Cấp HSK').selectOption({ label: `HSK ${level}` });
    const res = page.waitForResponse((r) => r.url().endsWith('/api/game/runs') && r.request().method() === 'POST');
    await page.getByRole('button', { name: 'Vào chơi' }).click();
    const r = await res;
    const body = r.request().postDataJSON();
    const started = await r.json();
    console.log('[TC-041] HSK', level, r.status(), JSON.stringify(body), 'run level', started.level);
    expect(r.status()).toBe(201);
    expect(String(body.level)).toBe(level);
    expect(String(started.level)).toBe(level);
    await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\/luot-choi/, { timeout: 20_000 });
    await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  }
});
