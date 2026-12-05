import { expect, test } from '@playwright/test';
import { Bot, closeOpened, endRun3d, gameState, evidence, newHv, openLobby, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-6.4] TC-043 lượt ngắn hơn kỷ lục: không "Kỷ lục mới!", kỷ lục giữ', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await wallet(page, { best: 860 });
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  await bot.until((s) => s.distance >= 300, 120_000, 50);
  await endRun3d(page, bot);
  const d = (await gameState(page)).distance;
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText(`${d} m`, { exact: true })).toBeVisible();
  await expect(panel.getByText(/^Được cộng/)).toBeVisible({ timeout: 15_000 });
  await expect(panel.getByText('Kỷ lục mới!')).toHaveCount(0);
  await evidence(page, 'TC-043', 1);
  await page.clock.resume();
  await openLobby(page);
  await expect(page.getByText('Kỷ lục: 860 m')).toBeVisible();
  await evidence(page, 'TC-043', 2);
  await serverClockReset(page);
});
