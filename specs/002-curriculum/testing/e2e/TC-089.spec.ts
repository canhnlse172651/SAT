import { test, expect, type Page } from '@playwright/test';
import { READY_SET, READY_STEP, addItem, addLesson, asGv, createCurriculum, publishLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

/** Precondition "Như TC-088". */
async function draftsLesson(page: Page, tc: string) {
  const c = await createCurriculum(page, `${tc} ${uid()}`, 1);
  const l = await addLesson(page, c.id, `Bài ${tc} ${uid()}`);
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP, publish: true });
  await addItem(page, l.id, 'exercise', { title: 'Bộ 1', content: READY_SET, publish: true });
  await publishLesson(page, l.id, []);
  await addItem(page, l.id, 'lesson', { title: 'Từ vựng', content: READY_STEP });
  await addItem(page, l.id, 'lesson');
  await addItem(page, l.id, 'exercise', { title: 'Luyện nghe', content: { questions: [] } });
  return { c, l };
}

test('[002:AC-20.2] [002:AC-21.7] [002:AC-7.12] TC-089 Sửa trên tab Nháp dùng chung thay đổi chưa lưu với tab Bài học', async ({
  page,
}) => {
  await asGv(page);
  const { c, l } = await draftsLesson(page, 'TC-089');
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  const step2 = page.getByRole('region', { name: 'Bước học 2' });
  await expect(step2).toBeVisible();

  // B1: edit step 2's name in "Bài học" without saving.
  await step2.getByRole('textbox', { name: 'Tên bước học' }).fill('Từ vựng mới');

  // B2: the "Nháp" row shows the unsaved name + "Chưa lưu"; "Sửa" opens "Sửa bước học · Bước 2" with it.
  await page.getByRole('tab', { name: /^Nháp/ }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  const panel = page.getByRole('tabpanel');
  const row = panel.getByRole('listitem', { name: 'Bước 2 · Từ vựng mới' });
  await expect(row).toBeVisible();
  await expect(row.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await row.getByRole('button', { name: 'Sửa' }).click();
  const dialog = page.getByRole('dialog', { name: 'Sửa bước học · Bước 2' });
  await expect(dialog).toBeVisible();
  const name = dialog.getByRole('textbox', { name: 'Tên bước học' });
  await expect(name).toHaveValue('Từ vựng mới');
  await expect(name).toBeFocused();

  // B3: change to "Từ vựng 2", "Đóng" → closes without asking, focus on the row's "Sửa".
  await name.fill('Từ vựng 2');
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  const row2 = panel.getByRole('listitem', { name: 'Bước 2 · Từ vựng 2' });
  await expect(row2.getByRole('button', { name: 'Sửa' })).toBeFocused();

  // B4: row and "Bài học" both show "Từ vựng 2" + "Chưa lưu"; no confirmation when switching tabs.
  await expect(row2.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await shot(page, 'TC-089', 1);
  await page.getByRole('tab', { name: /^Bài học/ }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(step2.getByRole('textbox', { name: 'Tên bước học' })).toHaveValue('Từ vựng 2');
  await expect(step2.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await shot(page, 'TC-089', 2);
});
