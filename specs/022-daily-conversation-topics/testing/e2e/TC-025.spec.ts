import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-4.5] TC-025 the figure fails to load: S31 Khách sạn opens with the default chibi and works', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.route('**/api/game/home', (r) => r.abort());
  await page.goto('/giai-tri/giao-tiep/khach-san/1');
  await expect(page.getByRole('heading', { level: 1, name: 'Khách sạn · 酒店 jiǔdiàn' })).toBeVisible();
  await waitPhase(page, ['await']);
  await expect(page.locator('.story-stage canvas'), '3D room (the V26-96 data-story has no view field)').toHaveCount(1); expect(await page.locator('[data-scene3d="error"]').count()).toBe(0);
  await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').first().click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  await evidence(page, 'TC-025', 1);
});
