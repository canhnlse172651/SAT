import { test, expect } from '@playwright/test';
import { advanceClock, api, DAY, evidence, GV_VIEW, HEADER, importApi, MIN, newGvPage, resetClock, row, signIn, studentRows, T11, xlsx } from './helpers';

const LIMIT = 'Đã đạt giới hạn 1.000 email tài khoản trong 24 giờ. Bạn còn gửi được 0 email. Vui lòng chọn ít học viên hơn hoặc thử lại sau.';

test('[001:AC-18.6] TC-073 Giới hạn 1.000 thư chứa mật khẩu mỗi workspace trong 24 giờ', async ({ browser }) => {
  test.setTimeout(600_000);
  const { ctx, page, gv } = await newGvPage(browser, 'Cô Nghìn Thư');
  // 1 001 students "Chưa kích hoạt" (3 import files)
  await importApi(page, xlsx([HEADER, ...studentRows(500, 'Lô A')]));
  await importApi(page, xlsx([HEADER, ...studentRows(500, 'Lô B')]));
  await importApi(page, xlsx([HEADER, ...studentRows(1, 'Lô Cuối')]));
  expect((await api(page, 'GET', '/api/students?status=pending')).total).toBe(1001);
  try {
    // 1. bulk activation of 500, then 500 (1 000 mails in 24 h)
    for (const q of ['Lô A', 'Lô B']) {
      const r = await api(page, 'POST', '/api/students/bulk/activate', { selection: { filter: { q, status: 'pending' } } });
      expect(r.queued).toBe(500);
    }
    // 2. activate the one left (T11, its row)
    await page.goto(T11);
    const last = row(page, 'Lô Cuối 1');
    await last.getByRole('button', { name: 'Kích hoạt Lô Cuối 1' }).click();
    await expect(page.getByText(LIMIT)).toBeVisible();
    await page.waitForTimeout(2_000);
    const one = (await api(page, 'GET', `/api/students?q=${encodeURIComponent('Lô Cuối')}`)).items[0];
    expect(one.status).toBe('pending');
    await evidence(page, 'TC-073', 1);
    // let the 1 000 mails finish before moving the clock
    await expect.poll(async () => (await api(page, 'GET', '/api/students')).counts.active, { timeout: 420_000, intervals: [5_000] }).toBe(1000);

    // 3. 24 h + 1 min later (the GV signs in again: the 8 h session has expired), activate again
    await advanceClock(page, DAY + MIN);
    await signIn(page, gv.email, gv.password);
    await expect(page).not.toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
    await page.setViewportSize(GV_VIEW);
    await page.goto(T11);
    await row(page, 'Lô Cuối 1').getByRole('button', { name: 'Kích hoạt Lô Cuối 1' }).click();
    await expect(page.getByText(LIMIT)).toHaveCount(0);
    await expect(row(page, 'Lô Cuối 1').getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 30_000 });
    await evidence(page, 'TC-073', 2);
  } finally {
    await resetClock(page);
  }
  await ctx.close();
});
