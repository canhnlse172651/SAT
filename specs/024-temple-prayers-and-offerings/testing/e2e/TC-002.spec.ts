import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, inHall, evidence, newHv, openTemple, sitOn } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-1.2] TC-002 an HV in no class uses S32 with the same functions', async ({ browser }) => {
  test.setTimeout(120_000);
  // Học viên không thuộc lớp nào: a freshly activated HV of the seeded workspace, never added to a class
  const { page } = await newHv(browser, { viewport: PHONE });
  // 1. Mở S32
  await openTemple(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Chùa · 寺庙 sìmiào' })).toBeVisible();
  await expect(page.locator('.temple-bar__area')).toHaveText('Chánh điện');
  await expect(page.getByRole('button', { name: 'Vào chánh điện' })).toHaveCount(0);
  // 2. (S32 mở trong "Chánh điện" — V26-101) ngồi bồ đoàn, "Cầu nguyện"
  await inHall(page);
  await sitOn(page, 15);
  for (const name of ['Lạy Phật', 'Cầu nguyện', 'Cúng dường'])
    await expect(page.getByRole('button', { name, exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Cầu nguyện', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Cầu nguyện' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Lời cầu nguyện của bạn' })).toBeVisible();
  await evidence(page, 'TC-002', 1);
});
