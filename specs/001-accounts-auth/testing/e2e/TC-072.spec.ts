import { test, expect } from '@playwright/test';
import { activeStudent, advanceClock, evidence, getStudent, MIN, newGvPage, passwordOf, resetClock, row, signedInPage, T11, waitMails } from './helpers';

test('[001:AC-18.5] TC-072 Tối đa 3 thư mật khẩu cho một HV trong 60 phút', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newGvPage(browser, 'Cô Ba Thư');
  const hv = await activeStudent(page, { name: 'Ba Thư Một Giờ' }); // mail 1
  await page.goto(T11);
  const r = row(page, hv.name);
  const reset = async () => {
    await r.getByRole('button', { name: `Đặt lại mật khẩu ${hv.name}` }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  };
  try {
    // 1–2. mails 2 and 3
    await reset();
    await waitMails(page, hv.email, 'new_password', 1);
    await expect(r.getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
    await reset();
    const mails = await waitMails(page, hv.email, 'new_password', 2);
    await expect(r.getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
    const pw3 = passwordOf(mails[0]!);

    // 3. a third reset
    await reset();
    await expect(page.getByText('Đã gửi 3 email cho học viên này trong 60 phút qua. Vui lòng thử lại sau.')).toBeVisible();
    await page.waitForTimeout(2_000);
    await expect(r.getByText('Đã kích hoạt', { exact: true })).toBeVisible();
    expect((await getStudent(page, hv.id)).status).toBe('active');
    await evidence(page, 'TC-072', 1);
    const u = await signedInPage(browser, hv.email, pw3);
    await expect(u.page).toHaveURL(/\/hv$/);
    await u.ctx.close();

    // 4. 61 minutes later
    await advanceClock(page, 61 * MIN);
    await page.reload();
    const alerts = page.getByRole('alertdialog');
    await reset();
    await expect(page.getByText(`Mật khẩu mới đang được gửi tới ${hv.email}.`)).toBeVisible();
    await expect(alerts).toHaveCount(0);
    await waitMails(page, hv.email, 'new_password', 3);
    await evidence(page, 'TC-072', 2);
  } finally {
    await resetClock(page);
  }
  await ctx.close();
});
