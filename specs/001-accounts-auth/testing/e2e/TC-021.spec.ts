import { test, expect, type Page } from '@playwright/test';
import { activeStudent, evidence, GV_VIEW, logoutApi, newGvPage, seedGvPage, signIn } from './helpers';

test.use({ viewport: GV_VIEW });

async function openAndSignIn(page: Page, path: string, email: string, password: string) {
  await page.goto(path);
  await expect(page).toHaveURL(/\/dang-nhap/);
  await expect(page.getByRole('heading', { name: 'Đăng nhập', level: 1 })).toBeVisible();
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
  await page.getByRole('textbox', { name: 'Mật khẩu', exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page).not.toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await expect(page.getByRole('main')).toBeVisible();
}

test('[001:AC-5.5] [001:AC-20.8] TC-021 Chưa đăng nhập mở màn hình cần đăng nhập → A01 → đúng màn hình hoặc trang chủ theo vai trò', async ({ page, browser }) => {
  const g = await newGvPage(browser, 'Cô Quay Lại');
  await g.ctx.close();
  const seed = await seedGvPage(browser);
  const hv = await activeStudent(seed.page);
  await seed.ctx.close();

  // 1. GV → /gv/hoc-vien → T11
  await openAndSignIn(page, '/gv/hoc-vien', g.gv.email, g.gv.password);
  await expect(page).toHaveURL(/\/gv\/hoc-vien$/);
  await expect(page.getByRole('heading', { name: 'Học viên', level: 1 })).toBeVisible();
  await evidence(page, 'TC-021', 1);

  // 2. GV → /tu-hoc → T01 (not S13)
  await logoutApi(page);
  await openAndSignIn(page, '/tu-hoc', g.gv.email, g.gv.password);
  await expect(page).toHaveURL(/\/gv(\/|$)/);
  await expect(page).not.toHaveURL(/\/tu-hoc/);
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
  await expect.soft(page, 'AC-20.8: GV → T01 (/gv) — D-REL-1').toHaveURL(/\/gv$/);
  await evidence(page, 'TC-021', 2);

  // 3. HV → /tu-hoc → S13
  await logoutApi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openAndSignIn(page, '/tu-hoc', hv.email, hv.password!);
  await expect.soft(page, 'AC-20.8: HV → S13 (/tu-hoc) — D-REL-1').toHaveURL(/\/tu-hoc$/);
  await evidence(page, 'TC-021', 3);

  // 4. HV → /gv/hoc-vien → S01
  await logoutApi(page);
  await openAndSignIn(page, '/gv/hoc-vien', hv.email, hv.password!);
  await expect(page).toHaveURL(/\/hv$/);
  await evidence(page, 'TC-021', 4);
});
