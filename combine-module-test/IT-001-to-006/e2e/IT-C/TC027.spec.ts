import { expect, test } from '@playwright/test';
import {
  curriculumAction,
  ensureClass,
  ensureCurriculum,
  hvId,
  lanPage,
  shot,
  wizardStep1,
} from './helpers';

const NAME = 'HSK1 Giao tiếp IT-C9';
const CLS = 'Lớp HSK1-C9 Sáng';

test('TC027 [002:AC-13.2] [002:AC-4.4] [003:AC-10.1] [003:AC-10.3] [003:AC-11.1] [002:AC-13.1] Lớp "Đã kết thúc" vẫn được tính trong "Dùng bởi" và vẫn chặn xóa giáo trình; xóa lớp đã kết thúc (chưa có bài nộp) thì giáo trình xóa được', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, NAME, [{ name: 'Bài 1 · 你好', steps: ['Chào hỏi'] }]);
  const L = (
    await ensureClass(lan, {
      name: CLS,
      curriculumId: g.id,
      studentIds: [await hvId(lan, 1)],
      startDate: '2026-10-20',
    })
  ).id;

  // 1. Kết thúc lớp.
  await lan.goto(`/gv/lop-hoc/${L}`);
  await lan.getByRole('button', { name: 'Kết thúc lớp' }).click();
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc lớp' }).click();
  await expect.soft(lan.getByText('Đã kết thúc lớp', { exact: true })).toBeVisible();
  await expect.soft(lan.getByText('Đã kết thúc', { exact: true }).first()).toBeVisible();
  await shot(lan, 'TC027', 1);

  // 2. T06 Dùng bởi 1 lớp / Đã kết thúc.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await lan.getByRole('button', { name: 'Dùng bởi 1 lớp' }).click();
  const link = lan
    .getByRole('dialog', { name: 'Lớp sử dụng' })
    .getByRole('link', { name: new RegExp(CLS) });
  await expect.soft(link).toContainText('Đã kết thúc');
  await expect.soft(link).toContainText('20/10/2026');
  await shot(lan, 'TC027', 2);
  await lan.keyboard.press('Escape');

  // 3. Xóa giáo trình → blocked.
  await curriculumAction(lan, 'Xóa giáo trình');
  await expect
    .soft(lan.getByRole('alertdialog'))
    .toContainText('Không thể xóa: giáo trình đang được dùng bởi 1 lớp.');
  await expect.soft(lan.getByRole('alertdialog')).toContainText(CLS);
  await shot(lan, 'TC027', 3);

  // 4. T03 step 3.
  await wizardStep1(lan, 'Lớp HSK1-C9b Sáng', '2026-10-30');
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByLabel('Tìm giáo trình').fill(NAME);
  await expect
    .soft(lan.getByRole('radio', { name: new RegExp(NAME) }))
    .toContainText('Dùng bởi 1 lớp');
  await shot(lan, 'TC027', 4);

  // 5. Xóa lớp.
  await lan.goto(`/gv/lop-hoc/${L}`);
  await lan.getByRole('button', { name: 'Xóa lớp' }).click();
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Xóa lớp' }).click();
  await expect.soft(lan).toHaveURL(/\/gv\/lop-hoc$/);
  await expect.soft(lan.getByText(`Đã xóa lớp «${CLS}»`, { exact: true })).toBeVisible();
  await shot(lan, 'TC027', 5);

  // 6. Xóa giáo trình.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await curriculumAction(lan, 'Xóa giáo trình');
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Xóa giáo trình' }).click();
  await expect.soft(lan.getByText('Đã xóa giáo trình', { exact: true })).toBeVisible();
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill(NAME);
  await expect.soft(lan.getByRole('link', { name: new RegExp(NAME) })).toHaveCount(0);
  await shot(lan, 'TC027', 6);
});
