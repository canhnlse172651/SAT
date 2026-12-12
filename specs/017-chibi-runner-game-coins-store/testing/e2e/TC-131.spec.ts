import { expect, test } from '@playwright/test';
import { formatVnTime } from '../../../../packages/shared/src/time';
import { closeOpened, evidence, newWorkspace, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.6] TC-131 hai thẻ T28: thẻ 2 không ghi đè, thông báo xung đột kèm giờ, "Tải lại"; hai món khác nhau đều lưu được', async ({ browser }) => {
  test.setTimeout(90_000);
  const { ctx, page: t1 } = await newWorkspace(browser);
  const t2 = await ctx.newPage();
  await t1.goto(T28);
  await t2.goto(T28);
  const field = (p: typeof t1, n: string) => p.getByRole('textbox', { name: `Giá (xu) của ${n}` });
  const save = (p: typeof t1, n: string) => p.getByRole('button', { name: `Lưu giá ${n}` });
  await expect(field(t1, 'Vương miện')).toHaveValue('2000', { timeout: 20_000 });
  await expect(field(t2, 'Vương miện')).toHaveValue('2000', { timeout: 20_000 });
  // 1. thẻ 1 lưu 3000
  const at = [formatVnTime(new Date())];
  await field(t1, 'Vương miện').fill('3000');
  await save(t1, 'Vương miện').click();
  await expect(t1.getByText('Đã lưu giá Vương miện: 3.000 xu.')).toBeVisible();
  at.push(formatVnTime(new Date()));
  // 2. thẻ 2 nhập 2500, Lưu
  await field(t2, 'Vương miện').fill('2500');
  await save(t2, 'Vương miện').click();
  const row2 = t2.locator('li.prices__row[aria-label="Vương miện"]');
  const alert = row2.getByRole('alert');
  await expect(alert).toBeVisible();
  const msg = (await alert.locator('p').innerText()).trim();
  console.log(msg);
  expect(at.map((hm) => `Giá của món này vừa được cập nhật lúc ${hm} ở một cửa sổ khác. Tải lại để xem giá mới nhất trước khi lưu.`)).toContain(msg);
  await expect(field(t2, 'Vương miện')).toHaveValue('2500');
  await evidence(t2, 'TC-131', 1);
  // 3. Tải lại
  await alert.getByRole('button', { name: 'Tải lại' }).click();
  await expect(field(t2, 'Vương miện')).toHaveValue('3000');
  await evidence(t2, 'TC-131', 2);
  // 4. hai món khác nhau ở hai thẻ
  await field(t1, 'Mũ len').fill('180');
  await save(t1, 'Mũ len').click();
  await expect(t1.getByText('Đã lưu giá Mũ len: 180 xu.')).toBeVisible();
  await field(t2, 'Giày da').fill('250');
  await save(t2, 'Giày da').click();
  await expect(t2.getByText('Đã lưu giá Giày da: 250 xu.')).toBeVisible();
});
