import { expect, test } from '@playwright/test';
import { ensureClass, ensureCurriculum, hvId, hvPage, lanPage, shot } from './helpers';

test('TC009 [002:AC-2.3] [002:AC-2.4] [002:AC-10.6] [003:AC-6.1] [003:AC-7.1] [003:AC-12.1] [003:AC-13.1] Đổi tên và cấp độ HSK của giáo trình đang được lớp dùng → T02, T04, S01, S02 hiện thông tin mới ở lần tải kế tiếp; Bài và bước học không đổi', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-A9', [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
  ]);
  const H = await hvId(lan, 1);
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-A9 Sáng',
      curriculumId: g.id,
      studentIds: [H],
      startDate: '2026-10-20',
    })
  ).id;
  const { page: hv } = await hvPage(browser, H);
  await hv.goto('/hv');
  await expect(hv.getByRole('link', { name: /Lớp HSK1-A9 Sáng/ })).toContainText(
    'HSK1 Giao tiếp IT-A9',
  );

  // 1. T06 → Sửa thông tin → name + HSK2 → Lưu.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await lan.getByRole('button', { name: 'Thao tác giáo trình' }).click();
  await lan.getByRole('menuitem', { name: 'Sửa thông tin' }).click();
  const dlg = lan.getByRole('dialog', { name: 'Sửa thông tin giáo trình' });
  await dlg.getByLabel('Tên').first().fill('HSK2 Giao tiếp IT-A9');
  await dlg.getByRole('button', { name: 'HSK2', exact: true }).click();
  await dlg.getByRole('button', { name: 'Lưu' }).click();
  const confirm = lan.getByRole('alertdialog');
  await expect
    .soft(confirm)
    .toContainText('Giáo trình đang được dùng bởi 1 lớp. Bạn có chắc muốn đổi cấp độ HSK?');
  await expect.soft(confirm.getByRole('button', { name: 'Đổi cấp độ' })).toBeVisible();
  await expect.soft(confirm.getByRole('button', { name: 'Hủy' })).toBeVisible();
  await shot(lan, 'TC009', 1);
  // 2. Đổi cấp độ.
  await confirm.getByRole('button', { name: 'Đổi cấp độ' }).click();
  await expect.soft(lan.getByText('Đã lưu thay đổi', { exact: true })).toBeVisible();
  const head = lan.getByRole('heading', { level: 1 });
  await expect.soft(head).toContainText('HSK2 Giao tiếp IT-A9');
  await expect.soft(head).toContainText('HSK2');
  await shot(lan, 'TC009', 2);

  // 3. T02 and T04.
  await lan.goto('/gv/lop-hoc');
  await lan.getByLabel('Tìm theo tên lớp').fill('Lớp HSK1-A9 Sáng');
  const row = lan.getByRole('row').filter({ hasText: 'Lớp HSK1-A9 Sáng' });
  await expect.soft(row).toContainText('HSK2 Giao tiếp IT-A9');
  await expect.soft(row.locator('.hsk')).toHaveText('HSK2');
  await shot(lan, 'TC009', '3a');
  await lan.goto(`/gv/lop-hoc/${L}`);
  const sub = lan.locator('.page-sub').first();
  await expect.soft(sub).toContainText('HSK2 Giao tiếp IT-A9');
  await expect.soft(sub.locator('.hsk')).toHaveText('HSK2');
  await shot(lan, 'TC009', '3b');

  // 4. hv1 reloads S01, opens S02.
  await hv.reload();
  const card = hv.getByRole('link', { name: /Lớp HSK1-A9 Sáng/ });
  await expect.soft(card).toContainText('HSK2 Giao tiếp IT-A9');
  await expect.soft(card.locator('.hsk')).toHaveText('HSK2');
  await shot(hv, 'TC009', '4a');
  await hv.goto(`/hv/lop/${L}`);
  await expect.soft(hv.getByText('HSK2 Giao tiếp IT-A9').first()).toBeVisible();
  await expect.soft(hv.locator('.hsk').first()).toHaveText('HSK2');
  await shot(hv, 'TC009', '4b');

  // 5. S11 tab Bài học.
  await hv.goto(`/hv/lop/${L}/bai/${g.lessons[0]!.id}`);
  await expect.soft(hv.getByRole('heading', { name: 'Bài 1 · 你好' })).toBeVisible();
  await expect.soft(hv.getByText('Chào hỏi').first()).toBeVisible();
  await shot(hv, 'TC009', 5);
});
