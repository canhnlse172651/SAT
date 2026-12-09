import { expect, test } from '@playwright/test';
import { LOAD_ERROR, S12, closeAll, curriculum, evidence, hvPage, newClass, newGv, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-8.6] TC-028 S12 load error: message + "Thử lại", no partial data; retry shows the profile', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-028 HSK1-K12', -1);
  const { page } = await hvPage(browser, hv1.id);
  const route = `**/api/students/${hv2.id}/profile`;
  await page.route(route, (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}' }));
  // 1.
  await page.goto(S12(hv2.id));
  const s12 = page.locator('[data-screen="S12"]');
  await expect(s12.getByText(LOAD_ERROR, { exact: true })).toBeVisible();
  await expect(s12.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(s12.getByRole('heading', { level: 1 })).toHaveCount(0);
  await expect(s12.getByText('Lớp học chung')).toHaveCount(0);
  await expect(s12.getByText('Học viên Hai')).toHaveCount(0);
  await evidence(page, 'TC-028', 1);
  // 2.
  await page.unroute(route);
  await s12.getByRole('button', { name: 'Thử lại' }).click();
  await expect(s12.getByRole('heading', { level: 1 })).toHaveText('Học viên Hai');
  await expect(s12.getByRole('heading', { name: 'Lớp học chung (1)' })).toBeVisible();
  await expect(s12.locator('li.pf-class')).toContainText('TC-028 HSK1-K12');
  await evidence(page, 'TC-028', 2);
});
