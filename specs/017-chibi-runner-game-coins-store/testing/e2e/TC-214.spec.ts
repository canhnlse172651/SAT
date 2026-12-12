import { expect, test } from '@playwright/test';
import { closeOpened, evidence, expectScene3dError, MAP, newHv, openLobby, playButton, quietMap } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.17][017:AC-12.13] TC-214 phần 3D của S23 vẫn lỗi: tải lại trang một lần mỗi thẻ, rồi màn hình lỗi 3D', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await quietMap(page);
  const reqs: number[] = [];
  await page.route('**/runner-scene*.js', (r) => {
    reqs.push(Date.now());
    return r.abort();
  });
  let loads = 0;
  page.on('load', () => loads++);
  // 1 – 2. "Vào chơi" → 3 yêu cầu → tải lại đúng một lần → S26
  await openLobby(page);
  expect(await page.evaluate(() => sessionStorage.getItem('sat.chunkReload'))).toBeNull();
  const loads0 = loads;
  await playButton(page).click();
  await expect(page).toHaveURL(new RegExp(MAP + '$'), { timeout: 30_000 });
  await page.waitForTimeout(1500);
  console.log('bước 1: yêu cầu', reqs.length, 'mốc (ms)', reqs.map((t) => t - reqs[0]!).join(','), 'tải lại', loads - loads0);
  expect.soft(reqs.length).toBe(3);
  expect(loads - loads0, 'tải lại đúng một lần').toBe(1);
  expect(await page.evaluate(() => sessionStorage.getItem('sat.chunkReload'))).not.toBeNull();
  await expect(page.locator('[data-scene3d="error"]').filter({ hasText: 'Không tải được hình 3D' })).toHaveCount(0);
  await evidence(page, 'TC-214', 1);
  // 3. mở lại sảnh, "Vào chơi" (cùng thẻ): không tải lại, 3 yêu cầu → màn hình lỗi 3D
  await openLobby(page);
  const loads1 = loads;
  const n1 = reqs.length;
  await playButton(page).click();
  await expectScene3dError(page, 20_000);
  console.log('bước 3: yêu cầu', reqs.length - n1, 'tải lại', loads - loads1 - 0);
  expect(reqs.length - n1).toBe(3);
  expect(loads - loads1, 'không tải lại nữa').toBe(0);
  await evidence(page, 'TC-214', 2);
});
