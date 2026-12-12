import { test, expect } from '@playwright/test';
import { bulkBar, evidence, newStudent, outbox, row, search, seedGvPage, T11, waitStatus } from './helpers';

test('[001:AC-7.5] TC-031 Kích hoạt đồng thời ở hai tab: chỉ một lần kích hoạt, HV bị bỏ qua không nhận thư thứ hai', async ({ browser }) => {
  const { ctx, page: tab1 } = await seedGvPage(browser);
  const hv = await newStudent(tab1);
  const tab2 = await ctx.newPage();
  for (const p of [tab1, tab2]) {
    await p.goto(T11);
    await search(p, hv.email, 1);
  }
  // 1. tab 1: select, "Kích hoạt" → the confirmation is open
  await row(tab1, hv.email).getByRole('checkbox').check();
  await bulkBar(tab1).getByRole('button', { name: 'Kích hoạt', exact: true }).click();
  await expect(tab1.getByRole('alertdialog')).toBeVisible();
  // 2. tab 2 activates the row
  await row(tab2, hv.email).getByRole('button', { name: `Kích hoạt ${hv.name}` }).click();
  await waitStatus(tab2, hv.id, 'active');
  // 3. tab 1 confirms
  await tab1.getByRole('alertdialog').getByRole('button', { name: 'Kích hoạt' }).click();
  await expect(tab1.getByText('Kích hoạt xong: 0 đã gửi email, 0 gửi email thất bại, 1 bỏ qua.')).toBeVisible({ timeout: 20_000 });
  await evidence(tab1, 'TC-031', 1);
  await tab1.waitForTimeout(3_000);
  expect(await outbox(tab1, hv.email, 'activation')).toHaveLength(1);
  await ctx.close();
});
