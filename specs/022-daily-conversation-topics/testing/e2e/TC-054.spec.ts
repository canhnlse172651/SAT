import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-10.5] TC-054 saving a stage fails: "Chưa lưu được tiến độ. Đang thử lại…", learning goes on', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.route('**/api/conversation/story/stages', (r) => (r.request().method() === 'POST' ? r.abort() : r.continue()));
  await page.goto(TOPIC('sieu-thi-cho'));
  await waitPhase(page, ['await']);
  await playStage(page);
  await expect(page.getByText('Chưa lưu được tiến độ. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Chưa lưu được kết quả lần này. Đang thử lại…')).toHaveCount(0);
  await evidence(page, 'TC-054', 1);
  await waitPhase(page, ['await'], 90_000);
  expect((await story(page)).stage).toBe(2);
  await page.unroute('**/api/conversation/story/stages');
  await expect.poll(async () => (await story(page)).saved, { timeout: 60_000 }).toBe('saved');
  await expect(page.getByText('Chưa lưu được tiến độ. Đang thử lại…')).toHaveCount(0);
  await evidence(page, 'TC-054', 2);
});
