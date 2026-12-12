import { expect, test } from '@playwright/test';
import { closeOpened, evidence, openLucky, rulesBox, seedHv, specRules } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-14.2] TC-065 the "Cách chơi" button shows the same 5 lines; "Tôi đã hiểu" closes it', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  await openLucky(page);
  await page.getByRole('button', { name: 'Cách chơi' }).click();
  const box = rulesBox(page);
  await expect(box.locator('li')).toHaveText(specRules());
  await evidence(page, 'TC-065');
  await box.getByRole('button', { name: 'Tôi đã hiểu' }).click();
  await expect(box).toHaveCount(0);
});
