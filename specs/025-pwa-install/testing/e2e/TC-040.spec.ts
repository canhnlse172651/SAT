import { expect, test } from '@playwright/test';
import { DESKTOP, HV_LOGIN, api, classWithSet, closeOpened, evidence, gvPage, loginOnA01, logout, newCtx } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-6.5] TC-040 installed app on a shared device: hv1 used S01, S10, signs out; hv2 signs in and sees only hv2\'s name, classes and profile', async ({ browser }) => {
  test.setTimeout(120_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  // a class only hv1 is in (so the class names tell the two accounts apart)
  const ids = (await api<{ items: { id: string; email: string; displayName: string }[] }>(g.page, 'GET', '/api/students')).items;
  const hv1 = ids.find((s) => s.email === 'hv1@sat.dev')!;
  const hv2 = ids.find((s) => s.email === 'hv2@sat.dev')!;
  const only1 = await classWithSet(g.page, [hv1.id]);
  const only1Name = (await api<{ name: string }>(g.page, 'GET', `/api/classes/${only1.cls}`)).name;
  const { page } = await newCtx(browser, { installed: true });
  // hv1 đã dùng S01, S10
  await page.goto('/');
  await loginOnA01(page, ...HV_LOGIN(1));
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page.getByText(only1Name).first()).toBeVisible();
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  await expect(page.getByText(hv1.displayName).filter({ visible: true }).first()).toBeVisible();
  // 1. Đăng xuất hv1
  await logout(page);
  // 2. Đăng nhập hv2, mở S01, S10
  await loginOnA01(page, ...HV_LOGIN(2));
  // (001 sends the next sign-in back to the screen of the sign-out, S10 here — observation in the run report)
  await expect(page).toHaveURL(/\/hv(\/ho-so)?$/);
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Lớp của tôi' }).click();
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await page.waitForTimeout(1000);
  await expect(page.getByText(only1Name)).toHaveCount(0);
  await expect(page.getByText(hv1.displayName)).toHaveCount(0);
  await evidence(page, 'TC-040', 'S01');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  await expect(page.getByText(hv2.displayName).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText(hv1.displayName)).toHaveCount(0);
  await expect(page.getByText('hv1@sat.dev')).toHaveCount(0);
  await evidence(page, 'TC-040', 'S10');
});
