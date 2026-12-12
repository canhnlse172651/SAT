import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, seedHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-4.2] TC-022 old S30 link of 7.1: S31 3D place with the HV own 3D chibi, no 2D S30 scene', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await page.goto('/giai-tri/giao-tiep/ngan-hang-buu-dien/1');
  await expect(page.getByRole('heading', { level: 1, name: 'Ngân hàng & bưu điện · 银行和邮局 yínháng hé yóujú' })).toBeVisible();
  await waitPhase(page, ['await']);
  await expect(page.locator('.story-stage canvas'), '3D room (the V26-96 data-story has no view field)').toHaveCount(1); expect(await page.locator('[data-scene3d="error"]').count()).toBe(0);
  await expect(page.locator('.story-stage canvas').first()).toBeVisible();
  await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
  await expect(page.getByText(/^Bạn · /)).toHaveCount(0);
  await evidence(page, 'TC-022', 1);
});
