import { test, expect, type Page } from '@playwright/test';
import { advanceClock, evidence, GV_VIEW, MIN, newGvPage, newPage, requestReset, RESET_REQUESTED, resetClock, resetPathOf, waitMails } from './helpers';

const INVALID = 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.';

async function expectInvalid(page: Page) {
  await expect(page.getByText(INVALID)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gửi lại liên kết' }).or(page.getByRole('link', { name: 'Gửi lại liên kết' }))).toBeVisible();
  await expect(page.getByRole('textbox', { name: /Mật khẩu/ })).toHaveCount(0);
}

test('[001:AC-6.6] [001:AC-6.2] TC-026 Liên kết đặt lại cũ, đã dùng hoặc hết hạn không dùng được', async ({ browser }) => {
  const g = await newGvPage(browser);
  await g.ctx.close();
  const { ctx, page } = await newPage(browser, GV_VIEW);
  try {
    // 1. two requests → L1, L2
    await requestReset(page, g.gv.email);
    await expect(page.getByText(RESET_REQUESTED)).toBeVisible();
    const [m1] = await waitMails(page, g.gv.email, 'gv_password_reset', 1);
    await requestReset(page, g.gv.email);
    await expect(page.getByText(RESET_REQUESTED)).toBeVisible();
    const mails = await waitMails(page, g.gv.email, 'gv_password_reset', 2);
    const l1 = resetPathOf(m1!);
    const l2 = resetPathOf(mails[0]!);
    expect(l2).not.toBe(l1);

    // 2. L1 is no longer valid
    await page.goto(l1);
    await expectInvalid(page);
    await evidence(page, 'TC-026', 1);

    // 3. L2 works once
    await page.goto(l2);
    await page.getByRole('textbox', { name: 'Mật khẩu mới', exact: true }).fill('MatKhauMoi321');
    await page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('MatKhauMoi321');
    await page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
    await expect(page.getByText('Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.')).toBeVisible();
    await page.goto(l2);
    await expectInvalid(page);
    await evidence(page, 'TC-026', 2);

    // 4. L3 after 61 minutes
    await requestReset(page, g.gv.email);
    await expect(page.getByText(RESET_REQUESTED)).toBeVisible();
    const m3 = await waitMails(page, g.gv.email, 'gv_password_reset', 3);
    const l3 = resetPathOf(m3[0]!);
    await advanceClock(page, 61 * MIN);
    await page.goto(l3);
    await expectInvalid(page);
    await evidence(page, 'TC-026', 3);

    // 5. "Gửi lại liên kết" → the Quên mật khẩu form
    await page.getByRole('button', { name: 'Gửi lại liên kết' }).or(page.getByRole('link', { name: 'Gửi lại liên kết' })).click();
    await expect(page.getByRole('heading', { name: 'Quên mật khẩu', level: 1 })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toBeVisible();
    await evidence(page, 'TC-026', 4);
  } finally {
    await resetClock(page);
    await ctx.close();
  }
});
