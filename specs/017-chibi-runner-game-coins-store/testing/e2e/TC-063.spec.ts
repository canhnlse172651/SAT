import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.10] TC-063 "Chơi lại" bị giới hạn: ở lại bảng "Kết thúc lượt" với thông báo', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  for (let k = 0; k < 118; k += 10)
    await Promise.all(Array.from({ length: Math.min(10, 118 - k) }, () => startRun(page, { mode: 'simple', level: 1, sound: false })));
  await openLobby(page);
  await play(page, '3D'); // lượt 119
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel).toBeVisible();
  expect((await startRun(page, { mode: 'simple', level: 1, sound: false })).status).toBe(201); // lượt 120
  await panel.getByRole('button', { name: 'Chơi lại' }).click();
  await expect(panel.getByRole('alert')).toHaveText('Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.');
  await expect(panel).toBeVisible();
  await evidence(page, 'TC-063');
});
