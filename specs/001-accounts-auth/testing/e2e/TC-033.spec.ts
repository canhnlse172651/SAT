import { test, expect } from '@playwright/test';
import { api, clearThrottles, evidence, freshEmail, GV_VIEW, newPage, outbox, seedGvPage, signIn, T11 } from './helpers';

test('[001:AC-8.1] [001:AC-8.2] [001:AC-10.3] TC-033 Thêm một HV ở T12: Chưa kích hoạt, không gửi thư, chưa đăng nhập được', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const email = freshEmail('binh');
  await page.goto(T11);
  await page.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByRole('tab', { name: 'Thêm từng người' })).toHaveAttribute('aria-selected', 'true');
  await dlg.getByRole('textbox', { name: 'Họ tên', exact: true }).fill('Trần Thị Bình');
  await dlg.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
  await dlg.getByRole('textbox', { name: 'Số điện thoại', exact: true }).fill('+84901234567');
  await dlg.getByRole('textbox', { name: 'Ghi chú', exact: true }).fill('Lớp tối');
  await dlg.getByRole('contentinfo').getByRole('button', { name: 'Thêm học viên' }).click();

  const added = dlg.getByRole('list', { name: 'Học viên vừa thêm' });
  await expect(dlg.getByRole('heading', { name: /^Vừa thêm/ })).toBeVisible();
  const item = added.getByRole('listitem').filter({ hasText: email });
  await expect(item).toContainText('Trần Thị Bình');
  await expect(item).toContainText('Chưa kích hoạt');
  await expect(dlg.getByText('Học viên chỉ đăng nhập được sau khi bạn bấm Kích hoạt ở danh sách học viên.')).toBeVisible();
  // the form is empty again
  for (const name of ['Họ tên', 'Email', 'Số điện thoại', 'Ghi chú'])
    await expect(dlg.getByRole('textbox', { name, exact: true })).toHaveValue('');
  await evidence(page, 'TC-033', 1);

  const s = (await api(page, 'GET', `/api/students?q=${encodeURIComponent(email)}`)).items[0];
  expect(s.status).toBe('pending');
  expect(s.phone).toBe('+84901234567');
  await page.waitForTimeout(3_000);
  expect(await outbox(page, email)).toHaveLength(0);

  const hv = await newPage(browser);
  await hv.page.goto('/dang-nhap');
  await clearThrottles(hv.page);
  await signIn(hv.page, email, 'Matkhau123');
  await expect(hv.page.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();
  await evidence(hv.page, 'TC-033', 2);
  await hv.ctx.close();
  await ctx.close();
  void GV_VIEW;
});
