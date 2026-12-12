import { test, expect } from '@playwright/test';
import { evidence, GV_VIEW, newPage, SEED_GV, signIn, T11 } from './helpers';

test('[001:AC-5.6] TC-022 Hai phiên song song của GV; đăng xuất một phiên không ảnh hưởng phiên kia', async ({ browser }) => {
  const one = await newPage(browser, GV_VIEW);
  const two = await newPage(browser, GV_VIEW);
  await signIn(one.page, SEED_GV.email, SEED_GV.password);
  await expect(one.page).toHaveURL(/\/gv(\/|$)/);
  await signIn(two.page, SEED_GV.email, SEED_GV.password);
  await expect(two.page).toHaveURL(/\/gv(\/|$)/);
  // both in use at the same time
  await one.page.goto(T11);
  await expect(one.page.getByRole('heading', { name: 'Học viên', level: 1 })).toBeVisible();
  await two.page.goto(T11);
  await expect(two.page.getByRole('heading', { name: 'Học viên', level: 1 })).toBeVisible();

  // 2. log out in context 1 (T17)
  await one.page.goto('/gv/tai-khoan');
  await one.page.getByRole('button', { name: 'Đăng xuất' }).click();
  await one.page.getByRole('alertdialog').getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(one.page).toHaveURL(/\/dang-nhap/);

  // 3. context 2 keeps working on T11
  await two.page.goto(T11);
  await expect(two.page.getByRole('heading', { name: 'Học viên', level: 1 })).toBeVisible();
  await two.page.getByRole('searchbox', { name: 'Tìm học viên' }).fill('Học viên Một');
  await expect(two.page.getByRole('row').filter({ hasText: 'hv1@sat.dev' })).toBeVisible();
  await expect(two.page).toHaveURL(/\/gv\/hoc-vien/);
  await evidence(two.page, 'TC-022', 1);
  await one.ctx.close();
  await two.ctx.close();
});
