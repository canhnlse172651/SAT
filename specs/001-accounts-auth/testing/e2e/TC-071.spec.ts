import { test, expect } from '@playwright/test';
import { activeStudent, api, bulkBar, evidence, freshEmail, newGvPage, newStudent, row, search, setStudentEmail, T11, uid, waitStatus } from './helpers';

test('[001:AC-18.4] TC-071 Gửi lại hàng loạt: chỉ HV Gửi email thất bại, số bỏ qua, tổng kết', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newGvPage(browser, 'Cô Lô C');
  const tag = `Lô C ${uid().slice(-4)}`;
  const f1 = await newStudent(page, { name: `${tag} Lỗi 1`, email: `reject@c1-${uid()}.invalid` });
  const f2 = await newStudent(page, { name: `${tag} Lỗi 2`, email: `reject@c2-${uid()}.invalid` });
  for (const f of [f1, f2]) {
    await api(page, 'POST', `/api/students/${f.id}/activate`);
    await waitStatus(page, f.id, 'failed');
    await setStudentEmail(page, f.id, freshEmail('loc')); // e-mail corrected
  }
  const ok = await activeStudent(page, { name: `${tag} Đã Kích Hoạt` });

  // 1. search, select all 3, bulk "Gửi lại", confirm
  await page.goto(T11);
  // the list reloads 250 ms after typing (and clears the selection): wait for the search answer before selecting
  const searched = page.waitForResponse((r) => r.url().includes('/api/students?') && r.url().includes('q='));
  await search(page, tag, 3);
  await searched;
  await page.getByRole('checkbox', { name: 'Chọn cả trang' }).check();
  await bulkBar(page).getByRole('button', { name: 'Gửi lại', exact: true }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg).toContainText('Gửi lại email cho 2 học viên? Mỗi học viên nhận một mật khẩu ngẫu nhiên mới.');
  await expect(dlg).toContainText('1 học viên sẽ được bỏ qua vì đang ở trạng thái khác.');
  await evidence(page, 'TC-071', 1);
  await dlg.getByRole('button', { name: 'Gửi lại' }).click();
  await expect(page.getByText('Gửi lại xong: 2 đã gửi email, 0 gửi email thất bại, 1 bỏ qua.')).toBeVisible({ timeout: 30_000 });
  await expect(row(page, f1.name).getByText('Đã kích hoạt', { exact: true })).toBeVisible();
  await expect(row(page, f2.name).getByText('Đã kích hoạt', { exact: true })).toBeVisible();
  await evidence(page, 'TC-071', 2);

  // 2. only the activated one
  await page.reload();
  const searched2 = page.waitForResponse((r) => r.url().includes('/api/students?') && r.url().includes('q='));
  await search(page, tag, 3);
  await searched2;
  await page.getByRole('checkbox', { name: `Chọn ${ok.name}` }).check();
  await bulkBar(page).getByRole('button', { name: 'Gửi lại', exact: true }).click();
  await expect(page.getByText('Không có học viên Gửi email thất bại nào trong các học viên đã chọn.')).toBeVisible();
  await evidence(page, 'TC-071', 3);
  await ctx.close();
});
