import { expect, test } from '@playwright/test';
import { T07, addStep, evidence, gvPage, newCurriculum, newLesson, publishStep, text } from './helpers';

test('[004:AC-1.2] [004:AC-1.3] TC-004 add after a step keeps unsaved edits elsewhere', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  for (const n of ['Một', 'Hai', 'Ba']) {
    const id = await addStep(page, les.id);
    await publishStep(page, les.id, id, n, { goal: '', blocks: [text('<p>文</p>')] });
  }
  await page.goto(T07(cur.id, les.id));
  // Precondition: step 3 has an unsaved name
  await page.getByRole('region', { name: 'Bước học 3' }).getByLabel('Tên bước học').fill('Ba (đang sửa)');

  // 1. "Thêm sau" on step 2
  await page.getByRole('region', { name: 'Bước học 2' }).getByRole('button', { name: 'Thêm sau' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Bước học mới · Bước 3' })).toBeVisible();
  await expect(page.getByText('Đã thêm bước học mới (Nháp) · Đã lưu')).toBeVisible();
  await evidence(page, 'TC-004', 1);

  // 2. "Đóng": the new step is Bước 3 in the frame, the old step 3 is Bước 4 and keeps its unsaved name
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const added = page.getByRole('region', { name: 'Bước học 3' });
  await expect(added.getByLabel('Tên bước học')).toHaveValue('');
  await expect(added.getByText('Nháp', { exact: true })).toBeVisible();
  const moved = page.getByRole('region', { name: 'Bước học 4' });
  await expect(moved.getByLabel('Tên bước học')).toHaveValue('Ba (đang sửa)');
  await expect(moved.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await evidence(page, 'TC-004', 2);
});
