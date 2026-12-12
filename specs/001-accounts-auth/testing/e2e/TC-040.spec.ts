import { test, expect } from '@playwright/test';
import { api, chooseFile, evidence, openImport, seedGvPage, uid, xlsx } from './helpers';

test('[001:AC-9.4] [001:AC-9.5] TC-040 Báo cáo kiểm tra tệp: số dòng, lỗi từng dòng, dòng trống bỏ qua, chưa thêm HV', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const before = (await api(page, 'GET', '/api/students')).workspaceTotal;
  const t = uid();
  const dup = `trung-${t}@sat.dev`;
  // Columns in another order + one extra column; precondition list: 4 valid, bad e-mail, used e-mail, empty name,
  // phone "12345", the same e-mail on lines 8 and 10, one empty line.
  const rows = [
    ['Email', 'Ghi chú', 'Lớp cũ', 'Họ tên', 'Số điện thoại'], // line 1
    [`hople1-${t}@sat.dev`, '', 'x', 'Hợp Lệ Một', '0912345678'], // 2
    [`hople2-${t}@sat.dev`, 'ghi chú', 'x', 'Hợp Lệ Hai', ''], // 3
    ['email-sai@', '', 'x', 'Email Sai', ''], // 4
    ['hv1@sat.dev', '', 'x', 'Email Đã Dùng', ''], // 5
    [`trongten-${t}@sat.dev`, '', 'x', '', ''], // 6
    [`sdt-${t}@sat.dev`, '', 'x', 'Số Sai', '12345'], // 7
    [dup, '', 'x', 'Trùng Một', ''], // 8
    [`hople3-${t}@sat.dev`, '', 'x', 'Hợp Lệ Ba', ''], // 9
    [dup, '', 'x', 'Trùng Hai', ''], // 10
    ['', '', '', '', ''], // 11 empty
    [`hople4-${t}@sat.dev`, '', 'x', 'Hợp Lệ Bốn', ''], // 12
  ];
  await openImport(page);
  await chooseFile(page, 'bao-cao.xlsx', xlsx(rows));
  const report = page.getByRole('region', { name: 'Báo cáo kiểm tra' });
  await expect(report).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-040', 1);

  const line = (n: number) => report.getByRole('row').filter({ has: page.getByRole('cell', { name: String(n), exact: true }) });
  const reasons: [number, string, string, string][] = [
    [4, 'Email Sai', 'email-sai@', 'Email không đúng định dạng.'],
    [5, 'Email Đã Dùng', 'hv1@sat.dev', 'Email này đã được sử dụng.'],
    [6, '(trống)', `trongten-${t}@sat.dev`, 'Vui lòng nhập họ tên.'],
    [7, 'Số Sai', `sdt-${t}@sat.dev`, 'Số điện thoại gồm 9–15 chữ số, có thể bắt đầu bằng dấu +.'],
    [8, 'Trùng Một', dup, 'Email bị trùng trong tệp (dòng 8, 10)'],
    [10, 'Trùng Hai', dup, 'Email bị trùng trong tệp (dòng 8, 10)'],
  ];
  for (const [n, name, email, reason] of reasons) {
    await expect.soft(line(n), `dòng ${n}`).toContainText(name);
    await expect.soft(line(n), `dòng ${n}`).toContainText(email);
    await expect.soft(line(n), `dòng ${n}`).toContainText(reason);
  }
  for (const n of [2, 3, 9, 12]) await expect.soft(line(n)).toContainText('Hợp lệ');
  await expect.soft(line(11), 'dòng trống bị bỏ qua').toHaveCount(0);

  // expected summary of the test case: 9 rows, 4 valid, 5 error rows
  await expect(report).toContainText('Tổng số dòng: 9');
  await expect(report).toContainText('4 dòng hợp lệ');
  await expect(report).toContainText('5 dòng lỗi');
  expect((await api(page, 'GET', '/api/students')).workspaceTotal).toBe(before);
  await ctx.close();
});
