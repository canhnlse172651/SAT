import { expect, test } from '@playwright/test';
import {
  MB,
  T07,
  addStep,
  bigPng,
  chooseFiles,
  evidence,
  freshGvPage,
  gallery,
  gb,
  newCurriculum,
  newLesson,
  saveStep,
  setStorage,
  storageBytes,
} from './helpers';

test('[004:AC-3.8] [004:AC-5.2] [004:AC-5.3] [004:AC-5.6] TC-108 a "Bộ ảnh" refuses files like the image block', async ({ browser }) => {
  const { page } = await freshGvPage(browser); // own workspace: storage is per workspace
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  await saveStep(page, les.id, id, 'Bộ ảnh', { goal: '', blocks: [gallery([])] });
  await page.goto(T07(cur.id, les.id));
  const uploads: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/steps/files')) uploads.push(r.url());
  });
  const step = page.getByRole('region', { name: 'Bước học 1' });
  const add = step.getByRole('button', { name: 'Thêm ảnh' });

  await chooseFiles(page, add, [{ name: 'anh.heic', mimeType: 'image/heic', buffer: Buffer.from('....ftypheic') }]);
  await expect(
    step.getByText('Định dạng không được hỗ trợ. Khối Hình ảnh chỉ nhận: JPG/JPEG, PNG, WebP, GIF.'),
  ).toBeVisible();

  await chooseFiles(page, add, [{ name: 'anh11.png', mimeType: 'image/png', buffer: bigPng(11 * MB) }]);
  await expect(step.getByText('Tệp anh11.png (11 MB) vượt quá giới hạn 10 MB của khối Hình ảnh.')).toBeVisible();
  expect(uploads).toEqual([]);
  expect(await storageBytes(page)).toBe(0);
  await evidence(page, 'TC-108', 1);

  await setStorage(page, gb(10) - 1 * MB);
  page.once('dialog', (d) => void d.accept()); // the refused image rows count as unsaved changes
  await page.reload();
  const again = page.getByRole('region', { name: 'Bước học 1' });
  // As the GV sees it before choosing: the storage figure of the section bar is loaded.
  await expect(page.getByRole('toolbar', { name: 'Phần Bài học' }).getByText('Đã dùng 9,9 GB / 10 GB')).toBeVisible();
  await chooseFiles(page, again.getByRole('button', { name: 'Thêm ảnh' }), [
    { name: 'anh2.png', mimeType: 'image/png', buffer: bigPng(2 * MB) },
  ]);
  await expect(
    again.getByText('Không đủ dung lượng lưu trữ (còn 1 MB). Hãy xóa bớt tệp không dùng trong các bài học.'),
  ).toBeVisible();
  expect(uploads).toEqual([]);
  expect(await storageBytes(page)).toBe(gb(10) - 1 * MB);
  await evidence(page, 'TC-108', 2);
  await setStorage(page, 0);
});
