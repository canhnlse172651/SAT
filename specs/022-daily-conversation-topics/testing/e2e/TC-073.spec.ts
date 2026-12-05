import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-13.6] TC-073 reduced motion: S31 without continuous motion, everything works', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/giai-tri/giao-tiep/ngan-hang-buu-dien/1');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
  await waitPhase(page, ['await']);
  expect((await story(page)).still).toBe(true);
  await playStage(page);
  await waitPhase(page, ['await'], 90_000);
  const st = await story(page);
  expect(st.stage).toBe(2);
  expect(st.still).toBe(true);
  await evidence(page, 'TC-073', 1);
});
