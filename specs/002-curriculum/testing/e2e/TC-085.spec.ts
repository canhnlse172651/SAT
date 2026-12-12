import { test, expect } from '@playwright/test';
import { READY_STEP, addItem, addLesson, asGv, createCurriculum, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-20.1] [002:AC-20.5] TC-085 Thêm sau mở hộp thoại, Đóng trả tiêu điểm về Thêm sau của bước trước', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-085 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP });
  await addItem(page, l.id, 'lesson', { title: 'Gia đình', content: READY_STEP });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  const step = (k: number) => page.getByRole('region', { name: `Bước học ${k}` });
  await expect(step(2)).toBeVisible();

  // B1
  await step(1).getByRole('button', { name: 'Thêm sau' }).click();
  const dialog = page.getByRole('dialog', { name: 'Bước học mới · Bước 2' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Tên bước học' })).toBeFocused();

  // B2: "Đóng" (X) → new step at position 2, "Gia đình" is step 3, focus on "Thêm sau" of step 1 "Chào hỏi".
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(step(1).getByRole('textbox', { name: 'Tên bước học' })).toHaveValue('Chào hỏi');
  await expect(step(2).getByRole('textbox', { name: 'Tên bước học' })).toHaveValue('');
  await expect(step(3).getByRole('textbox', { name: 'Tên bước học' })).toHaveValue('Gia đình');
  await expect(step(1).getByRole('button', { name: 'Thêm sau' })).toBeFocused();
  await shot(page, 'TC-085', 1);
});
