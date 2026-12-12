import { test, expect } from '@playwright/test';
import { READY_STEP, addItem, addLesson, asGv, createCurriculum, getLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-7.6] [002:AC-7.10] TC-027 thêm mục lưu ngay ở Nháp (hộp thoại soạn mục), Thêm sau, rời T07', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-027 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'B1', content: READY_STEP });
  await addItem(page, l.id, 'lesson', { title: 'B2', content: READY_STEP });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  const step = (k: number) => page.getByRole('region', { name: `Bước học ${k}` });
  const stepName = (k: number) => step(k).getByRole('textbox', { name: 'Tên bước học' });
  await expect(step(2)).toBeVisible();

  // B1: "Thêm bước học" → saved at once, dialog "Bước học mới · Bước 3"; close → new Nháp step at position 3.
  await page.getByRole('button', { name: 'Thêm bước học' }).click();
  await expect(page.getByText('Đã thêm bước học mới (Nháp) · Đã lưu', { exact: true })).toBeVisible();
  const d1 = page.getByRole('dialog', { name: 'Bước học mới · Bước 3' });
  await expect(d1).toBeVisible();
  await expect(d1.getByRole('textbox', { name: 'Nội dung khối 1' })).toHaveText('');
  await expect(d1.getByRole('textbox', { name: 'Nội dung khối 2' })).toHaveCount(0);
  await d1.getByRole('button', { name: 'Đóng' }).click();
  await expect(d1).toHaveCount(0);
  await expect(stepName(3)).toHaveValue('');
  await expect(step(3).getByText('Nháp', { exact: true })).toBeVisible();
  await expect(page.getByText('Chưa lưu', { exact: true })).toHaveCount(0);

  // B2: "Thêm sau" on B1 → dialog "Bước học mới · Bước 2"; the new step sits at position 2, numbering shifts.
  await step(1).getByRole('button', { name: 'Thêm sau' }).click();
  const d2 = page.getByRole('dialog', { name: 'Bước học mới · Bước 2' });
  await expect(d2).toBeVisible();
  await d2.getByRole('button', { name: 'Đóng' }).click();
  await expect(d2).toHaveCount(0);
  await expect(stepName(1)).toHaveValue('B1');
  await expect(stepName(2)).toHaveValue('');
  await expect(stepName(3)).toHaveValue('B2');
  await expect(stepName(4)).toHaveValue('');

  // B3: tab "Bài tập", "Thêm bộ bài tập" → dialog "Bộ bài tập mới · Bộ 1" with one sample multiple-choice question.
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await page.getByRole('button', { name: 'Thêm bộ bài tập' }).click();
  await expect(page.getByText('Đã thêm bộ bài tập mới (Nháp) · Đã lưu', { exact: true })).toBeVisible();
  const d3 = page.getByRole('dialog', { name: 'Bộ bài tập mới · Bộ 1' });
  await expect(d3).toBeVisible();
  await expect(d3.getByRole('region', { name: /^Câu \d+$/ })).toHaveCount(1);
  await expect(d3.getByText('Câu 1 · Trắc nghiệm', { exact: true })).toBeVisible();
  await expect(d3.getByText('Nháp', { exact: true }).first()).toBeVisible();
  await shot(page, 'TC-027', 1);
  await d3.getByRole('button', { name: 'Đóng' }).click();
  await expect(d3).toHaveCount(0);

  // B4: leave T07 ("Về Soạn bài") → no leave warning; reopen → every new item is still there.
  await page.getByRole('button', { name: 'Về Soạn bài' }).click();
  await expect(page).toHaveURL(new RegExp(`/bai/${l.id}$`));
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Soạn thủ công' }).click();
  await page.getByRole('tab', { name: /^Bài học/ }).click();
  await expect(stepName(4)).toBeVisible();
  await expect(stepName(1)).toHaveValue('B1');
  await expect(stepName(2)).toHaveValue('');
  await expect(stepName(3)).toHaveValue('B2');
  await expect(stepName(4)).toHaveValue('');
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await expect(page.getByRole('region', { name: /^Bộ bài tập \d+$/ })).toHaveCount(1);
  const saved = await getLesson(page, l.id);
  const steps = saved.items.filter((i: { section: string }) => i.section === 'lesson');
  expect(steps.map((i: { title: string }) => i.title)).toEqual(['B1', '', 'B2', '']);
  expect(steps.every((i: { status: string }) => i.status === 'draft')).toBe(true);
  expect(saved.items.filter((i: { section: string }) => i.section === 'exercise')).toHaveLength(1);
});
