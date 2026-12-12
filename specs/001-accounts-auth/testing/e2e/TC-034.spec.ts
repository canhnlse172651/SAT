import { test, expect } from '@playwright/test';
import { evidence, freshEmail, seedGvPage, T11, uid } from './helpers';

test('[001:AC-8.3] TC-034 Đóng T12 sau khi thêm: không hỏi lại, HV mới ở đầu T11 với "Chưa kích hoạt"', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const tag = uid().slice(-5);
  const names = [`Hai Người ${tag} A`, `Hai Người ${tag} B`];
  await page.goto(T11);
  await page.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const dlg = page.getByRole('dialog');
  for (const name of names) {
    await dlg.getByRole('textbox', { name: 'Họ tên', exact: true }).fill(name);
    await dlg.getByRole('textbox', { name: 'Email', exact: true }).fill(freshEmail('hai'));
    await dlg.getByRole('contentinfo').getByRole('button', { name: 'Thêm học viên' }).click();
    await expect(dlg.getByRole('list', { name: 'Học viên vừa thêm' })).toContainText(name);
  }
  await dlg.getByRole('contentinfo').getByRole('button', { name: 'Đóng' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);

  const body = page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });
  await expect(body.nth(0)).toContainText(names[1]!);
  await expect(body.nth(1)).toContainText(names[0]!);
  await expect(body.nth(0).getByRole('cell', { name: 'Chưa kích hoạt', exact: true })).toBeVisible();
  await expect(body.nth(1).getByRole('cell', { name: 'Chưa kích hoạt', exact: true })).toBeVisible();
  await evidence(page, 'TC-034', 1);
  await ctx.close();
});
