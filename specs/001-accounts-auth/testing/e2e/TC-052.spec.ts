import { test, expect } from '@playwright/test';
import { activeStudent, api, evidence, newGvPage, newStudent, outbox, row, signedInPage, T11, uid, waitStatus } from './helpers';

test('[001:AC-12.4] TC-052 Mở khóa: về đúng trạng thái trước khi khóa, mật khẩu cũ dùng được, không gửi thư', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Mở Khóa');
  const hv1 = await activeStudent(page, { name: 'Khóa Từ Đã Kích Hoạt' });
  const hv2 = await newStudent(page, { name: 'Khóa Từ Thất Bại', email: `reject@mo-khoa-${uid()}.invalid` });
  await api(page, 'POST', `/api/students/${hv2.id}/activate`);
  await waitStatus(page, hv2.id, 'failed');
  await api(page, 'POST', `/api/students/${hv1.id}/lock`);
  await api(page, 'POST', `/api/students/${hv2.id}/lock`);
  const mails1 = (await outbox(page, hv1.email)).length;
  const mails2 = (await outbox(page, hv2.email)).length;

  // 1. "Mở khóa" for each
  await page.goto(T11);
  for (const hv of [hv1, hv2]) {
    await expect(row(page, hv.name).getByText('Đã khóa', { exact: true })).toBeVisible();
    await row(page, hv.name).getByRole('button', { name: `Mở khóa ${hv.name}` }).click();
    const confirm = page.getByRole('alertdialog');
    if (await confirm.isVisible().catch(() => false)) await confirm.getByRole('button', { name: 'Mở khóa' }).click();
  }
  await expect(row(page, hv1.name).getByText('Đã kích hoạt', { exact: true })).toBeVisible();
  await expect(row(page, hv2.name).getByText('Gửi email thất bại', { exact: true })).toBeVisible();
  await expect(row(page, hv2.name).getByRole('button', { name: `Gửi lại ${hv2.name}` })).toBeVisible();
  await evidence(page, 'TC-052', 1);

  // 2. HV1 signs in with the old password
  const u = await signedInPage(browser, hv1.email, hv1.password!);
  await expect(u.page).toHaveURL(/\/hv$/);
  await evidence(u.page, 'TC-052', 2);
  await u.ctx.close();

  // 3. no mail
  await page.waitForTimeout(2_000);
  expect((await outbox(page, hv1.email)).length).toBe(mails1);
  expect((await outbox(page, hv2.email)).length).toBe(mails2);
  await ctx.close();
});
