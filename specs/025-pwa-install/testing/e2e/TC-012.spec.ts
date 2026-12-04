import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gvPage, hvPage, installButton } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.4] TC-012 desktop Chromium without an install offer, not iPhone / iPad: no "Cài ứng dụng" for GV (T01) nor HV (S01)', async ({ browser }) => {
  // 1. GV mở T01
  const g = await gvPage(browser);
  await g.page.goto('/gv');
  await expect(g.page).toHaveTitle(/Dashboard/);
  await g.page.waitForTimeout(1500);
  await expect(installButton(g.page)).toHaveCount(0);
  await expect(g.page.getByText('Cài ứng dụng')).toHaveCount(0);
  await evidence(g.page, 'TC-012', 'T01');
  // 2. HV mở S01
  const h = await hvPage(browser);
  await h.page.goto('/hv');
  await expect(h.page).toHaveTitle(/Lớp của tôi/);
  await h.page.waitForTimeout(1500);
  await expect(installButton(h.page)).toHaveCount(0);
  await evidence(h.page, 'TC-012', 'S01');
});
