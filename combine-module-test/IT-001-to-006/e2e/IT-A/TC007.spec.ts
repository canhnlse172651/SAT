import { expect, test } from '@playwright/test';
import {
  REFUSED,
  binhPage,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  scheduledExam,
  setDeadline,
  setupA,
  shot,
  student,
  api,
} from './helpers';

test('TC007 [003:AC-14.5] [003:AC-20.7] [005:AC-21.9] [008:AC-9.2] [006:AC-16.2] [006:AC-7.1] HV của Cô Lan mở S02 / Thành viên / S11 / S05 / S09 / S08 của lớp và bài thi thuộc workspace Thầy Bình → thông báo 003 AC-14.5 về S01, "Không tìm thấy lớp.", A05', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  await setupA(lan, browser);
  const H = await hvId(lan, 1);
  // Thầy Bình's class, curriculum, HV and open exam (real 001/002/003/006 APIs).
  const { page: binh } = await binhPage(browser, 'binh.it.a7@sat.dev');
  const g = await ensureCurriculum(binh, 'HSK1 Giao tiếp IT-A7');
  const ha = await student(binh, 'Lê Thu Hà', 'a.le.thu.ha@sat.dev', { activate: true });
  const LB = (
    await ensureClass(binh, {
      name: 'Lớp HSK1-A7 Sáng',
      curriculumId: g.id,
      studentIds: [ha.id],
      startDate: '2026-10-20',
    })
  ).id;
  const BB = g.lessons[0]!.id;
  const SB = g.lessons[0]!.sets[0]!;
  await setDeadline(binh, LB, SB, '2026-10-31');
  const ex = await api(binh, 'GET', '/exams');
  let EB = (ex.items ?? []).find((e: any) => e.name === 'Kiểm tra giữa kỳ HSK1 IT-A7')?.id;
  if (!EB)
    EB = (
      await scheduledExam(binh, 'Kiểm tra giữa kỳ HSK1 IT-A7', [LB], { openIn: 0, closeAfter: 180 })
    ).id;

  const { page: hv } = await hvPage(browser, H);
  const hidden = ['Lớp HSK1-A7 Sáng', 'HSK1 Giao tiếp IT-A7', 'Lê Thu Hà'];
  const refused = async (path: string, n: string, more: string[] = []) => {
    await hv.goto(path);
    await expect.soft(hv.getByText(REFUSED).first()).toBeVisible({ timeout: 10_000 });
    await expect.soft(hv).toHaveURL(/\/hv$/);
    await shot(hv, 'TC007', n);
    const text = await hv.locator('body').innerText();
    for (const h of [...hidden, ...more]) expect.soft(text, `${path}: "${h}"`).not.toContain(h);
  };
  // 1–4.
  await refused(`/hv/lop/${LB}`, '1');
  await refused(`/hv/lop/${LB}?xem=thanh-vien`, '2');
  await refused(`/hv/lop/${LB}/bai/${BB}`, '3', ['Bài 1 · 你好']);
  await refused(`/hv/lop/${LB}/bai-tap/${SB}`, '4', ['Bộ 1 · Chào hỏi', '你好 nghĩa là gì?']);
  await expect.soft(hv.getByRole('button', { name: 'Bắt đầu làm' })).toHaveCount(0);
  // 5. S09.
  await hv.goto(`/hv/xep-hang?lop=${LB}`);
  await expect
    .soft(hv.getByText('Không tìm thấy lớp.', { exact: true }))
    .toBeVisible({ timeout: 10_000 });
  const t5 = await hv.locator('body').innerText();
  for (const h of hidden) expect.soft(t5).not.toContain(h);
  await shot(hv, 'TC007', 5);
  // 6. S08 → A05; S07 without the exam.
  await hv.goto(`/hv/bai-thi/${EB}`);
  await expect
    .soft(hv.getByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }))
    .toBeVisible({ timeout: 10_000 });
  expect.soft(await hv.locator('body').innerText()).not.toContain('Kiểm tra giữa kỳ HSK1 IT-A7');
  await shot(hv, 'TC007', '6a');
  await hv.goto('/hv/bai-thi');
  await hv.waitForLoadState('networkidle');
  await expect.soft(hv.getByText('Kiểm tra giữa kỳ HSK1 IT-A7')).toHaveCount(0);
  await shot(hv, 'TC007', '6b');
});
