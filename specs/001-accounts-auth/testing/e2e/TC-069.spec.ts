import { test, expect } from '@playwright/test';
import { advanceClock, evidence, getStudent, HOUR, newGvPage, newStudent, resetClock, row, T11, uid } from './helpers';

test('[001:AC-18.2] TC-069 Báo không nhận được thư đến sau 24 giờ không đổi trạng thái', async ({ browser }) => {
  test.setTimeout(90_000);
  const { ctx, page } = await newGvPage(browser, 'Cô Báo Muộn');
  const hv = await newStudent(page, { name: 'Báo Lỗi Muộn', email: `late-bounce@x-${uid()}.invalid` });
  try {
    // 1. activate, wait for "Đã kích hoạt"
    await page.goto(T11);
    await row(page, hv.name).getByRole('button', { name: `Kích hoạt ${hv.name}` }).click();
    await expect(row(page, hv.name).getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
    // 2. right away: +25 h (the provider's report arrives ~10 s after acceptance)
    await advanceClock(page, 25 * HOUR);
    // 3. wait 15 s
    await page.waitForTimeout(15_000);
  } finally {
    // 4. back to real time (before reloading: the GV session would have expired at +25 h)
    await resetClock(page);
  }
  await page.reload();
  await expect(row(page, hv.name).getByText('Đã kích hoạt', { exact: true })).toBeVisible();
  await expect(row(page, hv.name).getByText('Gửi email thất bại', { exact: true })).toHaveCount(0);
  expect((await getStudent(page, hv.id)).status).toBe('active');
  await evidence(page, 'TC-069', 1);
  await ctx.close();
});
