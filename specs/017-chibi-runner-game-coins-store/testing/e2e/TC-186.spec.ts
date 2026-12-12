import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, expectScene3dError, loseContext, newHv, presetChunkReload, S24, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-96 / V26-99: mất ngữ cảnh không khôi phục → màn hình lỗi 3D sau 3 giây; phần 3D không tải được → 3 lần thử rồi lỗi.
test('[017:AC-21.6] TC-186 S24: mất ngữ cảnh quá 3 giây hoặc phần 3D không tải được → màn hình lỗi 3D', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const fig0 = JSON.stringify((await api(page, 'GET', '/api/game')).figure ?? null);
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Phụ kiện' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Đôi cánh,/ }).click();
  // 2. mất ngữ cảnh, không restoreContext()
  await loseContext(page, '[data-booth]');
  await page.waitForTimeout(1000);
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await expect(booth).toBeAttached();
  await evidence(page, 'TC-186', '1-1s');
  await page.waitForTimeout(2500);
  await expectScene3dError(page, 2000);
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quay lại' }).or(page.getByRole('link', { name: 'Quay lại' })).first()).toBeVisible();
  await expect(page.locator('[data-booth="2d"]')).toHaveCount(0);
  await evidence(page, 'TC-186', '2-3.5s');
  // 3. mở lại S24 (thẻ mới), hủy mọi lần tải booth-scene*.js, sat.chunkReload đặt sẵn
  const p2 = await ctx.newPage();
  await presetChunkReload(p2);
  const reqs: number[] = [];
  await p2.route('**/booth-scene*.js', (r) => {
    reqs.push(Date.now());
    return r.abort();
  });
  let navs = 0;
  p2.on('load', () => navs++);
  await p2.goto(S24);
  await expectScene3dError(p2, 20_000);
  console.log('yêu cầu booth-scene', reqs.map((t) => t - reqs[0]!).join(','), 'điều hướng', navs);
  expect.soft(reqs.length, 'số yêu cầu booth-scene').toBe(3);
  expect.soft(reqs[1]! - reqs[0]!).toBeGreaterThanOrEqual(400);
  expect.soft(reqs[2]! - reqs[1]!).toBeGreaterThanOrEqual(1300);
  expect(navs, 'trang không tải lại').toBe(1);
  await expect(p2.locator('[data-booth="2d"]')).toHaveCount(0);
  await evidence(p2, 'TC-186', 3);
  expect(JSON.stringify((await api(p2, 'GET', '/api/game')).figure ?? null), 'nhân vật đã lưu không đổi').toBe(fig0);
});
