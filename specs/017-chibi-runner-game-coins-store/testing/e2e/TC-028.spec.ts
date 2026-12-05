/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.5] TC-028 chạm đồng xu: đồng xu biến mất, xu nhặt được +1', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  let checked = 0;
  for (let k = 0; k < 600 && checked < 3; k++) {
    const s = await bot.step(50);
    const coin = (s.next ?? []).find((r: any) => r.coin !== undefined && r.d > s.distance);
    if (!coin || coin.coin !== s.lane || coin.d - s.distance > 1.2) continue;
    const before = s.coins;
    let after = s;
    for (let j = 0; j < 10 && after.distance <= coin.d + 0.5; j++) after = await bot.step(50);
    if (after.lane !== coin.coin) continue;
    expect(after.coins, `đồng xu ở ${coin.d} m`).toBe(before + 1);
    expect((after.next ?? []).some((r: any) => r.coin !== undefined && r.d === coin.d)).toBe(false);
    await page.waitForTimeout(300);
    await expect(page.locator('.run-hud__coins')).toHaveAttribute('aria-label', `Xu: ${after.coins}`);
    checked++;
  }
  expect(checked).toBeGreaterThanOrEqual(1);
  await evidence(page, 'TC-028');
});
