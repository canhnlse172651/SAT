/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { T09, evidence, getLesson, gvPage, mcq, newCurriculum, newLesson, publishedSet, set, setBlock } from './helpers';

test('[005:AC-12.14] [005:AC-1.14] [005:AC-12.10] TC-155 dialog: invalid save, Esc keeps the unsaved set', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await publishedSet(page, les.id, 'Ôn chào hỏi', set([mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }])]));
  let confirmAsked = false;
  page.on('dialog', (d) => {
    confirmAsked = true;
    void d.dismiss();
  });
  await page.goto(T09(cur.id, les.id));

  // 1. "Thêm bộ bài tập"; empty Tiêu đề, "Lưu nháp".
  await page.getByRole('toolbar', { name: 'Phần Bài tập' }).getByRole('button', { name: 'Thêm bộ bài tập' }).click();
  const dialog = page.getByRole('dialog');
  const box = dialog.getByRole('region', { name: 'Bộ bài tập 2', exact: true });
  await expect(box).toBeVisible();
  await box.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(dialog.getByText('Chưa lưu được: Tiêu đề bắt buộc, tối đa 150 ký tự')).toBeVisible();
  await expect(box.getByLabel('Tiêu đề', { exact: true })).toBeFocused();
  await expect(dialog).toBeVisible();
  let l = await getLesson(page, les.id);
  const added = l.items.filter((i: any) => i.section === 'exercise')[1];
  expect(added.title).toBe('');
  expect(added.version).toBe(1);

  // 2. Title "Bộ thử", Esc → the dialog closes without asking.
  await box.getByLabel('Tiêu đề', { exact: true }).fill('Bộ thử');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);

  // 3. List and section bar.
  const check = async () => {
    await expect(setBlock(page, 2).getByLabel('Tiêu đề', { exact: true })).toHaveValue('Bộ thử');
    await expect(setBlock(page, 2).getByText('Chưa lưu', { exact: true })).toBeVisible();
    await expect(page.getByRole('tab', { name: /^Bài tập · 1 chưa lưu/ })).toBeVisible();
    await expect(page.getByRole('toolbar', { name: 'Phần Bài tập' })).toContainText('1 mục chưa lưu');
  };
  await check();

  // 4. Tab "Bài học" and back to "Bài tập": unchanged, no confirmation.
  await page.getByRole('tab', { name: /^Bài học/ }).click();
  await expect(page.getByRole('toolbar', { name: 'Phần Bài học' })).toBeVisible();
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await check();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(confirmAsked).toBe(false);
  l = await getLesson(page, les.id);
  expect(l.items.filter((i: any) => i.section === 'exercise')[1].title).toBe('');
  await evidence(page, 'TC-155');
});
