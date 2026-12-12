import { test, expect } from '@playwright/test';
import { api, chooseFile, evidence, HEADER, openImport, ORIGIN, registerGv, T11, uid, xlsx, GV_VIEW } from './helpers';

test('[001:AC-10.5] TC-043 Dòng hợp lệ trở thành lỗi lúc xác nhận: không thêm HV nào, báo cáo cập nhật', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: GV_VIEW, baseURL: ORIGIN });
  const tab1 = await ctx.newPage();
  await registerGv(tab1, 'Cô Hai Tab');
  const tab2 = await ctx.newPage();
  const t = uid();
  const e = [1, 2, 3].map((k) => `e${k}-${t}@sat.dev`);
  // 1. tab 1: upload (3 valid)
  await openImport(tab1);
  await chooseFile(tab1, 'ba-dong.xlsx', xlsx([HEADER, ['Ba Dòng Một', e[0]!, '', ''], ['Ba Dòng Hai', e[1]!, '', ''], ['Ba Dòng Ba', e[2]!, '', '']]));
  const dlg = tab1.getByRole('dialog');
  await expect(dlg.getByText('3 dòng hợp lệ')).toBeVisible({ timeout: 15_000 });

  // 2. tab 2: add an HV with E2 on T12
  await tab2.goto(T11);
  await tab2.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const d2 = tab2.getByRole('dialog');
  await d2.getByRole('textbox', { name: 'Họ tên', exact: true }).fill('Thêm Tay E2');
  await d2.getByRole('textbox', { name: 'Email', exact: true }).fill(e[1]!);
  await d2.getByRole('contentinfo').getByRole('button', { name: 'Thêm học viên' }).click();
  await expect(d2.getByRole('list', { name: 'Học viên vừa thêm' })).toContainText(e[1]!);

  // 3. tab 1: confirm
  await dlg.getByRole('button', { name: 'Nhập 3 học viên hợp lệ' }).click();
  const report = dlg.getByRole('region', { name: 'Báo cáo kiểm tra' });
  const lineE2 = report.getByRole('row').filter({ hasText: e[1]! });
  await expect(lineE2).toContainText('Email này đã được sử dụng.', { timeout: 15_000 });
  await expect(dlg.getByRole('button', { name: 'Nhập 2 học viên hợp lệ' })).toBeVisible();
  await evidence(tab1, 'TC-043', 1);
  for (const email of [e[0]!, e[2]!]) expect((await api(tab1, 'GET', `/api/students?q=${encodeURIComponent(email)}`)).total).toBe(0);
  expect((await api(tab1, 'GET', '/api/students')).workspaceTotal).toBe(1);
  await ctx.close();
});
