import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play, simplePlay, voc30Words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.9] TC-058 trả lời theo tốc độ thật (≥ 1,6 giây) không bị từ chối', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simplePlay(page, voc30Words(), 7);
  await expect(page.getByText('Được cộng: 35 xu')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Không ghi nhận được kết quả lượt chơi này.')).toHaveCount(0);
  await evidence(page, 'TC-058');
});
