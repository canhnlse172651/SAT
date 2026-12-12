/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { T07, evidence, getLesson, gvPage, mcq, newCurriculum, newLesson, publishedSet, set, setBlock } from './helpers';

test('[005:AC-1.1] [005:AC-1.8] TC-001 add a set on the Bài tập tab (item dialog, V25)', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await publishedSet(page, les.id, 'Ôn chào hỏi', set([mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }])]));

  // 1. Open T07, choose the "Bài tập" tab.
  await page.goto(T07(cur.id, les.id));
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  const bar = page.getByRole('toolbar', { name: 'Phần Bài tập' });
  await expect(bar).toContainText('1 bộ bài tập');
  await expect(bar).toContainText('1 Đã xuất bản');
  await expect(bar).toContainText('0 Nháp');
  await expect(bar.getByRole('button', { name: 'Thêm bộ bài tập' })).toBeVisible();
  // The set is editable in place.
  const first = setBlock(page, 1);
  await expect(first.getByLabel('Tiêu đề', { exact: true })).toHaveValue('Ôn chào hỏi');
  await expect(first.getByLabel('Tiêu đề', { exact: true })).toBeEditable();

  // 2. "Thêm bộ bài tập" → saved Nháp set, opened in the item dialog.
  await bar.getByRole('button', { name: 'Thêm bộ bài tập' }).click();
  await expect(page.getByText('Đã thêm bộ bài tập mới (Nháp) · Đã lưu')).toBeVisible();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Bộ bài tập mới · Bộ 2' })).toBeVisible();
  const inDialog = dialog.getByRole('region', { name: 'Bộ bài tập 2', exact: true });
  await expect(inDialog.getByText('Nháp', { exact: true })).toBeVisible();
  const title = inDialog.getByLabel('Tiêu đề', { exact: true });
  await expect(title).toHaveValue('');
  await expect(title).toBeFocused();
  // Exactly one Trắc nghiệm question with 2 empty options.
  await expect(inDialog.getByRole('region', { name: /^Câu \d+$/ })).toHaveCount(1);
  await expect(inDialog.getByText('Câu 1 · Trắc nghiệm')).toBeVisible();
  await expect(inDialog.getByRole('textbox', { name: /^Phương án [A-F]$/ })).toHaveCount(2);
  await expect(inDialog.getByRole('textbox', { name: 'Phương án A' })).toHaveValue('');
  await expect(inDialog.getByRole('textbox', { name: 'Phương án B' })).toHaveValue('');
  await expect(bar).toContainText('2 bộ bài tập');
  await expect(bar).toContainText('1 Nháp');

  // 3. "Đóng" → the new set is at the end of the list.
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(dialog).toHaveCount(0);
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByRole('region', { name: /^Bộ bài tập \d+$/ })).toHaveCount(2);
  await expect(panel.getByRole('region', { name: /^Bộ bài tập \d+$/ }).last()).toHaveAccessibleName('Bộ bài tập 2');
  await expect(setBlock(page, 2).getByText('Nháp', { exact: true })).toBeVisible();
  const l = await getLesson(page, les.id);
  const sets = l.items.filter((i: any) => i.section === 'exercise');
  expect(sets.map((i: any) => i.status)).toEqual(['published', 'draft']);
  await evidence(page, 'TC-001');
});
