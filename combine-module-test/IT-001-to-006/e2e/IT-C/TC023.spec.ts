import { expect, test } from '@playwright/test';
import {
  curriculumAction,
  ensureClass,
  ensureCurriculum,
  hideSection,
  hvId,
  hvPage,
  lanPage,
  setDeadline,
  shot,
} from './helpers';

const OLD = 'HSK1 Giao tiếp IT-C5';
const NEW = 'HSK2 Giao tiếp IT-C5b';
const CLS = 'Lớp HSK1-C5 Sáng';

test('TC023 [003:AC-9.1] [003:AC-9.2] [002:AC-3.1] [003:AC-21.7] [003:AC-12.1] [002:AC-13.1] Đổi giáo trình của lớp chưa có bài nộp → "Dùng bởi" chuyển từ giáo trình cũ sang mới, thiết lập ẩn và hạn nộp bị đặt lại, HV thấy nội dung mới; giáo trình cũ xóa được', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, OLD);
  await ensureCurriculum(
    lan,
    NEW,
    [{ name: 'Bài 1 · 你好吗', steps: ['Hỏi thăm'], sets: ['Bộ 1 · Hỏi thăm'] }],
    2,
  );
  const h1 = await hvId(lan, 1);
  const L = (
    await ensureClass(lan, {
      name: CLS,
      curriculumId: g.id,
      studentIds: [h1],
      startDate: '2026-10-20',
    })
  ).id;
  await setDeadline(lan, L, g.lessons[0]!.sets[0]!, '2026-10-31');
  await hideSection(lan, L, g.lessons[0]!.id, 'lesson', true);

  // 1. Đổi giáo trình dialog.
  await lan.goto(`/gv/lop-hoc/${L}`);
  await lan.getByRole('tabpanel').getByRole('button', { name: 'Đổi giáo trình' }).click();
  const dlg = lan.getByRole('dialog', { name: 'Đổi giáo trình' });
  await dlg.getByLabel('Tìm giáo trình').fill('IT-C5');
  await expect.soft(dlg.getByRole('radio', { name: new RegExp(OLD) })).toContainText('Đang dùng');
  await expect
    .soft(dlg.getByRole('radio', { name: new RegExp(NEW) }))
    .toContainText('Dùng bởi 0 lớp');
  await shot(lan, 'TC023', 1);

  // 2. Choose the new one, confirm.
  await dlg.getByRole('radio', { name: new RegExp(NEW) }).click();
  await dlg.getByRole('button', { name: 'Đổi giáo trình' }).click();
  const confirm = lan.getByRole('alertdialog');
  await expect
    .soft(confirm)
    .toContainText(
      `Đổi giáo trình của lớp ${CLS} sang ${NEW}? Học viên sẽ thấy các bài của giáo trình mới; tiến độ theo giáo trình cũ không còn được tính cho lớp này và thiết lập ẩn/hiện nội dung của lớp sẽ được đặt lại.`,
    );
  await shot(lan, 'TC023', '2a');
  await confirm.getByRole('button', { name: 'Đổi giáo trình' }).click();
  await expect.soft(lan.getByText('Đã đổi giáo trình', { exact: true })).toBeVisible();
  const sub = lan.locator('.page-sub').first();
  await expect.soft(sub).toContainText(NEW);
  await expect.soft(sub.locator('.hsk')).toHaveText('HSK2');
  await shot(lan, 'TC023', '2b');

  // 3. Tab Nội dung.
  await lan.getByRole('tab', { name: 'Nội dung' }).click();
  const panel = lan.getByRole('tabpanel');
  await expect.soft(panel.getByRole('link', { name: 'Bài 1 · 你好吗' })).toBeVisible();
  await expect.soft(panel.getByRole('link', { name: 'Bài 1 · 你好', exact: true })).toHaveCount(0);
  await expect.soft(panel.getByText('Đang ẩn', { exact: true })).toHaveCount(0);
  await expect.soft(panel.getByText('Hiển thị', { exact: true })).toHaveCount(2);
  await expect.soft(panel.getByText('Đặt hạn', { exact: true }).first()).toBeVisible();
  await expect.soft(panel.getByText('Chưa mở với học viên').first()).toBeVisible();
  await shot(lan, 'TC023', 3);

  // 4. T05 cards.
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill('IT-C5');
  await expect
    .soft(lan.locator('li.cur-tile').filter({ has: lan.getByRole('link', { name: new RegExp(OLD) }) }))
    .toContainText('Dùng bởi 0 lớp');
  await expect
    .soft(lan.locator('li.cur-tile').filter({ has: lan.getByRole('link', { name: new RegExp(NEW) }) }))
    .toContainText('Dùng bởi 1 lớp');
  await shot(lan, 'TC023', 4);

  // 5. hv1 S01 / S02.
  const { page: hv } = await hvPage(browser, h1);
  await hv.goto('/hv');
  const card = hv.getByRole('link', { name: new RegExp(CLS) });
  await expect.soft(card).toContainText(NEW);
  await expect.soft(card.locator('.hsk')).toHaveText('HSK2');
  await shot(hv, 'TC023', '5a');
  await hv.goto(`/hv/lop/${L}`);
  await expect.soft(hv.getByRole('link', { name: /Bài 1 · 你好吗/ })).toBeVisible();
  await expect.soft(hv.getByRole('link', { name: /Bài 1 · 你好$/ })).toHaveCount(0);
  await shot(hv, 'TC023', '5b');

  // 6. Old curriculum can be deleted.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await curriculumAction(lan, 'Xóa giáo trình');
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Xóa giáo trình' }).click();
  await expect.soft(lan.getByText('Đã xóa giáo trình', { exact: true })).toBeVisible();
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill(OLD);
  await expect.soft(lan.getByRole('link', { name: new RegExp(OLD) })).toHaveCount(0);
  await shot(lan, 'TC023', 6);
});
