/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, newHv, openMap3d, playStageMistakes, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.5] TC-118 "Xem tổng kết" after stage 5; best 2 kept after a 5-mistake run; label "Hôm nay 5/5"', async ({ browser }) => {
  test.setTimeout(900_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  for (const k of [2, 0, 0, 0, 0]) await playStageMistakes(page, k);
  await expect(page.locator('.story-panel').last().getByRole('button', { name: 'Xem tổng kết' })).toBeVisible();
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await expect(page.locator('.story-review')).toContainText('Lần tốt nhất: 2 lỗi');
  await page.locator('.story-review').getByRole('button', { name: 'Học lại' }).click();
  await waitPhase(page, ['await']);
  for (const k of [2, 2, 1, 0, 0]) await playStageMistakes(page, k);
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  const r = page.locator('.story-review');
  await expect(r).toContainText('Số lỗi lần này: 5');
  await expect(r).toContainText('Lần tốt nhất: 2 lỗi');
  await evidence(page, 'TC-118', 1);
  const s = await api(page, 'GET', '/api/conversation/story?topic=nha-hang');
  expect(s.completed).toBe(true);
  expect(s.best).toBe(2);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await', 'finished', 'review']);
  if ((await story(page)).phase === 'await') await expect(page.getByText('Đã hoàn thành · Lần tốt nhất: 2 lỗi')).toBeVisible();
  await openMap3d(page);
  await expect(page.locator('.village-label[data-item="conv1"] .village-label__count')).toHaveText('Hôm nay 5/5');
  await evidence(page, 'TC-118', 2);
});
