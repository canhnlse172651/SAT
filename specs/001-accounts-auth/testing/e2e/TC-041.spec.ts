import { test, expect } from '@playwright/test';
import { api, bodyRows, chooseFile, evidence, newGvPage, openImport, outbox, uid, xlsx } from './helpers';

test('[001:AC-10.1] [001:AC-10.2] [001:AC-10.3] TC-041 Nhập các dòng hợp lệ của tệp TC-040: 4 HV Chưa kích hoạt, không gửi thư', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Nhập Tệp');
  const t = uid();
  const dup = `trung-${t}@sat.dev`;
  const valid: [string, string][] = [
    ['Hợp Lệ Một', `hople1-${t}@sat.dev`],
    ['Hợp Lệ Hai', `hople2-${t}@sat.dev`],
    ['Hợp Lệ Ba', `hople3-${t}@sat.dev`],
    ['Hợp Lệ Bốn', `hople4-${t}@sat.dev`],
  ];
  // the file of TC-040 with new e-mails
  const rows = [
    ['Email', 'Ghi chú', 'Lớp cũ', 'Họ tên', 'Số điện thoại'],
    [valid[0]![1], '', 'x', valid[0]![0], '0912345678'],
    [valid[1]![1], 'ghi chú', 'x', valid[1]![0], ''],
    ['email-sai@', '', 'x', 'Email Sai', ''],
    ['hv1@sat.dev', '', 'x', 'Email Đã Dùng', ''],
    [`trongten-${t}@sat.dev`, '', 'x', '', ''],
    [`sdt-${t}@sat.dev`, '', 'x', 'Số Sai', '12345'],
    [dup, '', 'x', 'Trùng Một', ''],
    [valid[2]![1], '', 'x', valid[2]![0], ''],
    [dup, '', 'x', 'Trùng Hai', ''],
    ['', '', '', '', ''],
    [valid[3]![1], '', 'x', valid[3]![0], ''],
  ];
  await openImport(page);
  await chooseFile(page, 'tc041.xlsx', xlsx(rows));
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByRole('region', { name: 'Báo cáo kiểm tra' })).toBeVisible({ timeout: 15_000 });
  // 1. confirm
  await dlg.getByRole('button', { name: 'Nhập 4 học viên hợp lệ' }).click();
  await expect(
    dlg.getByText('Đã thêm 4 học viên ở trạng thái Chưa kích hoạt. Học viên chỉ đăng nhập được sau khi bạn bấm Kích hoạt ở danh sách học viên.'),
  ).toBeVisible({ timeout: 30_000 });
  const added = dlg.getByRole('list', { name: 'Học viên vừa thêm' });
  await expect(added.getByRole('listitem')).toHaveCount(4);
  for (const [name, email] of valid) {
    const item = added.getByRole('listitem').filter({ hasText: email });
    await expect(item).toContainText(name);
    await expect(item).toContainText('Chưa kích hoạt');
  }
  await evidence(page, 'TC-041', 1);

  // 2. close, T11 and outbox
  await dlg.getByRole('button', { name: 'Đóng' }).last().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(bodyRows(page)).toHaveCount(4);
  for (const [name, email] of valid) {
    const r = bodyRows(page).filter({ hasText: email });
    await expect(r).toContainText(name);
    await expect(r.getByText('Chưa kích hoạt', { exact: true })).toBeVisible();
  }
  await evidence(page, 'TC-041', 2);
  const list = await api(page, 'GET', '/api/students');
  expect(list.workspaceTotal).toBe(4);
  await page.waitForTimeout(2_000);
  for (const [, email] of valid) expect(await outbox(page, email)).toHaveLength(0);
  await ctx.close();
});
