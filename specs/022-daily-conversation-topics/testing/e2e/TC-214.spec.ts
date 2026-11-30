import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, openMap, playStory, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] [022:AC-11.11] [022:AC-11.13] TC-214 Ga tàu: station hall and platform, 3 stages, map label 3/3', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. On S26 tap "Ga tàu".
  await openMap(page);
  const item = page.getByRole('button', { name: /^Ga tàu Hôm nay/ });
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ga-tau-san-bay')}$`), { timeout: 45_000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Ga tàu · 火车站 huǒchēzhàn' })).toBeVisible();
  await expect(page.getByText('Chặng 1/3', { exact: true })).toBeVisible();
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  // (售票处 ticket office, 检票口 gate with departure board + clock, benches, platform 站台 with canopy behind a railing,
  //  "Nhân viên tàu · 列车员 lièchēyuán", tracks behind glass; no check-in counter, no plane: picture)
  await evidence(page, 'TC-214', 1);
  await expect(page.locator('.story-name--conductor')).toHaveText('Nhân viên tàu · 列车员 lièchēyuán');
  // 2. Learn the 3 stages.
  const seen = await playStory(page, 'TC-214', 3);
  expect(seen.heads[0]).toBe('Chặng 1/3 · Mua vé tàu 买火车票 mǎi huǒchēpiào');
  expect(seen.heads[1]).toContain('Chặng 2/3 · Tàu bị trễ');
  expect(seen.talk[1]).toBe('Nói chuyện với Nhân viên ga');
  expect(seen.heads[2]).toBe('Chặng 3/3 · Lên tàu tìm chỗ 上车找座位 shàng chē zhǎo zuòwèi');
  expect(seen.talk[2]).toBe('Nói chuyện với Nhân viên tàu');
  expect(seen.history[2]).toContain('您是五号车厢，十二号座位。');
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await expect(page.getByText('Bạn đã hoàn thành câu chuyện Ga tàu!', { exact: true })).toBeVisible();
  await evidence(page, 'TC-214', 2);
  await page.getByRole('button', { name: 'Về bản đồ' }).click();
  await expect(page.getByRole('button', { name: /^Ga tàu Hôm nay/ })).toContainText('Hôm nay 3/3');
});
