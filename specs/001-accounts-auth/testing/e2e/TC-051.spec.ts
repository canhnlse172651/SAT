import { test, expect } from '@playwright/test';
import { activate, evidence, getStudent, newStudent, row, seedGvPage, signedInPage, T11 } from './helpers';

test('[001:AC-12.2] [001:AC-12.3] [001:AC-12.5] TC-051 Khóa tài khoản HV đang đăng nhập: hộp thoại, Đã khóa, HV về A01', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const hv = await activate(page, await newStudent(page, { name: 'Sẽ Bị Khóa', phone: '0911222333', note: 'Ghi chú TC051' }));
  const two = await signedInPage(browser, hv.email, hv.password!);

  // 1. "Khóa tài khoản", read, confirm
  await page.goto(T11);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(hv.email);
  const r = row(page, hv.email);
  await r.getByRole('button', { name: `Khóa tài khoản ${hv.name}` }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg).toContainText(hv.name);
  await expect(dlg).toContainText(hv.email);
  await expect(dlg).toContainText('Học viên sẽ bị đăng xuất khỏi mọi thiết bị.');
  await expect(dlg).toContainText('Thông tin, bài nộp, điểm và các lớp của học viên được giữ nguyên.');
  await evidence(page, 'TC-051', 1);
  await dlg.getByRole('button', { name: 'Khóa tài khoản' }).click();
  await expect(r.getByText('Đã khóa', { exact: true })).toBeVisible();
  await expect(r).toContainText('0911222333');
  const s = await getStudent(page, hv.id);
  expect([s.status, s.displayName, s.email, s.phone, s.note]).toEqual(['locked', hv.name, hv.email, '0911222333', 'Ghi chú TC051']);
  await evidence(page, 'TC-051', 2);

  // 2. the HV taps a tab
  await two.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(two.page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await expect(two.page.getByText('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.')).toBeVisible();
  await evidence(two.page, 'TC-051', 3);
  await two.ctx.close();
  await ctx.close();
});
