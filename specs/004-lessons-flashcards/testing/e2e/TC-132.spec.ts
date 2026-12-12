import { expect, test } from '@playwright/test';
import { T07, addSet, addStep, evidence, gvPage, newCurriculum, newLesson, publishStep, saveStep, text } from './helpers';

test('[004:AC-2.5] [004:AC-2.6] TC-132 unsaved edits shared by the dialog, the frame and tab "Nháp"', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const s1 = await addStep(page, les.id);
  await publishStep(page, les.id, s1, 'Chào hỏi', { goal: '', blocks: [text('<p>你好</p>')] });
  const s2 = await addStep(page, les.id);
  await saveStep(page, les.id, s2, 'Từ vựng', { goal: '', blocks: [text('<p>谢谢</p>')] });
  await addSet(page, les.id);
  const confirms: string[] = [];
  page.on('dialog', async (d) => {
    confirms.push(`${d.type()}: ${d.message()}`);
    await d.dismiss();
  });
  await page.goto(T07(cur.id, les.id));

  // 1. Tab "Nháp": "Sửa" on "Bước 2 · Từ vựng", rename, Esc
  await page.getByRole('tab', { name: /^Nháp/ }).click();
  await page.getByRole('listitem', { name: 'Bước 2 · Từ vựng' }).getByRole('button', { name: 'Sửa' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Sửa bước học · Bước 2' })).toBeVisible();
  await dialog.getByRole('textbox', { name: 'Tên bước học' }).fill('Từ vựng mới');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  const row = page.getByRole('listitem', { name: 'Bước 2 · Từ vựng mới' });
  await expect(row).toBeVisible();
  await expect(row.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await evidence(page, 'TC-132', 1);

  // 2. Tab "Bài tập": edit the set's title (not saved)
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await page.getByRole('textbox', { name: 'Tiêu đề' }).fill('Bộ chào hỏi');

  // 3. Tab "Bài học": step 2 has the new name and "Chưa lưu"; the bar shows "2 mục chưa lưu"
  await page.getByRole('tab', { name: /^Bài học/ }).click();
  const two = page.getByRole('region', { name: 'Bước học 2' });
  await expect(two.getByRole('textbox', { name: 'Tên bước học' })).toHaveValue('Từ vựng mới');
  await expect(two.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await expect(page.getByRole('toolbar', { name: 'Phần Bài học' })).toContainText('2 mục chưa lưu');
  await evidence(page, 'TC-132', 2);

  // 4. Tab "Nháp": "Sửa" step 2 again — the dialog shows the edited name and "Chưa lưu"
  await page.getByRole('tab', { name: /^Nháp/ }).click();
  await page.getByRole('listitem', { name: 'Bước 2 · Từ vựng mới' }).getByRole('button', { name: 'Sửa' }).click();
  await expect(dialog.getByRole('heading', { name: 'Sửa bước học · Bước 2' })).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Tên bước học' })).toHaveValue('Từ vựng mới');
  await expect(dialog.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(confirms, 'no confirmation box at any point').toEqual([]);
  await evidence(page, 'TC-132', 3);
});
