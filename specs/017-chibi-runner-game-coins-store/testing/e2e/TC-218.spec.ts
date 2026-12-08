import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, expectScene3dError, MAP, newHv, openFromList, quietMap, wallet } from './helpers';

test.afterAll(closeOpened);

async function storeFromS09(page: Page) {
  await page.goto('/hv/xep-hang');
  await page.getByRole('link', { name: 'Cửa hàng' }).or(page.getByRole('button', { name: 'Cửa hàng' })).first().click();
}
const gaps = (r: number[]) => r.slice(1).map((t, i) => t - r[i]!);

test('[017:AC-21.9] TC-218 phần 3D của S24: thử lại 2 lần, tải lại trang một lần mỗi thẻ, rồi màn hình lỗi 3D', async ({ browser }) => {
  test.setTimeout(180_000);
  // (a) hủy 2 lần đầu, lần 3 cho qua
  const a = await newHv(browser);
  await wallet(a.page, { balance: 1250 });
  const ra: number[] = [];
  await a.page.route('**/booth-scene*.js', (r) => {
    ra.push(Date.now());
    return ra.length <= 2 ? r.abort() : r.continue();
  });
  await storeFromS09(a.page);
  await expect(a.page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  console.log('(a) khoảng cách', gaps(ra).join(','));
  expect.soft(ra.length).toBe(3);
  expect.soft(gaps(ra)[0]).toBeGreaterThanOrEqual(400);
  expect.soft(gaps(ra)[1]).toBeGreaterThanOrEqual(1300);
  await expect(a.page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await evidence(a.page, 'TC-218', 'a');
  // (b) thẻ mới, hủy mọi lần tải
  const b = await newHv(browser);
  await wallet(b.page, { balance: 1250 });
  await quietMap(b.page);
  const rb: number[] = [];
  await b.page.route('**/booth-scene*.js', (r) => {
    rb.push(Date.now());
    return r.abort();
  });
  await b.page.goto('/hv/xep-hang');
  let loads = 0;
  b.page.on('load', () => loads++);
  await b.page.getByRole('link', { name: 'Cửa hàng' }).or(b.page.getByRole('button', { name: 'Cửa hàng' })).first().click();
  await expectScene3dError(b.page, 30_000);
  console.log('(b) yêu cầu', rb.length, 'mốc', rb.map((t) => t - rb[0]!).join(','), 'tải lại', loads, 'url', b.page.url());
  expect(loads, 'tải lại đúng một lần').toBe(1);
  expect.soft(rb.length).toBe(6);
  await expect(b.page).toHaveURL(/\/tu-hoc\/cua-hang$/);
  await evidence(b.page, 'TC-218', 'b');
  await b.page.getByRole('button', { name: 'Quay lại' }).or(b.page.getByRole('link', { name: 'Quay lại' })).first().click();
  await b.page.waitForTimeout(1500);
  console.log('(b) "Quay lại" →', b.page.url());
  await expect.soft(b.page, '"Quay lại" về S26 (AC-17.4)').toHaveURL(new RegExp(MAP + '$'));
  // (c) cùng thẻ: mở lại S24 → không tải lại, 3 yêu cầu → màn hình lỗi 3D
  const loads1 = loads;
  const n1 = rb.length;
  if (b.page.url().endsWith('/hv/xep-hang')) {
    await b.page.getByRole('link', { name: 'Cửa hàng' }).or(b.page.getByRole('button', { name: 'Cửa hàng' })).first().click();
  } else {
    await expect.poll(async () => b.page.getByRole('list', { name: 'Công trình trên bản đồ' }).count(), { timeout: 40_000 }).toBeGreaterThan(0);
    await openFromList(b.page, 'store');
  }
  await expect(b.page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 20_000 });
  await expectScene3dError(b.page, 20_000);
  console.log('(c) yêu cầu', rb.length - n1, 'tải lại', loads - loads1);
  expect(rb.length - n1).toBe(3);
  expect(loads - loads1, 'không tải lại nữa').toBe(0);
  await evidence(b.page, 'TC-218', 'c');
});
