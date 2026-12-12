import { expect, test } from '@playwright/test';
import { closeOpened, evidence, expectScene3dError, MAP, newHv, openLobby, playButton, presetChunkReload, quietMap } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.10][017:AC-12.17] TC-205 phần 3D của S23 không tải được: 3 lần thử, không tải lại, rồi màn hình lỗi 3D', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await presetChunkReload(page);
  const reqs: number[] = [];
  await page.route('**/runner-scene*.js', (r) => {
    reqs.push(Date.now());
    return r.abort();
  });
  let navs = 0;
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) navs++;
  });
  // 1. sảnh trò chạy, "Vào chơi"
  await openLobby(page);
  const navs0 = navs;
  await playButton(page).click();
  await expect(page).toHaveURL(/luot-choi/);
  // 2. số yêu cầu tệp, S23
  await expectScene3dError(page, 20_000);
  console.log('yêu cầu runner-scene', reqs.map((t) => t - reqs[0]!).join(','), 'điều hướng sau "Vào chơi"', navs - navs0);
  expect(reqs.length).toBe(3);
  expect(reqs[1]! - reqs[0]!).toBeGreaterThanOrEqual(400);
  expect(reqs[2]! - reqs[1]!).toBeGreaterThanOrEqual(1300);
  expect(navs - navs0, 'trang không tải lại').toBeLessThanOrEqual(1); // chỉ đổi đường dẫn trong SPA
  await expect(page.locator('[data-testid="run-stage"] canvas')).toHaveCount(0);
  await expect(page.locator('.run-hud')).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toHaveCount(0);
  await expect(page.getByText('Câu 1/10')).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Đáp án' })).toHaveCount(0);
  await evidence(page, 'TC-205', 1);
  // 3. "Lịch sử xu" trên S26 (sau khi về trang chủ)
  await page.getByRole('button', { name: 'Về trang chủ' }).or(page.getByRole('link', { name: 'Về trang chủ' })).first().click();
  await expect(page).toHaveURL(/\/hv$/);
  await quietMap(page);
  await page.goto(MAP);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const hist = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(hist).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(500);
  await expect(hist.locator('li')).toHaveCount(0);
  await evidence(page, 'TC-205', 2);
});
