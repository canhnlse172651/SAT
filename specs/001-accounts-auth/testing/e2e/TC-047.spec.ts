import { test, expect } from '@playwright/test';
import { activate, api, bodyRows, evidence, filter, newGvPage, newStudent, row, T11, uid, waitStatus } from './helpers';

test('[001:AC-11.4] TC-047 Bộ lọc trạng thái kèm số HV; Đã kích hoạt gồm Đang gửi email; kết hợp từ khóa', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Bộ Lọc');
  const pending = await newStudent(page, { name: 'Lọc Chưa Kích Hoạt' });
  const active = await activate(page, await newStudent(page, { name: 'Lọc Đã Kích Hoạt' }));
  const failed = await newStudent(page, { name: 'Lọc Thất Bại', email: `reject@loc-${uid()}.invalid` });
  await api(page, 'POST', `/api/students/${failed.id}/activate`);
  await waitStatus(page, failed.id, 'failed');
  const locked = await activate(page, await newStudent(page, { name: 'Lọc Bị Khóa' }));
  await api(page, 'POST', `/api/students/${locked.id}/lock`);
  const sending = await newStudent(page, { name: 'Lọc Đang Gửi' });

  await page.goto(T11);
  await expect(bodyRows(page)).toHaveCount(5);
  // put one student in "Đang gửi email" and look at "Đã kích hoạt" while the mail is on its way (≈ 1,5 s)
  await row(page, sending.name).getByRole('button', { name: `Kích hoạt ${sending.name}` }).click();
  await filter(page, 'Đã kích hoạt').click();
  await expect(row(page, sending.name).getByText('Đang gửi email', { exact: true })).toBeVisible();
  await expect(bodyRows(page)).toHaveCount(2);
  await expect(filter(page, 'Đã kích hoạt')).toHaveAccessibleName('Đã kích hoạt 2');
  await evidence(page, 'TC-047', 1);
  await waitStatus(page, sending.id, 'active');

  // 1. every filter, with its count
  const expected: [string, number, string[]][] = [
    ['Tất cả', 5, [pending.name, active.name, failed.name, locked.name, sending.name]],
    ['Chưa kích hoạt', 1, [pending.name]],
    ['Đã kích hoạt', 2, [active.name, sending.name]],
    ['Gửi email thất bại', 1, [failed.name]],
    ['Đã khóa', 1, [locked.name]],
  ];
  let n = 1;
  for (const [label, count, names] of expected) {
    await page.reload();
    await filter(page, label).click();
    await expect(filter(page, label)).toBeChecked();
    await expect(filter(page, label)).toHaveAccessibleName(`${label} ${count}`);
    await expect(bodyRows(page)).toHaveCount(names.length);
    for (const nm of names) await expect(row(page, nm)).toHaveCount(1);
    await evidence(page, 'TC-047', ++n);
  }

  // 2. a keyword while filtering "Đã kích hoạt"
  await filter(page, 'Đã kích hoạt').click();
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill('Đang Gửi');
  await expect(bodyRows(page)).toHaveCount(1);
  await expect(bodyRows(page).first()).toContainText(sending.name);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill('Chưa Kích');
  await expect(page.getByText('Không tìm thấy học viên phù hợp.')).toBeVisible();
  await evidence(page, 'TC-047', ++n);
  await ctx.close();
});
