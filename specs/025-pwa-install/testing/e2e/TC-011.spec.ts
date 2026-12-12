import { expect, test } from '@playwright/test';
import { DESKTOP, S02, T04, classWithSet, closeOpened, evidence, gvPage, hvPage, installButton, offerInstall } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.3] TC-011 installed app (+ an offer, + iPhone for the HV): no "Cài ứng dụng" on T01, T04, S01, S02', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser, { viewport: DESKTOP, installed: true });
  const data = await classWithSet(g.page);
  // 1. GV mở T01, T04
  await g.page.goto('/gv');
  await expect(g.page).toHaveTitle(/Dashboard/);
  await offerInstall(g.page);
  await g.page.waitForTimeout(500);
  await expect(installButton(g.page)).toHaveCount(0);
  await g.page.goto(T04(data.cls));
  await expect(g.page.getByRole('tablist', { name: 'Chi tiết lớp' })).toBeVisible();
  await offerInstall(g.page);
  await g.page.waitForTimeout(500);
  await expect(installButton(g.page)).toHaveCount(0);
  await evidence(g.page, 'TC-011', 'T04');
  // 2. HV mở S01, S02 (iPhone user agent)
  const h = await hvPage(browser, { device: 'iphone', installed: true }, data.students[0]);
  await h.page.goto('/hv');
  await expect(h.page).toHaveTitle(/Lớp của tôi/);
  await offerInstall(h.page);
  await h.page.waitForTimeout(500);
  await expect(installButton(h.page)).toHaveCount(0);
  await h.page.goto(S02(data.cls));
  await expect(h.page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await h.page.waitForTimeout(500);
  await expect(installButton(h.page)).toHaveCount(0);
  await evidence(h.page, 'TC-011', 'S02');
});
