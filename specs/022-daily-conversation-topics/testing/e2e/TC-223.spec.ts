import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-27.6] TC-223 Sân bay links open its S31; the old S30 link of 8.2 opens S31 Ga tàu', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1 – 2. /giai-tri/giao-tiep/san-bay and /san-bay/1.
  for (const path of [TOPIC('san-bay'), `${TOPIC('san-bay')}/1`]) {
    await page.goto(path);
    await expect.soft(page.locator('[data-screen="S31"]'), path).toBeVisible();
    await expect.soft(page.getByRole('heading', { level: 1, name: 'Sân bay · 机场 jīchǎng' }), path).toBeVisible();
    await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
    await evidence(page, 'TC-223', path.endsWith('/1') ? 2 : 1);
  }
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
