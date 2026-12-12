import { expect, test } from '@playwright/test';
import {
  api,
  curriculumAction,
  draftExam,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  onlyInClasses,
  shot,
  wizardStep1,
} from './helpers';

const CLS = 'Lớp HSK1-C7 Sáng';
const EXAM = 'Kiểm tra giữa kỳ HSK1 IT-C7';

test('TC025 [003:AC-11.1] [003:AC-11.2] [003:AC-11.5] [002:AC-4.4] [002:AC-13.1] [001:AC-11.1] Xóa lớp chưa có bài nộp → "Dùng bởi" giảm, lớp rời khỏi "Lớp được giao" của bài thi, S01 và "Số lớp" của HV cập nhật; giáo trình xóa được; tên lớp dùng lại được', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-C7', [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
  ]);
  const g2 = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-C7b', [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
  ]);
  const [h1, h2] = [await hvId(lan, 1), await hvId(lan, 2)];
  const C7 = (
    await ensureClass(lan, {
      name: CLS,
      curriculumId: g.id,
      studentIds: [h1, h2],
      startDate: '2026-11-15',
    })
  ).id;
  const C7b = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-C7b Sáng',
      curriculumId: g2.id,
      studentIds: [h1],
      startDate: '2026-10-20',
    })
  ).id;
  const ex = await draftExam(lan, EXAM, [C7, C7b]);
  await onlyInClasses(lan, browser, h1, [C7, C7b]);

  // 1. Xóa lớp.
  await lan.goto(`/gv/lop-hoc/${C7}`);
  await lan.getByRole('button', { name: 'Xóa lớp' }).click();
  await expect
    .soft(
      lan.getByText(`Xóa lớp ${CLS}? Lớp có 2 học viên. Thao tác này không thể hoàn tác.`, {
        exact: true,
      }),
    )
    .toBeVisible();
  await shot(lan, 'TC025', 1);
  // 2. Confirm.
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Xóa lớp' }).click();
  await expect.soft(lan).toHaveURL(/\/gv\/lop-hoc$/);
  await expect.soft(lan.getByText(`Đã xóa lớp «${CLS}»`, { exact: true })).toBeVisible();
  await expect.soft(lan.getByRole('link', { name: CLS, exact: true })).toHaveCount(0);
  await shot(lan, 'TC025', 2);

  // 3. T05 / T06.
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill('HSK1 Giao tiếp IT-C7');
  await expect
    .soft(lan.locator('li.cur-tile').filter({ has: lan.getByRole('link', { name: /HSK1 Giao tiếp IT-C7(?!b)/ }) }))
    .toContainText('Dùng bởi 0 lớp');
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await lan.getByRole('button', { name: 'Dùng bởi 0 lớp' }).click();
  await expect
    .soft(lan.getByRole('dialog', { name: 'Lớp sử dụng' }).getByText('Chưa có lớp nào.'))
    .toBeVisible();
  await shot(lan, 'TC025', 3);
  await lan.keyboard.press('Escape');

  // 4. T22 of the exam.
  await lan.goto(`/gv/bai-thi/${ex.id}`);
  const chips = lan.locator('.xm-chips .xm-chip');
  await expect.soft(chips).toHaveCount(1);
  await expect.soft(chips.first()).toContainText('Lớp HSK1-C7b Sáng');
  const exam = await api(lan, 'GET', `/exams/${ex.id}`);
  expect.soft(exam.name).toBe(EXAM);
  expect.soft(exam.content.questions.length).toBe(1);
  await shot(lan, 'TC025', 4);

  // 5. hv1 S01 + T11 Số lớp.
  const { page: hv } = await hvPage(browser, h1);
  await hv.goto('/hv');
  await expect.soft(hv.getByRole('link', { name: /Lớp HSK1-C7b Sáng/ })).toBeVisible();
  await expect.soft(hv.getByRole('link', { name: new RegExp(`${CLS}`) })).toHaveCount(0);
  await shot(hv, 'TC025', '5a');
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('hv1@sat.dev');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'hv1@sat.dev' }).locator('td.r.num'))
    .toHaveText('1');
  await shot(lan, 'TC025', '5b');

  // 6. Delete the curriculum.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await curriculumAction(lan, 'Xóa giáo trình');
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Xóa giáo trình' }).click();
  await expect.soft(lan.getByText('Đã xóa giáo trình', { exact: true })).toBeVisible();
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill('HSK1 Giao tiếp IT-C7');
  await expect.soft(lan.getByRole('link', { name: /HSK1 Giao tiếp IT-C7(?!b)/ })).toHaveCount(0);
  await shot(lan, 'TC025', 6);

  // 7. Same class name again.
  await wizardStep1(lan, CLS, '2026-11-15');
  await expect.soft(lan.getByText('Tên lớp đã tồn tại')).toHaveCount(0);
  await expect.soft(lan.getByText('Bước 2/4 · Thêm học viên', { exact: true })).toBeVisible();
  await shot(lan, 'TC025', 7);
});
