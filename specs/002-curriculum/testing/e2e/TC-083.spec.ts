import { test, expect } from '@playwright/test';
import { READY_SET, READY_STEP, addItem, addLesson, asGv, createCurriculum, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-20.3] [002:AC-7.14] TC-083 hộp thoại soạn mục chỉ có trình soạn và lưu / xuất bản / xóa', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-083 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP, publish: true });
  await addItem(page, l.id, 'exercise', { title: 'Bộ 1', content: READY_SET, publish: true });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 1' })).toBeVisible();

  const absent = async (d: ReturnType<typeof page.getByRole>, names: string[]) => {
    for (const name of names) {
      await expect(d.getByRole('button', { name, exact: true }), name).toHaveCount(0);
      await expect(d.getByRole('switch', { name, exact: true }), name).toHaveCount(0);
      await expect(d.getByRole('radio', { name, exact: true }), name).toHaveCount(0);
      await expect(d.getByRole('tab', { name, exact: true }), name).toHaveCount(0);
    }
  };

  // B1–B2: step dialog = the full step editor + "Lưu nháp", "Xuất bản", "Xóa"; no list-only actions or preview controls.
  await page.getByRole('button', { name: 'Thêm bước học' }).click();
  const d1 = page.getByRole('dialog', { name: 'Bước học mới · Bước 2' });
  await expect(d1).toBeVisible();
  await expect(d1.getByRole('textbox', { name: 'Tên bước học' })).toBeVisible();
  await expect(d1.getByRole('textbox', { name: 'Mục tiêu bước học' })).toBeVisible();
  await expect(d1.getByText('Khối 1 · Văn bản', { exact: true })).toBeVisible();
  await expect(d1.getByRole('textbox', { name: 'Nội dung khối 1' })).toBeVisible();
  await expect(d1.getByRole('button', { name: 'Thêm khối' })).toBeVisible();
  await expect(d1.getByText('Nháp', { exact: true })).toBeVisible();
  await expect(d1.getByText('Chưa hoàn chỉnh', { exact: true })).toBeVisible();
  for (const name of ['Lưu nháp', 'Xuất bản', 'Xóa']) {
    await expect(d1.getByRole('button', { name, exact: true })).toBeVisible();
  }
  await absent(d1, [
    'Lên trên',
    'Xuống dưới',
    'Thêm sau',
    'Lưu trữ',
    'Khôi phục',
    'Nhân bản',
    'Xem trước',
    'Web',
    'Mobile',
    'Xem như học viên',
  ]);
  await expect(d1.getByText(/Xem như học viên|Xem trước/)).toHaveCount(0);
  await shot(page, 'TC-083', 1);

  // B3–B4: set dialog = 005 editor (title, instructions, linked step, sample MCQ) + "Lưu nháp", "Xuất bản", "Xóa".
  await d1.getByRole('button', { name: 'Đóng' }).click();
  await expect(d1).toHaveCount(0);
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await page.getByRole('button', { name: 'Thêm bộ bài tập' }).click();
  const d2 = page.getByRole('dialog', { name: 'Bộ bài tập mới · Bộ 2' });
  await expect(d2).toBeVisible();
  await expect(d2.getByRole('textbox', { name: 'Tiêu đề' })).toBeVisible();
  await expect(d2.getByRole('textbox', { name: 'Hướng dẫn (tùy chọn)' })).toBeVisible();
  await expect(d2.getByRole('combobox', { name: 'Bước học liên kết' })).toBeVisible();
  await expect(d2.getByText('Câu 1 · Trắc nghiệm', { exact: true })).toBeVisible();
  for (const name of ['Lưu nháp', 'Xuất bản', 'Xóa']) {
    await expect(d2.getByRole('button', { name, exact: true })).toBeVisible();
  }
  await absent(d2, ['Lên', 'Xuống', 'Thêm sau', 'Nhân bản', 'Lưu trữ', 'Khôi phục']);
  // "Lên trên" / "Xuống dưới" inside the dialog only belong to a question of the 005 editor, never to the set itself.
  const moves = await d2
    .getByRole('button', { name: /^(Lên trên|Xuống dưới)$/ })
    .evaluateAll((els) => els.map((e) => e.closest('section[aria-label]')?.getAttribute('aria-label') ?? ''));
  for (const owner of moves) expect(owner).toMatch(/^Câu \d+$/);
  await shot(page, 'TC-083', 2);
});
