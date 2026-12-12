import { expect, test } from '@playwright/test';
import {
  api,
  binhPage,
  ensureClass,
  ensureCurriculum,
  expectA05,
  hvId,
  hvPage,
  lanPage,
  scheduledExam,
  setDeadline,
  shot,
  submitSetApi,
} from './helpers';

test('TC003 [003:AC-14.6] [008:AC-9.4] [005:AC-20.5] [006:AC-16.1] [006:AC-3.1] Thầy Bình mở trực tiếp URL lớp T04, tab Xếp hạng, bài nộp T14, bài thi T22/T16 của Cô Lan → A05 / "Không tìm thấy lớp."; T02, T10, ô "Lớp được giao" không lộ dữ liệu Cô Lan', async ({
  browser,
}) => {
  // Preconditions (Cô Lan, real 002/003/005/006 APIs).
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-A');
  const H = await hvId(lan, 1);
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-A Sáng',
      curriculumId: g.id,
      studentIds: [H],
      startDate: '2026-10-20',
    })
  ).id;
  const S = g.lessons[0]!.sets[0]!;
  await setDeadline(lan, L, S, '2026-10-31');
  const { page: hv1, ctx } = await hvPage(browser, H);
  const done = await api(hv1, 'GET', `/learn/classes/${L}/sets/${S}`);
  if (!JSON.stringify(done).includes('"submitted"'))
    await submitSetApi(hv1, L, S).catch(() => undefined);
  await ctx.close();
  const exams = await api(lan, 'GET', '/exams');
  let E = (exams.items ?? []).find((e: any) => e.name === 'Kiểm tra giữa kỳ HSK1 IT-A')?.id;
  if (!E) E = (await scheduledExam(lan, 'Kiểm tra giữa kỳ HSK1 IT-A', [L], { openIn: 24 * 60 })).id;

  const { page: binh } = await binhPage(browser, 'binh.it.a3@sat.dev');
  const hidden = [
    'Lớp HSK1-A Sáng',
    'HSK1 Giao tiếp IT-A',
    'Học viên Một',
    'hv1@sat.dev',
    'Kiểm tra giữa kỳ HSK1 IT-A',
    '你好 nghĩa là gì?',
  ];

  // 1. T04.
  await binh.goto(`/gv/lop-hoc/${L}`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC003', 1);
  // 2. Tabs Học viên / Nội dung.
  await binh.goto(`/gv/lop-hoc/${L}?tab=hoc-vien`);
  await expectA05(binh, [...hidden, '31/10']);
  await shot(binh, 'TC003', '2a');
  await binh.goto(`/gv/lop-hoc/${L}?tab=noi-dung`);
  await expectA05(binh, [...hidden, 'Hiển thị', 'Đang ẩn']);
  await shot(binh, 'TC003', '2b');
  // 3. Tab Xếp hạng → "Không tìm thấy lớp." (008 AC-9.4).
  await binh.goto(`/gv/lop-hoc/${L}?tab=xep-hang`);
  await binh.waitForLoadState('networkidle');
  await shot(binh, 'TC003', 3);
  const t3 = await binh.locator('body').innerText();
  test
    .info()
    .annotations.push({ type: 'step3', description: t3.replace(/\s+/g, ' ').slice(0, 300) });
  await expect.soft(binh.getByText('Không tìm thấy lớp.', { exact: true })).toBeVisible();
  for (const h of hidden) expect.soft(t3).not.toContain(h);
  // 4. T14.
  await binh.goto(`/gv/bai-nop?lop=${L}&hv=${H}&bo=${S}`);
  await expectA05(binh, [...hidden, 'Xin chào']);
  await shot(binh, 'TC003', 4);
  // 5. T22 / T16.
  await binh.goto(`/gv/bai-thi/${E}`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC003', '5a');
  await binh.goto(`/gv/bai-thi/${E}/ket-qua?lop=${L}`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC003', '5b');
  // 6. T02 (Tất cả), T10, T22 new → "Lớp được giao".
  await binh.goto('/gv/lop-hoc');
  await binh.waitForLoadState('networkidle');
  const all = binh
    .getByRole('group', { name: 'Lọc theo trạng thái' })
    .getByRole('button', { name: /^Tất cả/ });
  if (await all.count()) await all.click();
  await expect.soft(binh.getByText('Lớp HSK1-A Sáng')).toHaveCount(0);
  await shot(binh, 'TC003', '6a');
  await binh.goto('/gv/bai-thi');
  await binh.waitForLoadState('networkidle');
  await expect.soft(binh.getByText('Kiểm tra giữa kỳ HSK1 IT-A')).toHaveCount(0);
  await binh.goto('/gv/bai-thi/moi');
  await binh.getByRole('button', { name: 'Chọn lớp…' }).click();
  const pop = binh.getByRole('group', { name: 'Chọn lớp được giao' });
  await expect(pop).toBeVisible();
  await expect.soft(pop.getByText('Lớp HSK1-A Sáng')).toHaveCount(0);
  await expect.soft(pop.getByRole('checkbox')).toHaveCount(0);
  await shot(binh, 'TC003', '6b');
});
