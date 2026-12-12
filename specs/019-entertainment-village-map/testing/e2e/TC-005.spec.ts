import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, label, newHv, openMap, setBalance, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-2.1] TC-005 an HV without a class uses S26 and S27 fully', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 100);
  await openMap(page);
  await expect(page.locator('.village-bar__balance')).toHaveText('100 xu');
  await label(page, 'quiz').click();
  await expect(page).toHaveURL(/\/giai-tri\/ai-la-trieu-phu$/, { timeout: 40_000 });
  await expect(page.getByRole('heading', { name: 'AI là triệu phú' })).toBeVisible();
  await expect(page.getByText('100 xu')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled();
  await evidence(page, 'TC-005');
});
