import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.6] TC-097 the figure answers 500: S31 opens with the default chibi, everything works', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.route('**/api/game/home', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}' }));
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await expect(page.locator('.story-stage canvas'), '3D room (the V26-96 data-story has no view field)').toHaveCount(1); expect(await page.locator('[data-scene3d="error"]').count()).toBe(0);
  expect((await anchors(page)).you).toBeTruthy();
  await playStage(page);
  await expect(page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\/5/ })).toBeVisible();
  await evidence(page, 'TC-097', 1);
});
