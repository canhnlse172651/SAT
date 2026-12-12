import { test, expect } from '@playwright/test';
import { api, chooseFile, evidence, HEADER, newGvPage, openImport, uid, xlsx } from './helpers';

test('[001:AC-10.4] TC-042 Tệp không có dòng hợp lệ: nút nhập bị vô hiệu hóa và thông báo', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Hai Dòng Lỗi');
  const rows = [HEADER, ['Email Sai', 'email-sai@', '', ''], ['', `trong-ten-${uid()}@sat.dev`, '', '']];
  await openImport(page);
  await chooseFile(page, 'hai-dong-loi.xlsx', xlsx(rows));
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByRole('region', { name: 'Báo cáo kiểm tra' })).toBeVisible({ timeout: 15_000 });
  await expect(dlg.getByRole('button', { name: /^Nhập \d+ học viên hợp lệ$/ })).toBeDisabled();
  await expect(dlg.getByText('Không có dòng hợp lệ để nhập. Vui lòng sửa tệp theo báo cáo và tải lên lại.')).toBeVisible();
  await evidence(page, 'TC-042', 1);
  expect((await api(page, 'GET', '/api/students')).workspaceTotal).toBe(0);
  await ctx.close();
});
