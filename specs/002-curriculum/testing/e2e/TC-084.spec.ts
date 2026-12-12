import { test, expect } from '@playwright/test';
import { READY_STEP, addItem, addLesson, asGv, createCurriculum, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-20.4] [002:AC-20.5] [002:AC-7.13] TC-084 lưu trong hộp thoại, Esc giữ thay đổi chưa lưu, cảnh báo rời trang', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-084 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP, publish: true });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 1' })).toBeVisible();

  // B1: "Lưu nháp" in the dialog → "Đã lưu lúc HH:mm", the dialog stays open.
  await page.getByRole('button', { name: 'Thêm bước học' }).click();
  const dialog = page.getByRole('dialog', { name: 'Bước học mới · Bước 2' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox', { name: 'Tên bước học' }).fill('Ôn tập');
  await dialog.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(page.getByText(/^Đã lưu lúc \d{2}:\d{2}$/).first()).toBeVisible();
  await expect(dialog).toBeVisible();

  // B2: edit without saving, Esc → closes at once, no confirmation.
  await dialog.getByRole('textbox', { name: 'Tên bước học' }).fill('Ôn tập 2');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);

  // B3: the list item keeps the change with "Chưa lưu"; focus back on "Thêm bước học".
  const step2 = page.getByRole('region', { name: 'Bước học 2' });
  await expect(step2.getByRole('textbox', { name: 'Tên bước học' })).toHaveValue('Ôn tập 2');
  await expect(step2.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thêm bước học' })).toBeFocused();

  // B4: "Về Soạn bài" → leave confirmation for 1 unsaved item.
  await page.getByRole('button', { name: 'Về Soạn bài' }).click();
  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible();
  await expect(confirm.getByText('Có 1 mục chưa lưu. Rời trang và bỏ các thay đổi này?', { exact: true })).toBeVisible();
  await shot(page, 'TC-084', 1);
});
