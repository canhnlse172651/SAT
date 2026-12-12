import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, label, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-8.5] TC-036 back from the lobby (button or browser back) focuses its building', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  for (const how of ['button', 'browser']) {
    await label(page, 'quiz').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/ai-la-trieu-phu$/, { timeout: 20_000 });
    if (how === 'button') await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
    else await page.goBack();
    await expect(page).toHaveURL(/\/giai-tri$/);
    await expect(label(page, 'quiz'), how).toBeFocused({ timeout: 30_000 });
  }
});
