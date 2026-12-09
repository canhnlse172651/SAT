import { expect, test } from '@playwright/test';
import { S02, T04, classWithSet, closeOpened, evidence, gvPage, hvPage } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-8.7] TC-052 in a normal browser tab there is no "Quay lại" in the S02 / T04 header; headers as before', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser);
  const data = await classWithSet(g.page);
  // 1. HV mở S02
  const h = await hvPage(browser, {}, data.students[0]);
  await h.page.goto('/hv');
  await h.page.goto(S02(data.cls));
  await expect(h.page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await h.page.waitForTimeout(800);
  await expect(h.page.getByRole('banner').getByRole('button', { name: 'Quay lại' })).toHaveCount(0);
  await expect(h.page.locator('.pwa-back')).toHaveCount(0);
  // V26-105 (017 AC-17.1): the HV header no longer has the cart "Cửa hàng" — the screen name is still there
  await expect(h.page.getByRole('banner').getByRole('heading', { level: 1, name: 'Trang lớp' })).toBeVisible();
  await expect(h.page.getByRole('banner').getByRole('link', { name: 'Cửa hàng' })).toHaveCount(0);
  await evidence(h.page, 'TC-052', 'S02');
  // 2. GV mở T04
  await g.page.goto('/gv/lop-hoc');
  await g.page.goto(T04(data.cls));
  await expect(g.page.getByRole('tablist', { name: 'Chi tiết lớp' })).toBeVisible();
  await expect(g.page.getByRole('banner').getByRole('button', { name: 'Quay lại' })).toHaveCount(0);
  await expect(g.page.locator('.pwa-back')).toHaveCount(0);
  await expect(g.page.getByRole('banner').getByRole('navigation', { name: 'Vị trí' })).toBeVisible();
  await evidence(g.page, 'TC-052', 'T04');
});
