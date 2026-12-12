import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-1.4] TC-004 no "Giải trí" on any GV screen or A01 – A05', async ({ browser }) => {
  const { page } = await gv(browser);
  for (const path of ['/gv', '/gv/lop-hoc', '/gv/kho-tu-hoc']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('navigation').first()).toBeVisible();
    await expect(page.getByText('Giải trí'), path).toHaveCount(0);
  }
  await evidence(page, 'TC-004', 1);
  await page.context().clearCookies();
  for (const path of ['/dang-nhap', '/dang-ky', '/quen-mat-khau', '/khong-tim-thay']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Giải trí'), path).toHaveCount(0);
  }
});
