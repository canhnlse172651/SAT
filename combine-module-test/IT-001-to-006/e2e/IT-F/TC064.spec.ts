import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S03,
  S11,
  T07,
  countingSet,
  exSet,
  getLesson,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC064 [005:AC-1.3] [004:AC-10.1] [005:AC-1.5] [005:AC-14.1] Chọn "Bước học liên kết" ở T09 → T07 liệt kê bộ trong "Bài tập luyện tập"; S05 của HV có "Luyện tập cho: Chào hỏi" mở S03', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-F01');
  const les = await newLesson(g, cur.id);
  const st1 = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const st2 = await step(g, les.id, 'Giới thiệu bản thân', [textBlock('我叫 Minh。')], true);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  const b2 = await exSet(g, les.id, 'Bộ 2 · Số đếm', countingSet(), true);
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-F01 Sáng', cur.id, [hv1]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');

  // 1. T07 tab Bài tập, "Bước học liên kết" of Bộ 1.
  await g.goto(T07(cur.id, les.id));
  await g.getByRole('tab', { name: /^Bài tập/ }).click();
  const set1 = g.locator(`[data-item="${b1}"]`);
  const pick1 = set1.getByLabel('Bước học liên kết');
  await expect(pick1.locator('option')).toHaveText([
    'Không liên kết',
    'Chào hỏi (Đã xuất bản)',
    'Giới thiệu bản thân (Nháp)',
  ]);
  expect(await pick1.evaluate((el: HTMLSelectElement) => el.multiple)).toBe(false);
  await shot(g, 'TC064', 1);

  // 2. Choose "Chào hỏi", "Lưu thay đổi".
  await pick1.selectOption({ label: 'Chào hỏi (Đã xuất bản)' });
  await set1.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(set1.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  await expect(set1.getByText(/^Đã lưu lúc \d\d:\d\d$/)).toBeVisible();
  await expect(pick1).toHaveValue(st1);

  // 3. Bộ 2 → "Chào hỏi", "Lưu nháp".
  const set2 = g.locator(`[data-item="${b2}"]`);
  await set2.getByLabel('Bước học liên kết').selectOption({ label: 'Chào hỏi (Đã xuất bản)' });
  await set2.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(set2.getByText(/^Đã lưu lúc \d\d:\d\d$/)).toBeVisible();
  await expect(set2.getByLabel('Bước học liên kết')).toHaveValue(st1);
  const saved = await getLesson(g, les.id);
  for (const id of [b1, b2])
    expect(saved.items.find((i: { id: string }) => i.id === id).content.stepId).toBe(st1);
  await shot(g, 'TC064', 3);

  // 4. Tab Bài học: the read-only "Bài tập luyện tập" of each step.
  await g.getByRole('tab', { name: /^Bài học/ }).click();
  const p1 = g.locator(`[data-item="${st1}"]`).getByRole('region', { name: 'Bài tập luyện tập' });
  await p1.scrollIntoViewIfNeeded();
  const lines = p1.locator('li');
  // Same T07 session, no reload (as the TC's steps): the list must already show both linked sets.
  await expect.soft(lines, '"Bài tập luyện tập" updated without reload').toHaveCount(2);
  if ((await lines.count()) !== 2) {
    await shot(g, 'TC064', '4-stale');
    await g.reload(); // keep checking the rest (and that the links were saved)
    await g.getByRole('tab', { name: /^Bài học/ }).click();
    await p1.scrollIntoViewIfNeeded();
  }
  await expect(lines).toHaveCount(2);
  await expect(lines.nth(0)).toContainText('Bộ 1 · Chào hỏi');
  await expect(lines.nth(0)).toContainText('Đã xuất bản');
  await expect(lines.nth(1)).toContainText('Bộ 2 · Số đếm');
  await expect(lines.nth(1)).toContainText('Nháp');
  await expect(p1.getByRole('button', { name: /liên kết|Thêm|Bỏ|Gỡ/ })).toHaveCount(0);
  await expect(p1.getByRole('combobox')).toHaveCount(0);
  const p2 = g.locator(`[data-item="${st2}"]`).getByRole('region', { name: 'Bài tập luyện tập' });
  await p2.scrollIntoViewIfNeeded();
  await expect(p2).toContainText(
    'Chưa có bộ bài tập nào liên kết với bước này. Liên kết được đặt khi soạn bộ bài tập (T09).',
  );
  await shot(g, 'TC064', 4);

  // 5. "Mở bộ bài tập" of Bộ 1.
  await lines.nth(0).getByRole('button', { name: 'Mở bộ bài tập' }).click();
  await expect(g.getByRole('tab', { name: /^Bài tập/ })).toHaveAttribute('aria-selected', 'true');
  await expect(set1).toBeInViewport();
  await shot(g, 'TC064', 5);

  // 6. HV S11 → Bộ 1 → S05 "Luyện tập cho: Chào hỏi" → S03.
  await hv.page.goto(S11(cls.id, les.id, 'bai-tap'));
  await hvRow(hv.page, 'Bộ 1 · Chào hỏi').click();
  const link = hv.page.getByRole('link', { name: 'Luyện tập cho: Chào hỏi' });
  await expect(link).toBeVisible();
  await shot(hv.page, 'TC064', 6);
  await link.click();
  await expect(hv.page).toHaveURL(new RegExp(`${S03(cls.id, st1)}$`));
  await see(hv.page, GREETING_TEXT);
});
