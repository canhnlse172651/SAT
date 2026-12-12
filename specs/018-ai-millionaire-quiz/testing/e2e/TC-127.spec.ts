import { expect, test } from '@playwright/test';
import { balanceOf, closeOpened, evidence, newHv, S25 } from './helpers';
import { recordClientEvents } from './ctx';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.6] [018:AC-14.7] [018:AC-14.11] [018:AC-14.9] TC-127 Phần 3D không bao giờ tải được: thử 3 lần, tải lại trang 1 lần, thử 3 lần nữa, rồi màn hình lỗi 3D (chunk)', async () => {
  const { page } = await newHv({ balance: 100 });
  const events = recordClientEvents(page);
  const loads: number[] = [];
  const tries: { at: number; load: number }[] = [];
  const alertsBefore: string[] = [];
  // a page (re)load = a main-frame document request
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame() && r.resourceType() === 'document') loads.push(Date.now());
  });
  await page.route('**/studio-scene*', (r) => {
    tries.push({ at: Date.now(), load: loads.length - 1 });
    return r.abort();
  });
  // sessionStorage of the tab is empty (new context)
  const t0 = Date.now();
  await page.goto(S25);
  const err = page.locator('[data-scene3d="error"]');
  // before the error shows: no error message on screen
  while (!(await err.count()) && Date.now() - t0 < 15_000) {
    const a = await page.getByRole('alert').allInnerTexts().catch(() => []);
    alertsBefore.push(...a.filter((x) => x.trim()));
    await page.waitForTimeout(150);
  }
  await expect(err).toBeVisible({ timeout: 1000 });
  await page.waitForTimeout(2500); // nothing else happens (no second reload)
  const perLoad = [0, 1, 2].map((l) => tries.filter((t) => t.load === l).map((t) => t.at - (loads[l] ?? t0)));
  console.log('loads', loads.length, 'tries per page load (ms after load)', JSON.stringify(perLoad));
  console.log('client-events', JSON.stringify(events.map((e) => e.body)));
  console.log('alerts before error', JSON.stringify(alertsBefore));
  await expect(page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
  await expect(page.getByRole('alert').filter({ hasText: 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(err.locator('.scene3d-error__skeleton')).toBeAttached();
  await expect(page.getByText(/Thể lệ · Bước/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
  await evidence(page, 'TC-127', 1);
  // main-frame navigations: the goto + one reload
  expect(loads.length, 'trang tải lại đúng 1 lần').toBe(2);
  expect(alertsBefore, 'không thông báo lỗi trước màn hình lỗi').toEqual([]);
  expect(events.length).toBe(1);
  expect(events[0]!.body['reason']).toBe('chunk');
  expect(events[0]!.body['screen']).toBe('S25');
  expect.soft(perLoad[0]!.length, 'lần tải đầu: 3 lần thử (0 / ~0,5 / ~1,5 s)').toBe(3);
  expect.soft(perLoad[1]!.length, 'sau khi tải lại: 3 lần thử').toBe(3);
  // 3.
  await page.getByRole('button', { name: 'Về trang chủ' }).click();
  await expect(page).toHaveURL(/\/hv$/);
  expect(await balanceOf(page)).toBe(100);
  await evidence(page, 'TC-127', 2);
});
