import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newWorkspace, priceRow, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.5] TC-129 giá không hợp lệ: không lưu, giữ giá trị đã nhập, thông báo dưới ô', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newWorkspace(browser);
  await page.goto(T28);
  const row = page.locator('li.prices__row[aria-label="Vương miện"]');
  const field = row.getByRole('textbox', { name: 'Giá (xu) của Vương miện' });
  await expect(field).toHaveValue('2000', { timeout: 20_000 });
  let n = 0;
  for (const v of ['', 'abc', '12,5', '5', '9', '100001']) {
    await field.fill(v);
    const save = row.getByRole('button', { name: 'Lưu giá Vương miện' });
    if (await save.isEnabled()) await save.click();
    else await field.press('Enter');
    await expect(row.getByText('Giá phải là số nguyên từ 10 đến 100.000 xu.'), `"${v}"`).toBeVisible();
    await expect(field).toHaveValue(v);
    expect((await priceRow(page, 'hat:crown')).price).toBe(2000);
    await evidence(page, 'TC-129', ++n);
  }
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Giá (xu) của Vương miện' })).toHaveValue('2000', { timeout: 20_000 });
});
