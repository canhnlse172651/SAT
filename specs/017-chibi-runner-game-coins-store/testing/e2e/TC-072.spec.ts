import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gameState, MAP, newHv, openLobby, quietMap, S24, shortRun, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-8.2] TC-072 số dư "1.250 xu" ở S26, sảnh chờ, S24 và bảng "Kết thúc lượt"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await quietMap(page);
  await page.goto(MAP);
  await expect(page.getByText('1.250 xu', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-072', 1);
  await openLobby(page);
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await page.goto(S24);
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-072', 2);
  // V26-96: lượt 3D rất ngắn thu 0 xu
  await shortRun(page, { runMs: 300 });
  expect((await gameState(page)).coins).toBe(0);
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText('1.250 xu', { exact: true })).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-072', 3);
});
