import { expect, test } from '@playwright/test';
import {
  T07,
  addStep,
  chooseFiles,
  evidence,
  gallery,
  getLesson,
  gvPage,
  newCurriculum,
  newLesson,
  pngFiles,
  saveStep,
  text,
} from './helpers';

test('[004:AC-3.8] [004:AC-7.1] [004:AC-7.2] TC-109 a "Bộ ảnh" without images: draft save yes, publish no', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  await saveStep(page, les.id, id, 'Phim', { goal: '', blocks: [text('<p>Xem phim</p>', 't1'), gallery([])] });
  await page.goto(T07(cur.id, les.id));
  const step = page.getByRole('region', { name: 'Bước học 1' });
  await expect(step.getByText('Chưa hoàn chỉnh: Bộ ảnh chưa có ảnh')).toBeVisible();

  await step.getByRole('textbox', { name: 'Mục tiêu bước học' }).fill('Xem áp phích');
  await step.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(step.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  const saved = (await getLesson(page, les.id)).items[0];
  expect(saved.status).toBe('draft');
  expect(saved.content.goal).toBe('Xem áp phích');

  await step.getByRole('button', { name: 'Xuất bản' }).click();
  await expect(step.getByText(/^Không thể xuất bản — Chưa hoàn chỉnh: /)).toBeVisible();
  await expect(step.getByRole('button', { name: 'Bước 1 · Khối 2 · Bộ ảnh: chưa có ảnh' })).toBeVisible();
  expect((await getLesson(page, les.id)).items[0].status).toBe('draft');
  await evidence(page, 'TC-109', 1);

  await chooseFiles(page, step.getByRole('button', { name: 'Thêm ảnh' }), pngFiles('poster'));
  await expect(step.getByRole('button', { name: 'Thay ảnh' })).toBeVisible();
  await step.getByRole('button', { name: 'Xuất bản' }).click();
  await expect(step.getByText('Đã xuất bản', { exact: true })).toBeVisible();
  await expect(step.getByRole('button', { name: 'Lưu thay đổi' })).toBeVisible();
  expect((await getLesson(page, les.id)).items[0].status).toBe('published');
  await evidence(page, 'TC-109', 2);
});
