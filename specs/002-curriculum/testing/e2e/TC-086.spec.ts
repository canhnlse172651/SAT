import { test, expect } from '@playwright/test';
import { READY_STEP, addItem, addLesson, asGv, createCurriculum, getLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-20.6] [002:AC-12.1] TC-086 xóa mục trong hộp thoại soạn mục: hủy giữ hộp thoại, xóa thì đóng', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-086 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP, publish: true });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 1' })).toBeVisible();

  await page.getByRole('button', { name: 'Thêm bước học' }).click();
  const dialog = page.getByRole('dialog', { name: 'Bước học mới · Bước 2' });
  await expect(dialog).toBeVisible();

  // B1
  await dialog.getByRole('button', { name: 'Xóa', exact: true }).click();
  const confirm = page.getByRole('alertdialog', { name: 'Xóa “mục chưa có tên”?' });
  await expect(confirm).toBeVisible();
  await expect(confirm.getByText('Thao tác có hiệu lực ngay và không hoàn tác được.', { exact: true })).toBeVisible();

  // B2: "Hủy" → the editing dialog stays open with its content.
  await confirm.getByRole('button', { name: 'Hủy' }).click();
  await expect(confirm).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Tên bước học' })).toBeVisible();

  // B3: delete for real → dialog closes, 1 step left, focus on "Thêm bước học".
  await dialog.getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('region', { name: /^Bước học \d+$/ })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Thêm bước học' })).toBeFocused();
  const saved = await getLesson(page, l.id);
  expect(saved.items.filter((i: { section: string }) => i.section === 'lesson')).toHaveLength(1);
  await shot(page, 'TC-086', 1);
});
