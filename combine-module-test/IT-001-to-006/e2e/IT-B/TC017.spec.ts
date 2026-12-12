import { expect, test } from '@playwright/test';
import {
  advanceClock,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  resetClock,
  scheduledExam,
  shot,
} from './helpers';

const NAME = 'Kiểm tra giữa kỳ HSK1 IT-B7';

test('TC017 [001:AC-13.3] [006:AC-3.4] [006:AC-11.2] [003:AC-11.3] HV chỉ có bài nộp bài thi (006) cũng không xóa được và lớp được giao bài thi không xóa được', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  try {
    const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B7', [
      { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
    ]);
    const h2 = await hvId(lan, 2);
    const L = (
      await ensureClass(lan, {
        name: 'Lớp HSK1-B7 Sáng',
        curriculumId: g.id,
        studentIds: [h2],
        startDate: '2026-10-20',
      })
    ).id;
    await scheduledExam(lan, NAME, [L], { openIn: 5, dur: 30, closeAfter: 120 });

    // 1. +6 minutes → S07 shows the open exam.
    await advanceClock(lan, 360_000);
    const { page: hv } = await hvPage(browser, h2);
    await hv.goto('/hv/bai-thi');
    const card = hv.locator('article', { has: hv.getByRole('heading', { name: NAME }) });
    await expect.soft(card.getByRole('button', { name: 'Vào thi' })).toBeVisible();
    await shot(hv, 'TC017', 1);

    // 2. Take it.
    await card.getByRole('button', { name: 'Vào thi' }).click();
    await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
    await hv
      .getByRole('button', { name: /Xin chào/ })
      .or(hv.getByText('Xin chào', { exact: true }))
      .first()
      .click();
    await hv.getByRole('button', { name: 'Nộp bài' }).click();
    await hv.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
    await expect.soft(hv.getByLabel(/\d+\/100/).first()).toBeVisible();
    await shot(hv, 'TC017', '2a');
    await hv.goto('/hv/bai-thi');
    await expect.soft(card).toContainText(/Đã nộp · \d+\/100/);
    await shot(hv, 'TC017', '2b');

    // 3. Delete hv2 → blocked.
    await lan.goto('/gv/hoc-vien');
    await lan.getByLabel('Tìm học viên').fill('hv2@sat.dev');
    await lan.getByRole('button', { name: 'Xóa Học viên Hai' }).click();
    await lan.getByRole('alertdialog').getByRole('button', { name: 'Xóa', exact: true }).click();
    const blocked = lan.getByRole('alertdialog');
    await expect
      .soft(blocked)
      .toContainText(
        'Học viên đã có bài nộp nên không thể xóa để giữ kết quả học tập. Bạn có thể khóa tài khoản thay thế.',
      );
    await expect.soft(blocked.getByRole('button', { name: 'Khóa tài khoản' })).toBeVisible();
    await shot(lan, 'TC017', 3);
    await blocked.getByRole('button', { name: 'Đóng' }).click();
    await expect.soft(lan.getByRole('row').filter({ hasText: 'hv2@sat.dev' })).toHaveCount(1);

    // 4. T04 Tổng quan: Xóa lớp disabled.
    await lan.goto(`/gv/lop-hoc/${L}`);
    await expect.soft(lan.getByRole('row').or(lan.getByRole('tabpanel')).first()).toBeVisible();
    await expect.soft(lan.getByRole('button', { name: 'Xóa lớp' })).toBeDisabled();
    await expect
      .soft(lan.getByText('Không thể xóa lớp đã có bài nộp của học viên.', { exact: true }))
      .toBeVisible();
    await shot(lan, 'TC017', 4);
    await lan.goto(`/gv/lop-hoc/${L}?tab=hoc-vien`);
    await expect.soft(lan.getByRole('row').filter({ hasText: 'Học viên Hai' })).toHaveCount(1);
  } finally {
    // 5. Real clock again.
    await resetClock(lan);
  }
});
