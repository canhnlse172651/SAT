import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gameState, newHv, start3d, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.10] TC-064 giới hạn khi chuyển sang Chế độ đơn giản từ hộp thoại chạy chậm', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  for (let k = 0; k < 118; k += 10)
    await Promise.all(Array.from({ length: Math.min(10, 118 - k) }, () => startRun(page, { mode: 'simple', level: 1, sound: false })));
  await start3d(page); // lượt 119
  // khung hình tụt: 200 ms mỗi khung
  const dialog = page.getByRole('dialog').filter({ hasText: 'Chuyển sang Chế độ đơn giản' });
  for (let k = 0; k < 60 && !(await dialog.isVisible()); k++) {
    await page.clock.fastForward(200);
    if (k % 5 === 4) await page.waitForTimeout(100);
  }
  await expect(dialog).toBeVisible();
  expect((await startRun(page, { mode: 'simple', level: 1, sound: false })).status).toBe(201); // lượt 120
  const posts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/result')) posts.push(r.url());
  });
  await dialog.getByRole('button', { name: 'Chuyển sang Chế độ đơn giản' }).click();
  await expect(dialog.getByRole('alert').or(dialog.getByText('Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.'))).toContainText(
    'Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.',
  );
  await page.clock.runFor(200);
  expect((await gameState(page)).phase).toBe('paused');
  expect(posts).toEqual([]);
  await evidence(page, 'TC-064', 1);
  await dialog.getByRole('button', { name: 'Tiếp tục chơi' }).click();
  const cd = page.locator('.run-hud__countdown');
  const seen: string[] = [];
  for (let k = 0; k < 3; k++) {
    await page.clock.runFor(100);
    await page.waitForTimeout(150);
    seen.push((await cd.innerText()).trim());
    await page.clock.runFor(900);
  }
  expect(seen).toEqual(['3', '2', '1']);
  await page.clock.runFor(300);
  expect((await gameState(page)).phase).toBe('running');
  await evidence(page, 'TC-064', 2);
});
