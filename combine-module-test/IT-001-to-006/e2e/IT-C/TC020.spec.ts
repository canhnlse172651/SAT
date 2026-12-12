import { expect, test } from '@playwright/test';
import {
  curriculumAction,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  shot,
  wizardStep1,
} from './helpers';

const NAME = 'HSK1 Giao tiếp IT-C2';

test('TC020 [002:AC-13.2] [002:AC-13.5] [002:AC-13.6] [003:AC-4.1] [003:AC-7.1] [002:AC-10.1] Xóa giáo trình đang được lớp dùng bị chặn → "Lưu trữ": biến mất khỏi T05 mặc định và bước 3 T03, lớp vẫn hoạt động và HV vẫn học; "Khôi phục" → chọn lại được', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, NAME, [{ name: 'Bài 1 · 你好', steps: ['Chào hỏi'] }]);
  const h1 = await hvId(lan, 1);
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-C2 Sáng',
      curriculumId: g.id,
      studentIds: [h1],
      startDate: '2026-10-20',
    })
  ).id;

  // 1. Xóa giáo trình → blocked.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await curriculumAction(lan, 'Xóa giáo trình');
  const dlg = lan.getByRole('alertdialog');
  await expect.soft(dlg).toContainText('Không thể xóa: giáo trình đang được dùng bởi 1 lớp.');
  await expect.soft(dlg).toContainText('Lớp HSK1-C2 Sáng');
  await expect.soft(dlg.getByRole('button', { name: 'Lưu trữ' })).toBeVisible();
  await shot(lan, 'TC020', 1);
  // 2. Lưu trữ.
  await dlg.getByRole('button', { name: 'Lưu trữ' }).click();
  await expect.soft(lan.getByText(/^Đã lưu trữ giáo trình/)).toBeVisible();
  await expect.soft(lan.getByRole('heading', { level: 1 })).toContainText('Đã lưu trữ');
  await shot(lan, 'TC020', 2);

  // 3. T05 default / Đã lưu trữ.
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill(NAME);
  await expect.soft(lan.getByRole('link', { name: new RegExp(NAME) })).toHaveCount(0);
  await lan.getByRole('switch', { name: 'Đã lưu trữ' }).click();
  await expect.soft(lan.getByRole('link', { name: new RegExp(NAME) })).toBeVisible();
  await shot(lan, 'TC020', 3);

  // 4. T03 step 3.
  await wizardStep1(lan, 'Lớp HSK1-C2b Sáng', '2026-10-30');
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByLabel('Tìm giáo trình').fill('IT-C2');
  await expect.soft(lan.getByText(/^Không có giáo trình phù hợp\.?$/)).toBeVisible();
  await shot(lan, 'TC020', 4);

  // 5. T04 + hv1 still learns.
  await lan.goto(`/gv/lop-hoc/${L}`);
  const sub = lan.locator('.page-sub').first();
  await expect.soft(sub).toContainText(NAME);
  await expect.soft(sub.locator('.hsk')).toHaveText('HSK1');
  await expect.soft(lan.getByText('Đang học').first()).toBeVisible();
  await shot(lan, 'TC020', '5a');
  const { page: hv } = await hvPage(browser, h1);
  await hv.goto(`/hv/lop/${L}`);
  await hv.getByRole('link', { name: /Bài 1 · 你好/ }).click();
  await hv
    .getByRole('link', { name: /Chào hỏi/ })
    .first()
    .click();
  await expect.soft(hv).toHaveURL(/\/buoc\//);
  await expect.soft(hv.getByText('Chào hỏi').first()).toBeVisible();
  await shot(hv, 'TC020', '5b');

  // 6. Khôi phục.
  await lan.goto('/gv/giao-trinh');
  await lan.getByRole('switch', { name: 'Đã lưu trữ' }).click();
  await lan.getByLabel('Tìm giáo trình').fill(NAME);
  await lan.getByRole('button', { name: `Khôi phục ${NAME}` }).click();
  await expect.soft(lan.getByText('Đã khôi phục giáo trình.', { exact: true })).toBeVisible();
  await lan.getByRole('switch', { name: 'Đã lưu trữ' }).click();
  await expect.soft(lan.getByRole('link', { name: new RegExp(NAME) })).toBeVisible();
  await shot(lan, 'TC020', 6);

  // 7. T03 step 3 again.
  await wizardStep1(lan, 'Lớp HSK1-C2b Sáng', '2026-10-30');
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByLabel('Tìm giáo trình').fill('IT-C2');
  const r = lan.getByRole('radio', { name: new RegExp(NAME) });
  await expect.soft(r).toBeVisible();
  await expect.soft(r).toContainText('Dùng bởi 1 lớp');
  await shot(lan, 'TC020', 7);
});
