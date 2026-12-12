import { test, expect } from '@playwright/test';
import { activeStudent, api, evidence, newGvPage, signedInPage } from './helpers';

test('[001:AC-20.1] [001:AC-20.3] [001:AC-20.7] TC-074 Tab "Tự học" ở mọi màn hình HV; mở S13 không cần lớp; sau khóa / mở khóa', async ({ browser }) => {
  const g = await newGvPage(browser, 'Cô Tự Học');
  const hv = await activeStudent(g.page, { name: 'Không Có Lớp' });

  // 1. sign in, look at the tab bar on S01 and S10
  const u = await signedInPage(browser, hv.email, hv.password!);
  const tabs = u.page.getByRole('navigation', { name: 'Thanh tab' });
  await expect(u.page).toHaveURL(/\/hv$/);
  await evidence(u.page, 'TC-074', 1);
  await expect.soft(tabs.getByRole('link', { name: 'Tự học' }), 'S01: tab "Tự học" — D-REL-1').toBeVisible();
  await tabs.getByRole('link', { name: 'Tài khoản' }).click();
  await expect(u.page).toHaveURL(/\/hv\/ho-so$/);
  await evidence(u.page, 'TC-074', 2);
  await expect.soft(tabs.getByRole('link', { name: 'Tự học' }), 'S10: tab "Tự học" — D-REL-1').toBeVisible();

  // 2. tap "Tự học" → S13 without any class
  await tabs.getByRole('link', { name: 'Tự học' }).click({ timeout: 5_000 });
  await expect(u.page).toHaveURL(/\/tu-hoc$/);
  await u.ctx.close();

  // 3. lock, unlock, sign in again, tap "Tự học"
  await api(g.page, 'POST', `/api/students/${hv.id}/lock`);
  await api(g.page, 'POST', `/api/students/${hv.id}/unlock`);
  const again = await signedInPage(browser, hv.email, hv.password!);
  await again.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tự học' }).click();
  await expect(again.page).toHaveURL(/\/tu-hoc$/);
  await again.ctx.close();
  await g.ctx.close();
});
