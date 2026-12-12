import { expect, test } from '@playwright/test';
import {
  curriculumAction,
  doSetOnScreen,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  setDeadline,
  shot,
} from './helpers';

const LOCKED = 'Không thể đổi giáo trình vì học viên đã có bài nộp trong lớp này.';

test('TC024 [003:AC-9.3] [003:AC-9.4] [003:AC-11.3] [005:AC-16.1] [002:AC-13.2] Bài nộp thật qua S05 phát sinh khi hộp "Đổi giáo trình" đang mở → đổi bị từ chối; sau đó "Đổi giáo trình" và "Xóa lớp" bị vô hiệu, giáo trình vẫn không xóa được', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-C6');
  await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-C6b', [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
  ]);
  const h1 = await hvId(lan, 1);
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-C6 Sáng',
      curriculumId: g.id,
      studentIds: [h1],
      startDate: '2026-10-20',
    })
  ).id;
  await setDeadline(lan, L, g.lessons[0]!.sets[0]!, '2026-10-31');

  // 1. Open the dialog, pick IT-C6b.
  await lan.goto(`/gv/lop-hoc/${L}`);
  await lan.getByRole('tabpanel').getByRole('button', { name: 'Đổi giáo trình' }).click();
  const dlg = lan.getByRole('dialog', { name: 'Đổi giáo trình' });
  await dlg.getByLabel('Tìm giáo trình').fill('IT-C6');
  await expect
    .soft(dlg.getByRole('radio', { name: /HSK1 Giao tiếp IT-C6(?!b)/ }))
    .toContainText('Đang dùng');
  await dlg.getByRole('radio', { name: /HSK1 Giao tiếp IT-C6b/ }).click();
  await shot(lan, 'TC024', 1);

  // 2. hv1 submits through S02 → S11 → S05.
  const { page: hv } = await hvPage(browser, h1);
  await hv.goto(`/hv/lop/${L}`);
  await hv.getByRole('link', { name: /Bài 1 · 你好/ }).click();
  await hv.getByRole('tab', { name: /Bài tập/ }).click();
  await hv
    .getByRole('tabpanel')
    .getByRole('link', { name: /Bộ 1 · Chào hỏi/ })
    .click();
  await doSetOnScreen(hv, 'Xin chào');
  await expect(hv).toHaveURL(/\/ket-qua$/);
  await hv.goto(`/hv/lop/${L}/bai/${g.lessons[0]!.id}?tab=bai-tap`);
  await expect.soft(hv.getByRole('tabpanel')).toContainText(/Đã hoàn thành · 1\s*\/\s*1/);
  await shot(hv, 'TC024', 2);

  // 3. GV confirms the change.
  await dlg.getByRole('button', { name: 'Đổi giáo trình' }).click();
  const confirm = lan.getByRole('alertdialog');
  if (await confirm.isVisible().catch(() => false))
    await confirm.getByRole('button', { name: 'Đổi giáo trình' }).click();
  await expect.soft(lan.getByText(LOCKED, { exact: true }).first()).toBeVisible();
  await shot(lan, 'TC024', 3);

  // 4. Reload T04.
  await lan.goto(`/gv/lop-hoc/${L}`);
  await expect.soft(lan.locator('.page-sub').first()).toContainText('HSK1 Giao tiếp IT-C6');
  await expect
    .soft(lan.getByRole('tabpanel').getByRole('button', { name: 'Đổi giáo trình' }))
    .toBeDisabled();
  await expect.soft(lan.getByRole('tabpanel').getByText(LOCKED, { exact: true })).toBeVisible();
  await expect.soft(lan.getByRole('button', { name: 'Xóa lớp' })).toBeDisabled();
  await expect
    .soft(lan.getByText('Không thể xóa lớp đã có bài nộp của học viên.', { exact: true }))
    .toBeVisible();
  await shot(lan, 'TC024', 4);

  // 5. Delete the curriculum → blocked.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await curriculumAction(lan, 'Xóa giáo trình');
  await expect
    .soft(lan.getByRole('alertdialog'))
    .toContainText('Không thể xóa: giáo trình đang được dùng bởi 1 lớp.');
  await expect.soft(lan.getByRole('alertdialog')).toContainText('Lớp HSK1-C6 Sáng');
  await shot(lan, 'TC024', 5);
});
