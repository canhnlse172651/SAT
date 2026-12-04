import { expect, test } from '@playwright/test';
import { DESKTOP, S02, classWithSet, closeOpened, evidence, expectOfflineState, gvPage, hvPage, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.1] TC-026 reload of S02 without network: within 3 s the full-window "Không có kết nối mạng" state with the SAT logo and "Thử lại", same address', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const h = await hvPage(browser, {}, data.students[0]);
  // Đã mở SAT một lần (service worker đã kích hoạt)
  await h.page.goto(S02(data.cls));
  await expect(h.page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await waitSw(h.page);
  const url = h.page.url();
  // 1. setOffline(true)
  await h.ctx.setOffline(true);
  // 2. Tải lại S02
  const t0 = Date.now();
  await h.page.reload();
  await expect(offlineHeading(h.page)).toBeVisible({ timeout: 3000 });
  const ms = Date.now() - t0;
  console.log('TC-026 offline state after', ms, 'ms');
  expect(ms).toBeLessThanOrEqual(3000);
  await expectOfflineState(h.page);
  // the SAT logo (汉 icon), full window, no browser error page, same address
  const logo = h.page.locator('img.logo');
  await expect(logo).toBeVisible();
  expect(await logo.getAttribute('src')).toBe('/icons/icon-192.png');
  expect(await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(192);
  const main = (await h.page.getByRole('alert').boundingBox())!;
  const vp = h.page.viewportSize()!;
  expect(main.width).toBeGreaterThan(vp.width * 0.8);
  await expect(h.page.getByText(/ERR_INTERNET_DISCONNECTED|This site can.t be reached|No internet/)).toHaveCount(0);
  expect(h.page.url()).toBe(url);
  await evidence(h.page, 'TC-026', 1);
});
