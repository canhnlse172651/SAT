import { expect, test } from '@playwright/test';
import { binhPage, ensureClass, ensureCurriculum, lanPage, shot, wizardStep1 } from './helpers';

test('TC010 [002:AC-1.4] [003:AC-2.4] [002:AC-1.2] [003:AC-5.3] [002:AC-4.4] Tên giáo trình và tên lớp chỉ duy nhất trong workspace: Thầy Bình tạo được giáo trình / lớp trùng tên của Cô Lan; số "Dùng bởi" của Cô Lan không bị cộng', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-A10');
  await ensureClass(lan, {
    name: 'Lớp HSK1-A10 Sáng',
    curriculumId: g.id,
    startDate: '2026-10-20',
  });
  const { page: binh } = await binhPage(browser, 'binh.it.a10@sat.dev');

  // 1. T05 → Tạo giáo trình.
  await binh.goto('/gv/giao-trinh');
  await binh.getByRole('button', { name: 'Tạo giáo trình' }).first().click();
  const dlg = binh.getByRole('dialog');
  await dlg.getByLabel('Tên').first().fill('HSK1 Giao tiếp IT-A10');
  await dlg.getByRole('button', { name: 'HSK1', exact: true }).click();
  await dlg.getByRole('button', { name: 'Tạo giáo trình' }).click();
  await expect.soft(binh.getByText('Đã tạo giáo trình', { exact: true })).toBeVisible();
  await expect.soft(binh).toHaveURL(/\/gv\/giao-trinh\/[0-9a-f]{24}$/);
  await expect.soft(binh.getByRole('heading', { level: 1 })).toContainText('HSK1 Giao tiếp IT-A10');
  await expect.soft(binh.getByText('Tên giáo trình đã tồn tại')).toHaveCount(0);
  await shot(binh, 'TC010', 1);

  // 2. T03 full wizard.
  await wizardStep1(binh, 'Lớp HSK1-A10 Sáng', '2026-10-30');
  await binh.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await binh.getByRole('radio', { name: /HSK1 Giao tiếp IT-A10/ }).click();
  await binh.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await binh.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect
    .soft(binh.getByText('Đã tạo lớp «Lớp HSK1-A10 Sáng»', { exact: true }))
    .toBeVisible();
  await expect.soft(binh).toHaveURL(/\/gv\/lop-hoc\/[0-9a-f]{24}$/);
  await shot(binh, 'TC010', 2);

  // 3. Same name, other case, in Bình's workspace.
  await wizardStep1(binh, 'lớp hsk1-a10 sáng', '2026-10-30');
  await expect.soft(binh.getByText('Tên lớp đã tồn tại').first()).toBeVisible();
  await expect.soft(binh.getByText(/Bước 1\/4/)).toBeVisible();
  await expect.soft(binh.getByText(/Bước 2\/4/)).toHaveCount(0);
  await shot(binh, 'TC010', 3);

  // 4. Cô Lan's lists.
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill('IT-A10');
  await expect.soft(lan.getByRole('link', { name: /HSK1 Giao tiếp IT-A10/ })).toHaveCount(1);
  await shot(lan, 'TC010', '4a');
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  const used = lan.getByRole('button', { name: 'Dùng bởi 1 lớp' });
  await expect.soft(used).toBeVisible();
  await used.click();
  const pop = lan.getByRole('dialog', { name: 'Lớp sử dụng' });
  await expect.soft(pop.getByRole('link')).toHaveCount(1);
  await expect.soft(pop.getByRole('link', { name: /Lớp HSK1-A10 Sáng/ })).toBeVisible();
  await shot(lan, 'TC010', '4b');
  await lan.goto('/gv/lop-hoc');
  const all = lan
    .getByRole('group', { name: 'Lọc theo trạng thái' })
    .getByRole('button', { name: /^Tất cả/ });
  await all.click();
  await lan.getByLabel('Tìm theo tên lớp').fill('A10');
  await expect.soft(lan.getByRole('row').filter({ hasText: 'Lớp HSK1-A10 Sáng' })).toHaveCount(1);
  await shot(lan, 'TC010', '4c');
});
