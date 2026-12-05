import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.6] TC-097 the figure answers 500: S31 opens with the default chibi, everything works', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.route('**/api/game/home', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}' }));
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  expect((await story(page)).view).toBe('3d');
  expect((await anchors(page)).you).toBeTruthy();
  await playStage(page);
  await expect(page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\/5/ })).toBeVisible();
  await evidence(page, 'TC-097', 1);
});
