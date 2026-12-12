import { expect, test } from '@playwright/test';
import {
  ensureClass,
  ensureCurriculum,
  hideSection,
  hvId,
  hvPage,
  lanPage,
  setDeadline,
  shot,
  submitSetApi,
  wizardStep1,
} from './helpers';

const ORIG = 'HSK1 Giao tiếp IT-C8';
const COPY = 'HSK1 Giao tiếp IT-C8 (bản sao)';

test('TC026 [002:AC-15.2] [002:AC-15.3] [003:AC-5.3] [003:AC-21.7] [003:AC-19.9] [002:AC-4.1] Nhân bản giáo trình đang dùng (có bài nộp, có phần ẩn, có hạn nộp) → bản sao "Dùng bởi 0 lớp", không "Có dữ liệu học viên"; lớp mới dùng bản sao có mọi phần "Hiển thị" và bộ "Chưa mở"', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, ORIG);
  const [h1, h2] = [await hvId(lan, 1), await hvId(lan, 2)];
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-C8 Sáng',
      curriculumId: g.id,
      studentIds: [h1],
      startDate: '2026-10-20',
    })
  ).id;
  await setDeadline(lan, L, g.lessons[0]!.sets[0]!, '2026-10-31');
  const { page: hv1, ctx } = await hvPage(browser, h1);
  await submitSetApi(hv1, L, g.lessons[0]!.sets[0]!); // "hv1 đã nộp qua S05" (real 005 API)
  await ctx.close();
  await hideSection(lan, L, g.lessons[0]!.id, 'lesson', true);

  // 1. Nhân bản.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await lan.getByRole('button', { name: 'Nhân bản', exact: true }).click();
  const dlg = lan.getByRole('dialog', { name: 'Nhân bản giáo trình' });
  await expect.soft(dlg.getByLabel('Tên').first()).toHaveValue(COPY);
  await expect
    .soft(dlg.getByRole('button', { name: 'HSK1', exact: true }))
    .toHaveAttribute('aria-pressed', 'true');
  await dlg.getByRole('button', { name: 'Nhân bản' }).click();
  await expect.soft(lan.getByText('Đã nhân bản giáo trình', { exact: true })).toBeVisible();
  await expect(lan).not.toHaveURL(new RegExp(g.id));
  await shot(lan, 'TC026', 1);

  // 2. The copy.
  await expect.soft(lan.getByRole('heading', { level: 1 })).toContainText(COPY);
  const used = lan.getByRole('button', { name: 'Dùng bởi 0 lớp' });
  await expect.soft(used).toBeVisible();
  const row = lan.getByRole('listitem', { name: 'Bài 1 · 你好', exact: true });
  await expect.soft(row).toContainText('Đã xuất bản');
  await expect.soft(lan.getByText('Có dữ liệu học viên')).toHaveCount(0);
  await used.click();
  await expect
    .soft(lan.getByRole('dialog', { name: 'Lớp sử dụng' }).getByText('Chưa có lớp nào.'))
    .toBeVisible();
  await shot(lan, 'TC026', 2);
  await lan.keyboard.press('Escape');

  // 3. New class on the copy.
  await wizardStep1(lan, 'Lớp HSK1-C8b Sáng', '2026-10-20');
  await lan.getByLabel('Tìm học viên').fill('Học viên Hai');
  await lan
    .getByRole('group', { name: 'Học viên trong workspace' })
    .getByRole('checkbox', { name: 'Học viên Hai' })
    .check();
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByLabel('Tìm giáo trình').fill(COPY);
  const r = lan.getByRole('radio', { name: /HSK1 Giao tiếp IT-C8 \(bản sao\)/ });
  await expect.soft(r).toContainText('Dùng bởi 0 lớp');
  await expect.soft(r).toContainText('1 bài đã xuất bản');
  await shot(lan, 'TC026', 3);
  await r.click();
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect(lan).toHaveURL(/\/gv\/lop-hoc\/[0-9a-f]{24}$/);
  const L2 = lan.url().split('/').pop()!;

  // 4. Tab Nội dung.
  await lan.goto(`/gv/lop-hoc/${L2}?tab=noi-dung`);
  const panel = lan.getByRole('tabpanel');
  await expect.soft(panel.getByText('Hiển thị', { exact: true })).toHaveCount(2);
  await expect.soft(panel.getByText('Đang ẩn', { exact: true })).toHaveCount(0);
  await expect.soft(panel.getByText('Đặt hạn', { exact: true }).first()).toBeVisible();
  await expect.soft(panel.getByText('Chưa mở với học viên').first()).toBeVisible();
  await shot(lan, 'TC026', 4);

  // 5. hv2 on S11.
  const { page: hv2 } = await hvPage(browser, h2);
  await hv2.goto(`/hv/lop/${L2}`);
  await hv2.getByRole('link', { name: /Bài 1 · 你好/ }).click();
  await expect.soft(hv2.getByRole('tab', { name: /Bài học/ })).toBeVisible();
  await hv2.getByRole('tab', { name: /Bài tập/ }).click();
  const set = hv2.getByRole('group', { name: 'Bộ 1 · Chào hỏi — Chưa mở' });
  await expect.soft(set).toHaveAttribute('aria-disabled', 'true');
  await expect.soft(set).toContainText('Chưa mở');
  await expect.soft(set).toContainText('Giáo viên chưa đặt hạn nộp');
  await expect.soft(set.getByRole('link')).toHaveCount(0);
  await shot(hv2, 'TC026', 5);

  // 6. Original unchanged.
  await lan.goto(`/gv/giao-trinh/${g.id}`);
  await expect.soft(lan.getByRole('button', { name: 'Dùng bởi 1 lớp' })).toBeVisible();
  await expect
    .soft(lan.getByRole('listitem', { name: 'Bài 1 · 你好', exact: true }))
    .toContainText('Có dữ liệu học viên');
  await shot(lan, 'TC026', 6);
});
