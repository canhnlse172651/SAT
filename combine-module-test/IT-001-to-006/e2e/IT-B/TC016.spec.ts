import { expect, test } from '@playwright/test';
import {
  doSetOnScreen,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  setDeadline,
  shot,
} from './helpers';

test('TC016 [001:AC-13.3] [005:AC-15.1] [005:AC-16.1] [001:AC-12.2] [001:AC-12.3] [003:AC-8.1] [003:AC-20.3] [008:AC-10.1] HV đã nộp bộ bài tập thật qua S05 không xóa được; "Khóa tài khoản" thay thế → HV vẫn trong lớp với "Đã khóa", vẫn ở Thành viên S02 (không nhãn) và tab Xếp hạng; HV bị đăng xuất', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B6');
  const [h1, h3] = [await hvId(lan, 1), await hvId(lan, 3)];
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B6 Sáng',
      curriculumId: g.id,
      studentIds: [h1, h3],
      startDate: '2026-10-20',
    })
  ).id;
  await setDeadline(lan, L, g.lessons[0]!.sets[0]!, '2026-10-31');
  const { page: hv3 } = await hvPage(browser, h3);

  // 1. hv3 through S01 → S02 → S11 → S05.
  await hv3.goto('/hv');
  await hv3.getByRole('link', { name: /Lớp HSK1-B6 Sáng/ }).click();
  await hv3.getByRole('link', { name: /Bài 1 · 你好/ }).click();
  await hv3.getByRole('tab', { name: /Bài tập/ }).click();
  await hv3
    .getByRole('tabpanel')
    .getByRole('link', { name: /Bộ 1 · Chào hỏi/ })
    .click();
  await doSetOnScreen(hv3, 'Xin chào');
  await expect.soft(hv3).toHaveURL(/\/ket-qua$/);
  await expect.soft(hv3.getByText('Xin chào').first()).toBeVisible();
  await shot(hv3, 'TC016', '1a');
  await hv3.goto(`/hv/lop/${L}/bai/${g.lessons[0]!.id}?tab=bai-tap`);
  await expect.soft(hv3.getByRole('tabpanel')).toContainText(/Đã hoàn thành · 1\s*\/\s*1/);
  await shot(hv3, 'TC016', '1b');
  await hv3.goto(`/hv/lop/${L}`);
  await expect(hv3.getByRole('link', { name: 'Bảng xếp hạng ›' })).toBeVisible();

  // 2. Xóa → blocked.
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('hv3@sat.dev');
  await lan.getByRole('button', { name: 'Xóa Học viên Ba' }).click();
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Xóa', exact: true }).click();
  const blocked = lan.getByRole('alertdialog');
  await expect
    .soft(blocked)
    .toContainText(
      'Học viên đã có bài nộp nên không thể xóa để giữ kết quả học tập. Bạn có thể khóa tài khoản thay thế.',
    );
  await expect.soft(blocked.getByRole('button', { name: 'Khóa tài khoản' })).toBeVisible();
  await shot(lan, 'TC016', 2);
  // 3. Khóa tài khoản.
  await blocked.getByRole('button', { name: 'Khóa tài khoản' }).click();
  await expect(lan.getByRole('alertdialog')).toBeHidden({ timeout: 15_000 });
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'hv3@sat.dev' }))
    .toContainText('Đã khóa');
  await shot(lan, 'TC016', 3);

  // 4. hv3 → "Bảng xếp hạng ›" → A01 locked.
  await hv3.getByRole('link', { name: 'Bảng xếp hạng ›' }).click();
  await expect.soft(hv3).toHaveURL(/\/dang-nhap/, { timeout: 10_000 });
  await expect
    .soft(
      hv3.getByText('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.', {
        exact: true,
      }),
    )
    .toBeVisible();
  await shot(hv3, 'TC016', 4);

  // 5. T04 Học viên + Xếp hạng.
  await lan.goto(`/gv/lop-hoc/${L}?tab=hoc-vien`);
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'Học viên Ba' }))
    .toContainText('Đã khóa');
  await expect
    .soft(lan.getByRole('tabpanel').getByText('Sĩ số 2/100', { exact: true }))
    .toBeVisible();
  await shot(lan, 'TC016', '5a');
  await lan.goto(`/gv/lop-hoc/${L}?tab=xep-hang`);
  await expect.soft(lan.getByRole('row').filter({ hasText: 'Học viên Ba' })).toHaveCount(1);
  await shot(lan, 'TC016', '5b');

  // 6. hv1 Thành viên.
  const { page: hv1 } = await hvPage(browser, h1);
  await hv1.goto(`/hv/lop/${L}?xem=thanh-vien`);
  const item = hv1
    .locator('section[aria-labelledby="s02-members"] ul.hv-list > li')
    .filter({ hasText: 'Học viên Ba' });
  await expect.soft(item).toHaveCount(1);
  await expect.soft(item).not.toContainText(/Đã khóa|khóa/);
  await shot(hv1, 'TC016', 6);
});
