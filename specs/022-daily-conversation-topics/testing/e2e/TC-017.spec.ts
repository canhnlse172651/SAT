import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-3.3] TC-017 no per-situation "Bắt đầu" / "Học lại": a stage starts with "Nói chuyện với {vai}"', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  for (const t of ['tra-sua-ca-phe', 'ga-tau-san-bay', 'san-bay']) {
    await page.goto(TOPIC(t));
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    await waitPhase(page, ['await']);
    await expect(page.getByRole('button', { name: /^(Bắt đầu|Học lại)$/ }), t).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Nói chuyện với / }).first(), t).toBeVisible();
    await evidence(page, 'TC-017', t);
  }
});
