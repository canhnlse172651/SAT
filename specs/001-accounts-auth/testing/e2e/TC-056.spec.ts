import { test, expect } from '@playwright/test';
import { call, evidence, seedGvPage, SEED_GV } from './helpers';

test('[001:AC-14.1] TC-056 T17: Họ tên, Email, ngày tạo; lưu Họ tên; Họ tên quá ngắn', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  try {
    // 1. open T17
    await page.goto('/gv/tai-khoan');
    const card = page.getByRole('region', { name: 'Hồ sơ' });
    const name = card.getByRole('textbox', { name: 'Họ tên', exact: true });
    await expect(name).toHaveValue(SEED_GV.name);
    await expect(card).toContainText(`Email: ${SEED_GV.email}`);
    await expect(card).toContainText(/Tạo tài khoản: \d{2}\/\d{2}\/\d{4}/);
    await evidence(page, 'TC-056', 1);

    // 2. "Cô Lan Anh"
    await name.fill('Cô Lan Anh');
    await card.getByRole('button', { name: 'Lưu họ tên' }).click();
    await expect(page.getByText('Đã lưu thay đổi.')).toBeVisible();
    await expect(page.getByRole('complementary').getByText('Cô Lan Anh', { exact: true })).toBeVisible();
    await evidence(page, 'TC-056', 2);

    // 3. "A"
    await name.fill('A');
    await card.getByRole('button', { name: 'Lưu họ tên' }).click();
    await expect(page.getByText('Họ tên phải có 2–100 ký tự.')).toBeVisible();
    await expect(page.getByRole('complementary').getByText('Cô Lan Anh', { exact: true })).toBeVisible();
    await evidence(page, 'TC-056', 3);
  } finally {
    // put the seed name back
    await call(page, 'PATCH', '/api/account/profile', { displayName: SEED_GV.name });
    await ctx.close();
  }
});
