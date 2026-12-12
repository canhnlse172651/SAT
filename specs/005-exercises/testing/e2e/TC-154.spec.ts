import { expect, test } from '@playwright/test';
import { T07, evidence, gvPage, mcq, newCurriculum, newLesson, publishedSet, set, setBlock } from './helpers';

test('[005:AC-1.16] [005:AC-1.8] [005:AC-18.7] TC-154 a new set is edited in the item dialog', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await publishedSet(
    page,
    les.id,
    'Ôn chào hỏi',
    set([
      mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]),
      mcq('再见?', [{ text: 'Tạm biệt', correct: true }, { text: 'Xin chào' }]),
    ]),
  );

  // 1. Tab "Bài tập", "Thêm bộ bài tập".
  await page.goto(T07(cur.id, les.id));
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await page.getByRole('toolbar', { name: 'Phần Bài tập' }).getByRole('button', { name: 'Thêm bộ bài tập' }).click();

  // 2. The dialog.
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Bộ bài tập mới · Bộ 2' })).toBeVisible();
  const box = dialog.getByRole('region', { name: 'Bộ bài tập 2', exact: true });
  await expect(box.getByLabel('Tiêu đề', { exact: true })).toBeVisible();
  await expect(box.getByLabel('Hướng dẫn (tùy chọn)')).toBeVisible();
  await expect(box.getByRole('combobox', { name: 'Bước học liên kết' })).toBeVisible();
  const q1 = box.getByRole('region', { name: 'Câu 1', exact: true });
  await expect(q1.getByText('Câu 1 · Trắc nghiệm')).toBeVisible();
  await expect(q1.getByRole('button', { name: 'Lên trên' })).toBeVisible();
  await expect(q1.getByRole('button', { name: 'Xuống dưới' })).toBeVisible();
  await expect(q1.getByRole('button', { name: 'Xóa câu' })).toBeVisible();
  await expect(box.getByRole('button', { name: 'Thêm câu hỏi' })).toBeVisible();
  await expect(box.getByText('Nháp', { exact: true })).toBeVisible();
  for (const name of ['Lưu nháp', 'Xuất bản', 'Xóa']) await expect(dialog.getByRole('button', { name, exact: true })).toBeVisible();
  for (const name of ['Lên', 'Xuống', 'Thêm sau', 'Nhân bản', 'Lưu trữ'])
    await expect(dialog.getByRole('button', { name, exact: true })).toHaveCount(0);

  // 3. Title "Luyện 1", "Thêm câu hỏi" → "Điền chỗ trống", remove question 1.
  await box.getByLabel('Tiêu đề', { exact: true }).fill('Luyện 1');
  await box.getByRole('button', { name: 'Thêm câu hỏi' }).click();
  await page.getByRole('menuitem', { name: 'Điền chỗ trống' }).click();
  await expect(box.getByRole('region', { name: /^Câu \d+$/ })).toHaveCount(2);
  await expect(box.getByText('Câu 2 · Điền chỗ trống')).toBeVisible();
  await q1.getByRole('button', { name: 'Xóa câu' }).click();
  await expect(box.getByRole('region', { name: /^Câu \d+$/ })).toHaveCount(1);
  await expect(box.getByText('Câu 1 · Điền chỗ trống')).toBeVisible();
  await expect(box.getByText('Chưa lưu', { exact: true })).toBeVisible();

  // 4. Behind the dialog: set 2 in position 2 as a collapsed row; "Ôn chào hỏi" still editable in place.
  const panel = page.getByRole('tabpanel');
  const row = panel.getByRole('group', { name: 'Bộ bài tập 2 (đang soạn trong hộp thoại)' });
  await expect(row).toBeVisible();
  await expect(row).toContainText('Đang soạn trong hộp thoại');
  const order = await panel.locator('[aria-label^="Bộ bài tập"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(order).toEqual(['Bộ bài tập 1', 'Bộ bài tập 2 (đang soạn trong hộp thoại)']);
  const firstTitle = setBlock(page, 1).getByLabel('Tiêu đề', { exact: true });
  await expect(firstTitle).toHaveValue('Ôn chào hỏi');
  await expect(firstTitle).toBeEditable();
  await evidence(page, 'TC-154');
});
