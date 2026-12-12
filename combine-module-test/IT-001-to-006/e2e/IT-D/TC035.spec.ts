import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S02,
  T04,
  deckBlock,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  sectionToggle,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC035 [003:AC-16.1] [003:AC-17.3] [003:AC-17.4] [003:AC-13.6] [004:AC-13.2] [002:AC-10.3] Ẩn "Bài học" của Bài 1 với lớp A ở T04 → HV lớp A không còn tab/bước học; HV lớp B cùng giáo trình vẫn thấy', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D08');
  const les = await newLesson(g, cur.id);
  await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT), deckBlock()]);
  await step(g, les.id, 'Giới thiệu bản thân', [textBlock('我叫 Minh。')]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const [hv1, hv2] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv2@sat.dev')];
  const sang = await newClass(g, 'Lớp HSK1-D08 Sáng', cur.id, [hv1]);
  const chieu = await newClass(g, 'Lớp HSK1-D08 Chiều', cur.id, [hv2]);
  await setDeadline(g, sang.id, b1, '2026-10-31');
  await setDeadline(g, chieu.id, b1, '2026-10-31');
  const a = await hvByEmail(browser, g, 'hv1@sat.dev');
  const b = await hvByEmail(browser, g, 'hv2@sat.dev');

  // 1. T04 Sáng, tab Nội dung, "Ẩn với lớp" on Bài học.
  await g.goto(T04(sang.id, 'noi-dung'));
  await sectionToggle(g, 'Bài học').click();
  const dlg = g.getByRole('alertdialog');
  await expect(dlg).toContainText(
    'Ẩn «Bài học» của «Bài 1 · 你好» với lớp Lớp HSK1-D08 Sáng? Học viên của lớp này sẽ không còn thấy phần này, kể cả kết quả đã làm. Điểm xếp hạng đã có được giữ nguyên. Các lớp khác dùng giáo trình này không bị ảnh hưởng. Bạn có thể hiện lại bất cứ lúc nào.',
  );
  await shot(g, 'TC035', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Ẩn với lớp' }).click();
  await see(g, 'Đã ẩn «Bài học» của «Bài 1 · 你好» với lớp');
  const btn = g.getByRole('button', { name: 'Hiện với lớp: Bài học của Bài 1 · 你好' });
  await expect(btn).toHaveText('Hiện với lớp');
  await expect(
    btn.locator('xpath=ancestor::td[1]').getByText('Đang ẩn', { exact: true }),
  ).toBeVisible();
  await see(g, '1 bài · 1 phần đang ẩn với lớp này');
  await shot(g, 'TC035', 2);

  // 3. HV1 (≥ 5 s later): S02 row only "Bài tập"; S11 has no Bài học tab.
  await g.waitForTimeout(5_000);
  await a.page.goto(S02(sang.id));
  const row = hvRow(a.page, 'Bài 1 · 你好');
  await expect(row.locator('.chip', { hasText: /^Bài tập$/ })).toBeVisible();
  await expect(row.locator('.chip', { hasText: /^Bài học$/ })).toHaveCount(0);
  await row.click();
  await expect(a.page.locator('[data-screen="S11"]')).toBeVisible();
  await expect(a.page.getByRole('tab', { name: /^Bài học/ })).toHaveCount(0);
  await expect(a.page.getByText('Chào hỏi', { exact: true })).toHaveCount(0);
  await expect(a.page.getByText('Giới thiệu bản thân')).toHaveCount(0);
  await expect(a.page.getByRole('tab', { name: /^Bài tập/ })).toBeVisible();
  await expect(hvRow(a.page, 'Bộ 1 · Chào hỏi')).toBeVisible();
  await shot(a.page, 'TC035', 3);

  // 4. HV2 (Chiều) still sees both sections.
  await b.page.goto(S02(chieu.id));
  const rowB = hvRow(b.page, 'Bài 1 · 你好');
  await expect(rowB.locator('.chip', { hasText: /^Bài học$/ })).toBeVisible();
  await expect(rowB.locator('.chip', { hasText: /^Bài tập$/ })).toBeVisible();
  await rowB.click();
  await b.page.getByRole('tab', { name: /^Bài học/ }).click();
  const steps = b.page.locator('[data-screen="S11"] .hv-list .hv-row');
  await expect(steps).toHaveCount(2);
  await expect(steps.nth(0)).toHaveText(/^1\s*Chào hỏi/);
  await expect(steps.nth(1)).toHaveText(/^2\s*Giới thiệu bản thân/);
  await shot(b.page, 'TC035', 4);
});
