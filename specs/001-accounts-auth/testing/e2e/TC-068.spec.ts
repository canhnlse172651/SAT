import { test, expect } from '@playwright/test';
import { evidence, filter, newGvPage, newStudent, row, T11, uid, waitStatus, bodyRows } from './helpers';

test('[001:AC-18.2] [001:AC-18.3] TC-068 Gửi email thất bại (bị từ chối / không nhận được thư), dải cảnh báo và "Xem"', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Thư Lỗi');
  const t = uid();
  const a = await newStudent(page, { name: 'Thư Bị Từ Chối', email: `reject@a-${t}.invalid` });
  const b = await newStudent(page, { name: 'Thư Không Tới', email: `hv-b-${t}@khong-ton-tai.invalid` });
  await newStudent(page, { name: 'Vẫn Chưa Kích Hoạt' });

  // 1. "Kích hoạt" A and B
  await page.goto(T11);
  await row(page, a.name).getByRole('button', { name: `Kích hoạt ${a.name}` }).click();
  await row(page, b.name).getByRole('button', { name: `Kích hoạt ${b.name}` }).click();
  // 2. wait for the results (B: accepted first, then reported undeliverable)
  await waitStatus(page, a.id, 'failed');
  await waitStatus(page, b.id, 'failed');
  await page.reload();
  const ra = row(page, a.name);
  await expect(ra.getByText('Gửi email thất bại', { exact: true })).toBeVisible();
  await expect(ra.getByText('Chưa gửi được thư. Vui lòng gửi lại.')).toBeVisible();
  await expect(ra.getByRole('button', { name: `Gửi lại ${a.name}` })).toBeVisible();
  const rb = row(page, b.name);
  await expect(rb.getByText('Gửi email thất bại', { exact: true })).toBeVisible();
  await expect(rb.getByText('Địa chỉ email không nhận được thư. Hãy kiểm tra lại email.')).toBeVisible();
  await expect(rb.getByRole('button', { name: `Gửi lại ${b.name}` })).toBeVisible();
  const banner = page.getByRole('alert').filter({ hasText: 'Có 2 học viên gửi email thất bại.' });
  await expect(banner).toBeVisible();
  await evidence(page, 'TC-068', 1);

  // 3. "Xem"
  await banner.getByRole('button', { name: 'Xem' }).click();
  await expect(filter(page, 'Gửi email thất bại')).toBeChecked();
  await expect(bodyRows(page)).toHaveCount(2);
  await evidence(page, 'TC-068', 2);
  await ctx.close();
});
