import { expect, test } from '@playwright/test';
import { HD, MAP, channelIcon, channelTab, city, closeOpened, evidence, openCity, panel, sameHv } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-12.6] TC-095 (V26-96) without 3D S26 shows only 019\'s error screen — no chat panel, no chat frame, no round chat button; with WebGL the "Kênh chung" round button opens the panel', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a] } = await city(browser, ['Trần An'], [{ viewport: HD, noWebGL: true }]);
  // 1. no 3D
  await a!.page.goto(MAP);
  const err = a!.page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 30_000 });
  await expect(err.getByText('Không tải được hình 3D')).toBeVisible();
  await a!.page.waitForTimeout(2000);
  // 2. page + accessibility tree
  const p = a!.page;
  for (const [what, n] of [
    ['section.city-panel', await p.locator('section.city-panel').count()],
    ['.city-menu / #city-options-menu', await p.locator('.city-menu, #city-options-menu').count()],
    ['.overlay__panel.city-players|city-card|city-invite', await p.locator('.overlay__panel.city-players, .overlay__panel.city-card, .overlay__panel.city-invite').count()],
    ['.city-float', await p.locator('.city-float').count()],
    ['[data-chat-icon]', await p.locator('[data-chat-icon]').count()],
    ['.city-layer', await p.locator('.city-layer').count()],
    ['role dialog "Người chơi online"', await p.getByRole('dialog', { name: 'Người chơi online' }).count()],
    ['role alertdialog', await p.getByRole('alertdialog').count()],
    ['role button /Kênh chung|Trò chuyện|Đang online/', await p.getByRole('button', { name: /Kênh chung|Trò chuyện|Đang online/ }).count()],
    ['role tablist', await p.getByRole('tablist').count()],
  ] as const)
    expect(n, `${what} on the error screen`).toBe(0);
  const snap = await p.locator('body').ariaSnapshot();
  expect(snap).not.toMatch(/Kênh chung|Bảng chat|Người chơi online|Tùy chọn/);
  await evidence(p, 'TC-095', 1);
  // 3. a browser with WebGL
  const w = await sameHv(browser, a!, { viewport: HD });
  await openCity(w.page);
  await expect(channelIcon(w.page)).toBeVisible();
  await channelIcon(w.page).click();
  await expect(panel(w.page)).toBeVisible();
  await expect(channelTab(w.page)).toHaveAttribute('aria-selected', 'true');
  await evidence(w.page, 'TC-095', 2);
});
