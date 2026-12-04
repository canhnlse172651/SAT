import { expect, test } from '@playwright/test';
import { T04, classWithSet, closeOpened, evidence, gvPage } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-8.4] TC-050 installed app, GV: "Quay lại" on T04 (not on T02) goes back to T02; T15 opened directly → its parent T11', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await gvPage(browser, { installed: true });
  const data = await classWithSet(page);
  const className = (await (await page.request.get(`/api/classes/${data.cls}`)).json()).name as string;
  const back = page.getByRole('banner').getByRole('button', { name: 'Quay lại' });
  // 1. T02 → T04
  await page.goto('/gv/lop-hoc');
  await expect(page).toHaveURL(/\/gv\/lop-hoc$/);
  await expect(page.getByText(className).first()).toBeVisible();
  await expect(back).toHaveCount(0);
  await page.getByRole('link', { name: className }).first().click();
  await expect(page).toHaveURL(new RegExp(`${T04(data.cls)}$`));
  await expect(back).toBeVisible();
  await evidence(page, 'TC-050', 1);
  // 2. "Quay lại" → T02
  await back.click();
  await expect(page).toHaveURL(/\/gv\/lop-hoc$/);
  // 3. Mở trực tiếp URL T15 rồi "Quay lại" → T11 (Học viên)
  await page.goto(`/gv/hoc-vien/${data.students[0]}`);
  await expect(back).toBeVisible();
  await back.click();
  await expect(page).toHaveURL(/\/gv\/hoc-vien$/);
  await evidence(page, 'TC-050', 3);
});
