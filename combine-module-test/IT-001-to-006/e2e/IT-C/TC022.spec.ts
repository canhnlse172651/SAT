import { expect, test } from '@playwright/test';
import {
  curriculumAction,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  shot,
  wizardToStep4,
} from './helpers';

const NAME = 'HSK1 Giao tiếp IT-C4';

test('TC022 [002:AC-13.4] [002:AC-13.2] [003:AC-5.3] [002:AC-13.1] Hộp xác nhận "Xóa giáo trình" đang mở thì thẻ khác tạo lớp dùng giáo trình đó → xác nhận xóa bị từ chối "Không thể xóa: giáo trình đang được dùng bởi 1 lớp."', async ({
  browser,
}) => {
  const { page: tab1, ctx } = await lanPage(browser);
  const g = await ensureCurriculum(tab1, NAME, [{ name: 'Bài 1 · 你好', steps: ['Chào hỏi'] }]);
  const tab2 = await ctx.newPage();

  // 1. Tab 1 opens the delete confirmation.
  await tab1.goto(`/gv/giao-trinh/${g.id}`);
  await curriculumAction(tab1, 'Xóa giáo trình');
  const dlg = tab1.getByRole('alertdialog');
  await expect.soft(dlg).toContainText(`Xóa giáo trình ${NAME}?`);
  await expect.soft(dlg).toContainText('Sẽ xóa 1 bài cùng mọi mục. Thao tác không thể hoàn tác.');
  await shot(tab1, 'TC022', 1);

  // 2. Tab 2 creates a class with it.
  await wizardToStep4(tab2, 'Lớp HSK1-C4 Sáng', '2026-10-20', ['Học viên Một'], NAME);
  await tab2.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect.soft(tab2.getByText('Đã tạo lớp «Lớp HSK1-C4 Sáng»', { exact: true })).toBeVisible();
  await shot(tab2, 'TC022', 2);

  // 3. Tab 1 confirms.
  await dlg.getByRole('button', { name: 'Xóa giáo trình' }).click();
  await expect
    .soft(tab1.getByRole('alertdialog'))
    .toContainText('Không thể xóa: giáo trình đang được dùng bởi 1 lớp.');
  await expect.soft(tab1.getByRole('alertdialog')).toContainText('Lớp HSK1-C4 Sáng');
  await shot(tab1, 'TC022', 3);

  // 4. Reload T06; hv1 S01.
  await tab1.reload();
  await expect.soft(tab1.getByRole('button', { name: 'Dùng bởi 1 lớp' })).toBeVisible();
  await tab1.getByRole('button', { name: 'Dùng bởi 1 lớp' }).click();
  await expect
    .soft(
      tab1
        .getByRole('dialog', { name: 'Lớp sử dụng' })
        .getByRole('link', { name: /Lớp HSK1-C4 Sáng/ }),
    )
    .toBeVisible();
  await shot(tab1, 'TC022', '4a');
  const { page: hv } = await hvPage(browser, await hvId(tab1, 1));
  await hv.goto('/hv');
  await expect.soft(hv.getByRole('link', { name: /Lớp HSK1-C4 Sáng/ })).toBeVisible();
  await shot(hv, 'TC022', '4b');
});
