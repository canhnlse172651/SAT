import { expect, test } from '@playwright/test';
import { DESKTOP, S02, classWithSet, closeOpened, evidence, gvPage, hvPage } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-8.4] TC-049 installed app, HV: "Quay lại" in the S02 header (not on S01) goes back to S01; S02 opened directly → its parent S01', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const className = (await (await g.page.request.get(`/api/classes/${data.cls}`)).json()).name as string;
  const { page } = await hvPage(browser, { installed: true }, data.students[0]);
  const back = page.getByRole('banner').getByRole('button', { name: 'Quay lại' });
  // 1. Mở S01 → S02 (lớp)
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await expect(back).toHaveCount(0);
  await page.getByText(className).first().click();
  await expect(page).toHaveURL(new RegExp(`${S02(data.cls)}$`));
  await expect(back).toBeVisible();
  await evidence(page, 'TC-049', 1);
  // 2. Chọn "Quay lại" ở thanh đầu → S01
  await back.click();
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // 3. Mở trực tiếp URL S02 rồi chọn "Quay lại" → màn hình cha S01
  await page.goto(S02(data.cls));
  await expect(back).toBeVisible();
  await back.click();
  await expect(page).toHaveURL(/\/hv$/);
  await evidence(page, 'TC-049', 3);
});
