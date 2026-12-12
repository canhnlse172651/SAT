import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, TOPICS, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-3.1] TC-015 every S29 bookmark of topics 2 – 9 opens S31, never S29', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  for (const t of TOPICS) {
    await page.goto(TOPIC(t.id));
    await expect(page.locator('[data-screen]').first(), t.id).toHaveAttribute('data-screen', 'S31');
    await expect(page.getByRole('heading', { level: 1, name: t.title }), t.id).toBeVisible();
    await expect(page.locator('[data-screen="S29"]'), t.id).toHaveCount(0);
    await expect(page.getByText('Các tình huống'), t.id).toHaveCount(0);
    await evidence(page, 'TC-015', t.id);
  }
});
