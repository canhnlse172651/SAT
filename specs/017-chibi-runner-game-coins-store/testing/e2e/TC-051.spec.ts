import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play, simplePlay, voc30Words, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.4] TC-051 đã đủ 300 xu hôm nay: vẫn chơi được, cộng 0 xu', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000, earnedToday: 300 });
  await openLobby(page);
  await expect(page.getByText('Hôm nay: 300/300 xu')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled();
  await evidence(page, 'TC-051', 1);
  await play(page, 'Chế độ đơn giản');
  await simplePlay(page, voc30Words(), 7);
  await expect(page.getByText('Được cộng: 0 xu (đã đạt giới hạn 300 xu hôm nay)')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' }).getByText('1.000 xu', { exact: true })).toBeVisible();
  await evidence(page, 'TC-051', 2);
});
