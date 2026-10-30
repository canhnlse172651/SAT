import { expect, test } from '@playwright/test';
import { T09, chooseFile, draftSet, evidence, gvPage, match, newCurriculum, newLesson, png, set, setBlock } from './helpers';

test('[005:AC-8.8] [005:AC-8.2] TC-137 empty and duplicate Cột B items with and without images', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await draftSet(page, les.id, 'Bộ nối', set([match('Nối', [['电视剧', 'phim bộ'], ['电影', 'phim lẻ'], ['音乐', 'âm nhạc']], ['sách'])]));
  await page.goto(T09(cur.id, les.id));
  const q = setBlock(page, 1).getByRole('region', { name: 'Câu 1', exact: true });
  const b = (k: number) => q.getByRole('textbox', { name: `Cặp ${k} · Cột B` });
  const distractor = q.getByRole('textbox', { name: 'Mục nhiễu 1' });

  // 1. Clear Cột B of pair 2 and distractor 1 (no images): incomplete, both reported empty.
  await b(2).fill('');
  await b(2).blur();
  await distractor.fill('');
  await distractor.blur();
  await expect(q.getByText('Chưa hoàn chỉnh')).toBeVisible();
  await expect(q.getByText('Cặp 2: mục Cột B đang trống')).toBeVisible();
  await expect(q.getByText('Mục nhiễu 1 đang trống')).toBeVisible();
  await evidence(page, 'TC-137', 1);
  // 2. Type them again; pair 1 and pair 3 both "Phim", pair 3 gets an image: no duplicate error.
  await b(2).fill('phim lẻ');
  await distractor.fill('sách');
  await b(1).fill('Phim');
  await b(3).fill('Phim');
  await b(3).blur();
  await chooseFile(page, q.getByRole('button', { name: 'Thêm ảnh Cột B cặp 3 của câu 1' }), { name: 'phim.png', mimeType: 'image/png', buffer: png() });
  await expect(q.getByRole('img', { name: 'Hình Cột B cặp 3 của câu 1' })).toBeVisible();
  await expect(q.getByText(/Cột B có mục trùng nhau/)).toHaveCount(0);
  await expect(q.getByText(/đang trống/)).toHaveCount(0);
  await evidence(page, 'TC-137', 2);
  // 3. Remove the image of pair 3: "Cột B có mục trùng nhau: Phim".
  await q.getByRole('button', { name: 'Gỡ ảnh Cột B cặp 3 của câu 1' }).click();
  await expect(q.getByText('Cột B có mục trùng nhau: Phim')).toBeVisible();
  await evidence(page, 'TC-137', 3);
});
