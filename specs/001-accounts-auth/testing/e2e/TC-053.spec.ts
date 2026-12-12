import { test, expect } from '@playwright/test';
import { activeStudent, api, evidence, newGvPage, newStudent, row, rowActions, T11, uid, waitStatus } from './helpers';

test('[001:AC-12.6] TC-053 Thao tác trên mỗi dòng T11 theo trạng thái; Sửa khi Đang gửi email không đổi được Email', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Thao Tác');
  const pending = await newStudent(page, { name: 'TT Chưa Kích Hoạt' });
  const active = await activeStudent(page, { name: 'TT Đã Kích Hoạt' });
  const failed = await newStudent(page, { name: 'TT Thất Bại', email: `reject@tt-${uid()}.invalid` });
  await api(page, 'POST', `/api/students/${failed.id}/activate`);
  await waitStatus(page, failed.id, 'failed');
  const locked = await activeStudent(page, { name: 'TT Bị Khóa' });
  await api(page, 'POST', `/api/students/${locked.id}/lock`);
  const sending = await newStudent(page, { name: 'TT Đang Gửi' });

  await page.goto(T11);
  await expect(row(page, sending.name)).toHaveCount(1);
  // put one row in "Đang gửi email" (≈ 1,5 s) and read its actions, then open "Sửa"
  await row(page, sending.name).getByRole('button', { name: `Kích hoạt ${sending.name}` }).click();
  await expect(row(page, sending.name).getByText('Đang gửi email', { exact: true })).toBeVisible();
  const sendingActions = await rowActions(page, sending.name);
  await row(page, sending.name).getByRole('button', { name: `Sửa ${sending.name}` }).click();
  const dlg = page.getByRole('dialog', { name: 'Sửa thông tin học viên' });
  const email = dlg.getByRole('textbox', { name: 'Email', exact: true });
  await expect(email).not.toBeEditable();
  await expect(dlg.getByText('Đang gửi email — chưa đổi được Email.')).toBeVisible();
  await evidence(page, 'TC-053', 1);
  expect(sendingActions).toEqual([`Sửa ${sending.name}`, `Xóa ${sending.name}`]);
  await dlg.getByRole('button', { name: 'Hủy' }).click();
  await waitStatus(page, sending.id, 'active');

  // 1. the actions of every status
  await page.reload();
  await expect(row(page, pending.name)).toHaveCount(1);
  expect(await rowActions(page, pending.name)).toEqual([`Kích hoạt ${pending.name}`, `Sửa ${pending.name}`, `Xóa ${pending.name}`]);
  expect(await rowActions(page, active.name)).toEqual([
    `Sửa ${active.name}`,
    `Đặt lại mật khẩu ${active.name}`,
    `Khóa tài khoản ${active.name}`,
    `Xóa ${active.name}`,
  ]);
  expect(await rowActions(page, failed.name)).toEqual([
    `Gửi lại ${failed.name}`,
    `Sửa ${failed.name}`,
    `Khóa tài khoản ${failed.name}`,
    `Xóa ${failed.name}`,
  ]);
  expect(await rowActions(page, locked.name)).toEqual([`Mở khóa ${locked.name}`, `Sửa ${locked.name}`, `Xóa ${locked.name}`]);
  await evidence(page, 'TC-053', 2);
  await ctx.close();
});
