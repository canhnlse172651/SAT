import { expect, test, type Page } from '@playwright/test';
import { A05, lanPage, loginUi, newPage, setupA, shot } from './helpers';

async function logout(page: Page, account: string) {
  await page.goto(account);
  await page.waitForLoadState('networkidle');
  const btn = page.getByRole('button', { name: 'Đăng xuất', exact: true });
  await expect(btn.first()).toBeVisible();
  console.log('logout buttons', await btn.count(), page.url());
  await btn.last().click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(/\/dang-nhap/);
}

test('TC006 [008:AC-9.5] [001:AC-5.5] [001:AC-16.4] [001:AC-20.4] Người chưa đăng nhập mở S09 / T04 tab Xếp hạng → A01 rồi trở lại đúng màn theo vai trò; GV mở S01/S02/S11 → T01, mở S13 → A05', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const { L, B } = await setupA(lan, browser);
  const { page } = await newPage(browser, { width: 390, height: 844 });

  // 1. Signed out → S09 → A01.
  await page.goto(`/hv/xep-hang?lop=${L}`);
  await expect.soft(page).toHaveURL(/\/dang-nhap/);
  await shot(page, 'TC006', 1);
  // 2. HV signs in → back to S09 of the class.
  await loginUi(page, 'hv1@sat.dev', 'HocVien2026');
  await expect.soft(page).toHaveURL(new RegExp(`/hv/xep-hang\\?lop=${L}$`));
  await expect.soft(page.getByRole('heading', { name: 'Bảng xếp hạng lớp' })).toBeVisible();
  await expect.soft(page.getByRole('link', { name: 'Vị trí của tôi' })).toBeVisible();
  await shot(page, 'TC006', 2);

  // 3. Logout from S10, open T04 tab Xếp hạng, GV signs in → T04 Xếp hạng.
  await logout(page, '/hv/ho-so');
  await expect.soft(page.getByText('Đã đăng xuất.', { exact: true })).toBeVisible();
  await shot(page, 'TC006', '3a');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`/gv/lop-hoc/${L}?tab=xep-hang`);
  await expect.soft(page).toHaveURL(/\/dang-nhap/);
  await loginUi(page, 'lan@sat.dev', 'LanHSK2026');
  await expect.soft(page).toHaveURL(new RegExp(`/gv/lop-hoc/${L}\\?tab=xep-hang$`));
  await expect
    .soft(page.getByRole('tab', { name: 'Xếp hạng' }))
    .toHaveAttribute('aria-selected', 'true');
  await expect.soft(page.getByRole('heading', { name: /Lớp HSK1-A Sáng/ })).toBeVisible();
  await shot(page, 'TC006', '3b');

  // 4. Logout, open S09, GV signs in → T01.
  await logout(page, '/gv/tai-khoan');
  await page.goto(`/hv/xep-hang?lop=${L}`);
  await expect.soft(page).toHaveURL(/\/dang-nhap/);
  await loginUi(page, 'lan@sat.dev', 'LanHSK2026');
  await expect.soft(page).toHaveURL(/\/gv$/);
  await shot(page, 'TC006', 4);

  // 5. GV opens S01 / S02 / S11 → T01.
  for (const [n, path] of [
    ['5a', '/hv'],
    ['5b', `/hv/lop/${L}`],
    ['5c', `/hv/lop/${L}/bai/${B}`],
  ] as const) {
    await page.goto(path);
    await expect.soft(page).toHaveURL(/\/gv$/);
    await expect.soft(page.getByRole('heading', { name: 'Lớp của tôi' })).toHaveCount(0);
    await shot(page, 'TC006', n);
  }
  // 6. GV opens S13 → A05.
  await page.goto('/tu-hoc');
  await expect.soft(page.getByRole('heading', { name: A05 })).toBeVisible();
  await shot(page, 'TC006', 6);
});
