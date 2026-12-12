import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-27.6] [022:AC-1.5] TC-223 Sân bay link opens its S31, /san-bay/1 is A05; the old S30 link of 8.2 opens S31 Ga tàu', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. /giai-tri/giao-tiep/san-bay → S31 Sân bay.
  await page.goto(TOPIC('san-bay'));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Sân bay · 机场 jīchǎng' })).toBeVisible();
  await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
  await evidence(page, 'TC-223', 1);
  // 2. /giai-tri/giao-tiep/san-bay/1: topic 9 has no situations → A05.
  await page.goto(`${TOPIC('san-bay')}/1`);
  await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible();
  await expect(page.locator('[data-screen="S29"], [data-screen="S30"], [data-screen="S31"]')).toHaveCount(0);
  await evidence(page, 'TC-223', 2);
  // 3. Old S30 link of 8.2.
  await page.goto(`${TOPIC('ga-tau-san-bay')}/2`);
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Ga tàu · 火车站 huǒchēzhàn' })).toBeVisible();
  await waitPhase(page, ['await']);
  const st = await story(page);
  expect(st.stage, 'not straight into a stage').toBe(1);
  expect(st.phase).toBe('await');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ga-tau-san-bay')}$`));
  await evidence(page, 'TC-223', 3);
});
