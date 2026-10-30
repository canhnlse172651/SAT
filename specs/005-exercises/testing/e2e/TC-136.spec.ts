/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { MB, T09, bigPng, chooseFile, draftSet, evidence, gvPage, match, newCurriculum, newLesson, png, set, setBlock, setContent } from './helpers';

test('[005:AC-8.8] [005:AC-8.3] TC-136 images in Cột B items and distractors; "Hoán đổi" moves the image', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const setId = await draftSet(page, les.id, 'Bộ nối hình', set([match('Nối tên với hình', [['电视剧', 'phim bộ'], ['电影', 'phim lẻ'], ['音乐', 'âm nhạc']])]));
  await page.goto(T09(cur.id, les.id));
  const q = setBlock(page, 1).getByRole('region', { name: 'Câu 1', exact: true });
  const b = (k: number) => q.getByRole('textbox', { name: `Cặp ${k} · Cột B` });
  const img = (label: string) => q.getByRole('img', { name: `Hình ${label} của câu 1` });
  const pts = async () => Promise.all([1, 2, 3].map((k) => q.getByRole('textbox', { name: `Điểm cặp ${k}` }).inputValue()));
  const empty = (s: string) => q.getByText(s);

  // 1. Cột B of pair 1: "Thêm ảnh" (one PNG), then clear its text — not reported empty.
  await expect(q.getByRole('button', { name: 'Thêm ảnh Cột B cặp 1 của câu 1' })).toBeVisible();
  await expect(q.getByRole('button', { name: 'Thêm ảnh Cột B cặp 3 của câu 1' })).toBeVisible();
  await chooseFile(page, q.getByRole('button', { name: 'Thêm ảnh Cột B cặp 1 của câu 1' }), { name: 'phim-bo.png', mimeType: 'image/png', buffer: png() });
  await expect(img('Cột B cặp 1')).toBeVisible();
  await expect(q.getByRole('button', { name: /^Thêm ảnh Cột B cặp 1/ })).toHaveCount(0); // at most one image: now "Thay ảnh"
  await expect(q.getByRole('button', { name: 'Thay ảnh Cột B cặp 1 của câu 1' })).toBeVisible();
  await b(1).fill('');
  await b(1).blur();
  await expect(empty('Cặp 1: mục Cột B đang trống')).toHaveCount(0);
  // 2. "Thêm mục nhiễu" with an image, text left empty.
  await q.getByRole('button', { name: 'Thêm mục nhiễu' }).click();
  await chooseFile(page, q.getByRole('button', { name: 'Thêm ảnh mục nhiễu 1 của câu 1' }), { name: 'nhieu.png', mimeType: 'image/png', buffer: png() });
  await expect(img('mục nhiễu 1')).toBeVisible();
  await q.getByRole('textbox', { name: 'Mục nhiễu 1' }).blur();
  await expect(empty('Mục nhiễu 1 đang trống')).toHaveCount(0);
  await evidence(page, 'TC-136', 1);
  // 3. "Hoán đổi" on pair 1: the image travels with its item to pair 2; pair 1 gets the old Cột B item of pair 2.
  await q.getByRole('button', { name: 'Hoán đổi mục Cột B của cặp 1' }).click();
  await expect(b(1)).toHaveValue('phim lẻ');
  await expect(img('Cột B cặp 1')).toHaveCount(0);
  await expect(b(2)).toHaveValue('');
  await expect(img('Cột B cặp 2')).toBeVisible();
  expect(await pts()).toEqual(['1', '1', '1']);
  // 4. "Lưu nháp", reload: the images are on the right items.
  await setBlock(page, 1).getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(setBlock(page, 1).getByText(/^Đã lưu lúc/)).toBeVisible();
  await page.reload();
  await expect(img('Cột B cặp 2')).toBeVisible();
  await expect(img('mục nhiễu 1')).toBeVisible();
  await expect(img('Cột B cặp 1')).toHaveCount(0);
  await expect(img('Cột B cặp 3')).toHaveCount(0);
  const saved = (await setContent(page, les.id, setId)).questions[0];
  expect(saved.pairs.map((p: any) => [p.b, !!p.bImage])).toEqual([['phim lẻ', false], ['', true], ['âm nhạc', false]]);
  expect(saved.distractors.map((x: any) => [x.text, !!x.image])).toEqual([['', true]]);
  await evidence(page, 'TC-136', 2);
  // 5. A PDF, then a PNG over 5 MB for Cột B of pair 3: refused, the question unchanged.
  const refused = q.getByText('Ảnh phải là JPG, PNG, WebP hoặc GIF, tối đa 5 MB');
  await chooseFile(page, q.getByRole('button', { name: 'Thêm ảnh Cột B cặp 3 của câu 1' }), { name: 'tai-lieu.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') });
  await expect(refused).toBeVisible();
  await expect(img('Cột B cặp 3')).toHaveCount(0);
  await chooseFile(page, q.getByRole('button', { name: /^(Thêm ảnh Cột B cặp 3 của câu 1|Chọn tệp khác)$/ }).first(), { name: 'lon.png', mimeType: 'image/png', buffer: bigPng(6 * MB) });
  await expect(refused).toBeVisible();
  await expect(img('Cột B cặp 3')).toHaveCount(0);
  await expect(b(3)).toHaveValue('âm nhạc');
  await evidence(page, 'TC-136', 3);
});
