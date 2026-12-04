import { expect, test } from '@playwright/test';
import { DESKTOP, S11, classWithSet, closeOpened, evidence, gvPage, hvPage, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.4] TC-030 "Thử lại" on S11: still offline → "Vẫn chưa có kết nối mạng."; back online → S11 at the same address, still signed in', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const h = await hvPage(browser, {}, data.students[0]);
  await h.page.goto(S11(data.cls, data.les));
  await expect(h.page).toHaveTitle(/Bài 1|Trang bài/);
  await waitSw(h.page);
  const url = h.page.url();
  // Trạng thái mất mạng trên S11
  await h.ctx.setOffline(true);
  await h.page.reload();
  await expect(offlineHeading(h.page)).toBeVisible({ timeout: 3000 });
  // 1. Chọn "Thử lại" khi vẫn offline
  await h.page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(h.page.getByText('Vẫn chưa có kết nối mạng.', { exact: true })).toBeVisible();
  await expect(offlineHeading(h.page)).toBeVisible();
  await evidence(h.page, 'TC-030', 1);
  // 2. setOffline(false), chọn "Thử lại"
  await h.ctx.setOffline(false);
  const retry = h.page.getByRole('button', { name: 'Thử lại' });
  // the state may already have reloaded by itself when the network came back (AC-5.5)
  if (await retry.isVisible().catch(() => false)) await retry.click().catch(() => undefined);
  await expect(offlineHeading(h.page)).toHaveCount(0, { timeout: 10_000 });
  expect(h.page.url()).toBe(url);
  await expect(h.page).toHaveTitle(/Bài 1|Trang bài/);
  await expect(h.page).not.toHaveURL(/dang-nhap/);
  await evidence(h.page, 'TC-030', 2);
});
