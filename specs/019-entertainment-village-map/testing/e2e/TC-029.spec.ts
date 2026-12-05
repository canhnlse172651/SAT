import { expect, test } from '@playwright/test';
import { HD, closeOpened, label, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-7.3] TC-029 while one game loads, other selections are ignored', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  await page.route('**/api/game', async (r) => {
    await new Promise((f) => setTimeout(f, 2000));
    await r.continue();
  });
  await label(page, 'runner').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.village-loading[data-loading="loading"]')).toBeVisible();
  // the overlay covers the map: the clicks land on it like the user's would
  await page.mouse.click(...(await center(page, 'store')));
  await label(page, 'quiz').focus().catch(() => undefined);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/chay-cung-chibi$/, { timeout: 15_000 });
  await page.waitForTimeout(2500);
  await expect(page).toHaveURL(/chay-cung-chibi$/);
  await expect(page.getByRole('heading', { name: 'Chạy cùng chibi' })).toBeVisible();
});

async function center(page: import('@playwright/test').Page, id: string): Promise<[number, number]> {
  const b = (await label(page, id).boundingBox())!;
  return [b.x + b.width / 2, b.y + b.height / 2];
}
