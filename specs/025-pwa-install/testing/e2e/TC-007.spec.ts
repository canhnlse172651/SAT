import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gvPage, installButton, offerInstall } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.1] TC-007 GV with an install offer: "Cài ứng dụng" (download icon + label) at the sidebar foot right above the GV name on T01, T02, T05', async ({ browser }) => {
  const { page } = await gvPage(browser);
  // 1. Mở T01
  await page.goto('/gv');
  await expect(page).toHaveTitle(/Dashboard/);
  await expect(installButton(page)).toHaveCount(0);
  // 2. Phát lời mời cài
  await offerInstall(page);
  const check = async (n: number) => {
    const side = page.getByRole('complementary');
    const btn = side.getByRole('button', { name: 'Cài ứng dụng' });
    await expect(btn).toBeVisible();
    await expect(btn).toHaveText('Cài ứng dụng');
    await expect(btn.locator('svg[data-icon="download"]')).toHaveCount(1);
    const b = (await btn.boundingBox())!;
    const user = (await side.getByText('Cô Lan', { exact: true }).first().boundingBox())!;
    const nav = (await side.getByRole('navigation', { name: 'Điều hướng chính' }).boundingBox())!;
    expect(b.y, 'below the nav').toBeGreaterThan(nav.y + nav.height);
    expect(b.y + b.height, 'above the GV name').toBeLessThanOrEqual(user.y);
    expect(user.y - (b.y + b.height), 'right above the GV name').toBeLessThan(48);
    // the GV block follows the button directly
    const next = await btn.evaluate((el) => el.nextElementSibling?.textContent ?? '');
    expect(next).toContain('Cô Lan');
    await evidence(page, 'TC-007', n);
  };
  await check(1);
  // 3. Mở T02, T05
  await page.getByRole('link', { name: 'Lớp học' }).click();
  await expect(page).toHaveURL(/\/gv\/lop-hoc$/);
  await check(2);
  await page.getByRole('link', { name: 'Giáo trình' }).click();
  await expect(page).toHaveURL(/\/gv\/giao-trinh$/);
  await check(3);
});
