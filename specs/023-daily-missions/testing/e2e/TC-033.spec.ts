import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-5.6] TC-033 missions load 3 s late: never an empty box, the box shows once loaded; leaving S26 before → no box', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // the rules box is seen once first, so only the missions box is in play
  await page.goto('/giai-tri');
  await page.getByRole('button', { name: 'Tôi đã hiểu' }).click({ timeout: 15_000 });
  await preset(page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  await page.route('**/api/missions/today', async (r) => {
    await new Promise((res) => setTimeout(res, 3000));
    await r.continue();
  });
  // 1. S26
  const t0 = Date.now();
  await page.goto('/giai-tri');
  const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  while (Date.now() - t0 < 2500) {
    expect(await box.count()).toBe(0);
    await page.waitForTimeout(200);
  }
  await expect(box).toBeVisible({ timeout: 8000 });
  await expect(box.locator('.mission-row')).toHaveCount(3);
  console.log('box after', Date.now() - t0, 'ms');
  await evidence(page, 'TC-033', 1);
  // leaving S26 before the missions arrive: no box (new HV, nothing seen)
  const b = await newHv(browser, { viewport: PHONE });
  await b.page.goto('/giai-tri');
  await b.page.getByRole('button', { name: 'Tôi đã hiểu' }).click({ timeout: 15_000 });
  await b.page.getByRole('button', { name: 'Để sau' }).click({ timeout: 8000 }).catch(() => undefined);
  await preset(b.page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  await b.page.route('**/api/missions/today', async (r) => {
    await new Promise((res) => setTimeout(res, 3000));
    await r.continue().catch(() => undefined);
  });
  await b.page.goto('/giai-tri');
  await b.page.waitForTimeout(800);
  await b.page.getByRole('button', { name: 'Quay lại' }).click();
  await b.page.waitForTimeout(5000);
  await expect(b.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
  console.log('left to', b.page.url());
  await evidence(b.page, 'TC-033', 2);
});
