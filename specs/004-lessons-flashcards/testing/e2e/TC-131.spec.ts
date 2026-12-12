import { expect, test } from '@playwright/test';
import { T07, addStep, deck, evidence, gvPage, newCurriculum, newLesson, publishStep } from './helpers';

test('[004:AC-1.10] [004:AC-1.7] TC-131 a new step is edited in the item dialog, it keeps its place in the frame', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const first = await addStep(page, les.id);
  await publishStep(page, les.id, first, 'Chào hỏi', {
    goal: '',
    blocks: [deck([{ id: 'c1', front: '你好', pinyin: 'nǐ hǎo', meaning: 'xin chào', example: '', image: null, audio: null }])],
  });
  await page.goto(T07(cur.id, les.id));

  // 1. "Thêm bước học"
  await page.getByRole('button', { name: 'Thêm bước học' }).click();

  // 2. The dialog: the whole step editor, only save / "Xuất bản" / "Xóa"
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Bước học mới · Bước 2' })).toBeVisible();
  const step = dialog.getByRole('region', { name: 'Bước học 2' });
  await expect(step.getByRole('textbox', { name: 'Tên bước học' })).toBeVisible();
  await expect(step.getByRole('textbox', { name: 'Mục tiêu bước học' })).toBeVisible();
  await expect(step.getByText('Khối 1 · Văn bản')).toBeVisible();
  await expect(step.getByRole('button', { name: 'Lên (khối 1)' })).toBeVisible();
  await expect(step.getByRole('button', { name: 'Xuống (khối 1)' })).toBeVisible();
  await expect(step.getByRole('button', { name: 'Xóa khối 1' })).toBeVisible();
  await expect(step.getByRole('button', { name: 'Thêm khối' })).toBeVisible();
  await expect(step.getByText('Nháp', { exact: true })).toBeVisible();
  await expect(step.getByText('Chưa hoàn chỉnh', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Lưu nháp' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Xuất bản', exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Xóa', exact: true })).toBeVisible();
  for (const absent of ['Lên trên', 'Xuống dưới', 'Thêm sau', 'Lưu trữ', 'Khôi phục']) {
    await expect(dialog.getByRole('button', { name: absent, exact: true }), absent).toHaveCount(0);
  }
  await evidence(page, 'TC-131', 1);

  // 3. Add a text block, type 你好 in block 2, move block 2 up, delete block 2
  await step.getByRole('button', { name: 'Thêm khối' }).click();
  await step.getByRole('button', { name: 'Văn bản', exact: true }).click();
  await expect(step.getByText('Khối 2 · Văn bản')).toBeVisible();
  await step.getByRole('textbox', { name: 'Nội dung khối 2' }).fill('你好');
  await step.getByRole('button', { name: 'Lên (khối 2)' }).click();
  await expect(step.getByRole('textbox', { name: 'Nội dung khối 1' })).toHaveText('你好');
  await expect(step.getByRole('textbox', { name: 'Nội dung khối 2' })).toHaveText('');
  await step.getByRole('button', { name: 'Xóa khối 2' }).click();
  await expect(step.getByText(/^Khối \d+ · /)).toHaveCount(1);
  await expect(step.getByRole('textbox', { name: 'Nội dung khối 1' })).toHaveText('你好');
  await expect(step.getByText('Chưa lưu', { exact: true })).toBeVisible();

  // 4. Behind the dialog: step 2 keeps its place as a collapsed row; step 1 keeps its in-place editor
  const frame = page.getByRole('tabpanel', { name: /^Bài học/ });
  const collapsed = frame.getByRole('group', { name: 'Bước học 2 (đang soạn trong hộp thoại)' });
  await expect(collapsed).toBeAttached();
  await expect(collapsed).toContainText('Đang soạn trong hộp thoại');
  await expect(frame.getByRole('region', { name: 'Bước học 1' })).toBeAttached();
  const order = await frame.evaluate((el) =>
    Array.from(el.querySelectorAll('[aria-label^="Bước học "]'))
      .map((n) => n.getAttribute('aria-label') ?? '')
      .filter((l) => /^Bước học \d/.test(l)),
  );
  expect(order).toEqual(['Bước học 1', 'Bước học 2 (đang soạn trong hộp thoại)']);
  await evidence(page, 'TC-131', 2);
  // The dialog is modal: step 1 is edited in place once it is closed
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  const one = page.getByRole('region', { name: 'Bước học 1' });
  await one.getByRole('textbox', { name: 'Tên bước học' }).fill('Chào hỏi (sửa)');
  await expect(one.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: /^Bước học \d+$/ }).nth(1)).toHaveAccessibleName('Bước học 2');
  await evidence(page, 'TC-131', 3);
});
