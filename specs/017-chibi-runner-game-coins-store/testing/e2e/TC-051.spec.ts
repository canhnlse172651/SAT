import { expect, test } from '@playwright/test';
import { Bot, closeOpened, endRun3d, evidence, newHv, openLobby, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-95 / V26-96: sảnh chờ S27, lượt 3D.
test('[017:AC-7.4] TC-051 đã đủ 300 xu hôm nay: vẫn chơi được, cộng 0 xu', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000, earnedToday: 300 });
  await openLobby(page);
  await expect(page.getByText('Hôm nay: 300/300 xu')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled();
  await evidence(page, 'TC-051', 1);
  await start3d(page, { lobby: false });
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  await bot.until((s) => s.coins >= 1, 40_000, 100);
  try {
    await endRun3d(page, bot);
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel.getByText('Được cộng: 0 xu (đã đạt giới hạn 300 xu hôm nay)')).toBeVisible({ timeout: 15_000 });
    await expect(panel.getByText('1.000 xu', { exact: true })).toBeVisible();
    await evidence(page, 'TC-051', 2);
  } finally {
    await serverClockReset(page);
  }
});
