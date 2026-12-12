import { expect, test } from '@playwright/test';
import {
  S01,
  S02,
  T06,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  see,
  setRegion,
  shot,
  stepRegion,
  studentId,
} from './helpers';

test('TC028 [002:AC-9.3] [002:AC-9.4] [002:AC-10.1] [004:AC-1.6] [003:AC-13.5] [003:AC-13.7] [003:AC-19.9] [005:AC-12.8] [005:AC-23.7] Bước + bộ soạn trong Bài Nháp không hiện với HV; "Xuất bản bài" → HV thấy Bài, bước và bộ "Chưa mở"', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const cur = await newCurriculum(gv.page, 'HSK1 Giao tiếp IT-D01');
  const les = await newLesson(gv.page, cur.id);
  const hv1 = await studentId(gv.page, 'hv1@sat.dev');
  const cls = await newClass(gv.page, 'Lớp HSK1-D01 Sáng', cur.id, [hv1]);
  const hv = await hvByEmail(browser, gv.page, 'hv1@sat.dev');
  const g = gv.page;

  // 1. T06 → T18 → "Soạn thủ công" → T07 tab Bài học.
  await g.goto(T06(cur.id));
  await g.getByRole('link', { name: 'Bài 1 · 你好' }).first().click();
  await g.getByRole('button', { name: 'Soạn thủ công' }).click();
  await expect(g).toHaveURL(/\/bai-hoc$/);
  await see(
    g,
    'Bài chưa xuất bản — học viên chưa thấy bước học nào của Bài này, kể cả bước đã xuất bản.',
  );
  await shot(g, 'TC028', 1);

  // 2. "Thêm bước học", name, text block, "Lưu nháp".
  await g.getByRole('button', { name: 'Thêm bước học' }).click();
  const s1 = stepRegion(g, 1);
  await s1.getByLabel('Tên bước học', { exact: true }).fill('Chào hỏi');
  await s1.getByRole('textbox', { name: 'Nội dung khối 1' }).fill('你好 nǐ hǎo – xin chào');
  await s1.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(g.getByText(/^Đã lưu lúc \d\d:\d\d$/).first()).toBeVisible();
  await expect(s1.getByLabel('Tên bước học', { exact: true })).toHaveValue('Chào hỏi');
  await expect(s1.getByText('Nháp', { exact: true }).first()).toBeVisible();
  await shot(g, 'TC028', 2);

  // 3. Tab Bài tập, "Thêm bộ bài tập", 2 MCQ of 5 points, "Lưu nháp".
  await g.getByRole('tab', { name: /^Bài tập/ }).click();
  await g.getByRole('button', { name: 'Thêm bộ bài tập' }).click();
  const b1 = setRegion(g, 1);
  await b1.getByLabel('Tiêu đề', { exact: true }).fill('Bộ 1 · Chào hỏi');
  const q1 = b1.getByRole('region', { name: 'Câu 1', exact: true });
  await q1.getByRole('textbox', { name: 'Đề bài' }).fill('你好 nghĩa là gì?');
  await q1.getByRole('textbox', { name: 'Phương án A' }).fill('Xin chào');
  await q1.getByRole('textbox', { name: 'Phương án B' }).fill('Tạm biệt');
  await q1.getByLabel('Đáp án đúng A').check();
  await q1.getByLabel('Điểm', { exact: true }).fill('5');
  await b1.getByRole('button', { name: 'Thêm câu hỏi' }).click();
  await b1.getByRole('menuitem', { name: 'Trắc nghiệm', exact: true }).click();
  const q2 = b1.getByRole('region', { name: 'Câu 2', exact: true });
  await q2.getByRole('textbox', { name: 'Đề bài' }).fill('Chọn chữ Hán của “cảm ơn”');
  await q2.getByRole('textbox', { name: 'Phương án A' }).fill('谢谢');
  await q2.getByRole('textbox', { name: 'Phương án B' }).fill('再见');
  await q2.getByLabel('Đáp án đúng A').check();
  await q2.getByLabel('Điểm', { exact: true }).fill('5');
  await b1.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(b1.getByText(/^Đã lưu lúc \d\d:\d\d$/)).toBeVisible();
  await expect(b1.getByText('Nháp', { exact: true }).first()).toBeVisible();
  await shot(g, 'TC028', 3);

  // 4. HV S01 → S02: no lesson yet.
  await hv.page.goto(S01);
  await hv.page.getByRole('link', { name: /Lớp HSK1-D01 Sáng/ }).click();
  await expect(hv.page).toHaveURL(new RegExp(`${S02(cls.id)}$`));
  await see(hv.page, 'Lớp chưa có bài nào. Giáo viên sẽ cập nhật nội dung sau.');
  await expect(hv.page.getByText('Bài 1 · 你好')).toHaveCount(0);
  await shot(hv.page, 'TC028', 4);

  // 5. "Xuất bản bài…" with the pre-checked items.
  await g.getByRole('button', { name: 'Xuất bản bài…' }).first().click();
  const dlg = g.getByRole('dialog', { name: 'Xuất bản “Bài 1 · 你好”' });
  await expect(dlg.getByRole('group', { name: 'Bài học' }).getByRole('checkbox', { name: 'Chào hỏi', exact: true })).toBeChecked();
  await expect(dlg.getByRole('group', { name: 'Bài tập' }).getByRole('checkbox', { name: 'Bộ 1 · Chào hỏi', exact: true })).toBeChecked();
  await expect(
    dlg.getByText('Bài sẽ hiển thị với học viên của 1 lớp (trừ các phần đang ẩn ở từng lớp).'),
  ).toBeVisible();
  await shot(g, 'TC028', 5);
  await dlg.getByRole('button', { name: 'Xuất bản bài' }).click();
  await see(g, 'Đã xuất bản bài');

  // 6. HV reloads S02, opens S11.
  await hv.page.reload();
  const row = hvRow(hv.page, 'Bài 1 · 你好');
  await expect(row).toBeVisible();
  await expect(row.locator('.chip', { hasText: /^Bài học$/ })).toBeVisible();
  await expect(row.locator('.chip', { hasText: /^Bài tập$/ })).toBeVisible();
  await expect(row.getByText('Bài tập chưa mở', { exact: true })).toBeVisible();
  await row.click();
  await hv.page.getByRole('tab', { name: /^Bài học/ }).click();
  const stepRow = hvRow(hv.page, 'Chào hỏi');
  await expect(stepRow).toHaveText(/^1\s*Chào hỏi/);
  await hv.page.getByRole('tab', { name: /^Bài tập/ }).click();
  const setRow = hv.page.getByRole('group', { name: 'Bộ 1 · Chào hỏi — Chưa mở' });
  await expect(setRow).toHaveAttribute('aria-disabled', 'true');
  await expect(setRow).toContainText('2 câu');
  await expect(setRow).toContainText('Chưa mở');
  await expect(setRow).toContainText('Giáo viên chưa đặt hạn nộp');
  await expect(setRow).not.toContainText('Hạn nộp');
  await shot(hv.page, 'TC028', 6);

  // 7. Tapping the disabled row opens nothing.
  const url = hv.page.url();
  await setRow.click({ force: true }); // a tap on the disabled row
  await expect(hv.page).toHaveURL(url);
  await expect(hv.page.locator('[data-screen="S11"]')).toBeVisible();
  await shot(hv.page, 'TC028', 7);
});
