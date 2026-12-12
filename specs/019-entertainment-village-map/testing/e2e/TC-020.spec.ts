import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-5.3] TC-020 "Phóng to" / "Thu nhỏ" switch off at the ends', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  const zin = page.getByRole('button', { name: 'Phóng to' });
  const zout = page.getByRole('button', { name: 'Thu nhỏ' });
  await expect(zin).toBeEnabled();
  await expect(zout).toBeEnabled();
  for (let k = 0; k < 40 && (await zin.isEnabled()); k++) {
    await zin.click();
    await page.waitForTimeout(150);
  }
  await expect(zin).toBeDisabled();
  await expect.poll(async () => (await village(page)).zoom).toBeCloseTo(1, 2);
  for (let k = 0; k < 60 && (await zout.isEnabled()); k++) {
    await zout.click();
    await page.waitForTimeout(150);
  }
  await expect(zout).toBeDisabled();
  await expect.poll(async () => (await village(page)).zoom).toBeCloseTo(0, 2);
});
