import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.6] TC-119 restaurant: saving fails → "Chưa lưu được tiến độ. Đang thử lại…", learning goes on, the line goes once saved', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.route('**/api/conversation/story/stages', (r) => r.abort());
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await playStage(page);
  const line = page.getByText('Chưa lưu được tiến độ. Đang thử lại…');
  await expect(line).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-119', 1);
  await waitPhase(page, ['await'], 90_000);
  expect((await story(page)).stage).toBe(2);
  await page.unroute('**/api/conversation/story/stages');
  await expect.poll(async () => (await story(page)).saved, { timeout: 60_000 }).toBe('saved');
  await expect(line).toHaveCount(0);
  await evidence(page, 'TC-119', 2);
});
