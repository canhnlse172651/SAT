import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play, simplePlay, voc30Words, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.3] TC-050 lượt vượt giới hạn: "Được cộng: 10 xu (đã đạt giới hạn 300 xu hôm nay)"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000, earnedToday: 290 });
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simplePlay(page, voc30Words(), 7);
  await expect(page.getByText('Được cộng: 10 xu (đã đạt giới hạn 300 xu hôm nay)')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' }).getByText('1.010 xu', { exact: true })).toBeVisible();
  await evidence(page, 'TC-050');
});
