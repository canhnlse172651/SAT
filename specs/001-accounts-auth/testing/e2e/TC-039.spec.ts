import { test, expect } from '@playwright/test';
import { api, chooseFile, evidence, HEADER, openImport, seedGvPage, studentRows, xlsx } from './helpers';

test('[001:AC-9.3] TC-039 Tệp sai mẫu, không có dòng dữ liệu, hơn 500 dòng', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const before = (await api(page, 'GET', '/api/students')).workspaceTotal;
  const cases: [string, Buffer, string][] = [
    ['thieu-cot.xlsx', xlsx([['Họ tên', 'Số điện thoại', 'Ghi chú'], ['Thiếu Email', '0912345678', '']]), 'Tệp không đúng mẫu: thiếu cột Họ tên hoặc Email.'],
    ['chi-tieu-de.xlsx', xlsx([HEADER]), 'Tệp không có dòng dữ liệu nào.'],
    ['501-dong.xlsx', xlsx([HEADER, ...studentRows(501, 'Quá Nhiều')]), 'Tệp có hơn 500 dòng dữ liệu. Vui lòng chia thành nhiều tệp.'],
  ];
  let n = 0;
  for (const [name, buf, msg] of cases) {
    await openImport(page);
    await chooseFile(page, name, buf);
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByText(msg)).toBeVisible({ timeout: 15_000 });
    await expect(dlg.getByRole('region', { name: 'Báo cáo kiểm tra' })).toHaveCount(0);
    await evidence(page, 'TC-039', ++n);
  }
  expect((await api(page, 'GET', '/api/students')).workspaceTotal).toBe(before);
  await ctx.close();
});
