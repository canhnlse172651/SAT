import { expect, test } from '@playwright/test';
import { HD, closeOpened, label, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-7.1] TC-027 a full-window loading screen within 100 ms until S27 is ready', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  let slow = true;
  await page.route('**/api/game', async (r) => {
    if (slow) await new Promise((f) => setTimeout(f, 2000));
    await r.continue();
  });
  // 1. Enter on "Chạy cùng chibi" (acts at once), measured in the page
  await label(page, 'runner').focus();
  const shown = page.evaluate(
    () =>
      new Promise<number>((done) => {
        const t0 = performance.now();
        const tick = () => {
          if (document.querySelector('.village-loading[data-loading="loading"]')) done(performance.now() - t0);
          else requestAnimationFrame(tick);
        };
        tick();
      }),
  );
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  expect(await shown, 'loading screen within 100 ms').toBeLessThanOrEqual(100);
  const overlay = page.locator('.village-loading[data-loading="loading"]');
  await expect(overlay).toContainText('Đang tải Chạy cùng chibi…');
  await expect(overlay.getByRole('progressbar')).toBeVisible();
  const box = (await overlay.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(HD.width - 1);
  expect(box.height).toBeGreaterThanOrEqual(HD.height - 1);
  await expect(page).toHaveURL(/chay-cung-chibi$/, { timeout: 15_000 });
  expect(Date.now() - t0, 'lasted until S27 was ready (~2 s)').toBeGreaterThanOrEqual(1800);
  // 2. without the delay: "AI là triệu phú" — shown ≥ 600 ms, then S27
  slow = false;
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(label(page, 'quiz')).toBeVisible({ timeout: 30_000 });
  await label(page, 'quiz').focus();
  const t1 = Date.now();
  await page.keyboard.press('Enter');
  await expect(overlay).toContainText('Đang tải AI là triệu phú…');
  await expect(page).toHaveURL(/ai-la-trieu-phu$/, { timeout: 15_000 });
  expect(Date.now() - t1).toBeGreaterThanOrEqual(600);
  await expect(page.getByRole('heading', { name: 'AI là triệu phú' })).toBeVisible();
});
