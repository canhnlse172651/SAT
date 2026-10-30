import { expect, test } from '@playwright/test';
import {
  T07,
  addStep,
  chooseFiles,
  evidence,
  freshGvPage,
  newCurriculum,
  newLesson,
  pngFiles,
  storageBytes,
} from './helpers';

test('[004:AC-3.1] [004:AC-3.4] [004:AC-3.8] TC-106 a "Bộ ảnh" block: several images at once, labels, order, caption', async ({ browser }) => {
  const { page } = await freshGvPage(browser); // own workspace: the storage figure is exact
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await addStep(page, les.id); // a draft step with one empty text block
  const before = await storageBytes(page);
  await page.goto(T07(cur.id, les.id));
  const step = page.getByRole('region', { name: 'Bước học 1' });

  await step.getByRole('button', { name: 'Thêm khối' }).click();
  await step.getByRole('group', { name: 'Chọn loại khối' }).getByRole('button', { name: 'Bộ ảnh', exact: true }).click();
  await expect(step.getByText(/^Khối \d+ · /)).toHaveText(['Khối 1 · Văn bản', 'Khối 2 · Bộ ảnh']);

  const files = pngFiles('p1', 'p2', 'p3');
  await chooseFiles(page, step.getByRole('button', { name: 'Thêm ảnh' }), files);
  const list = step.getByRole('list', { name: 'Ảnh của bộ ảnh' });
  await expect(list.getByRole('listitem')).toHaveCount(3);
  await expect(list.getByRole('button', { name: 'Thay ảnh' })).toHaveCount(3); // all three uploaded
  await expect(list.getByRole('listitem')).toHaveText([/p1\.png/, /p2\.png/, /p3\.png/]);
  await expect(step.getByText(/3\/12 ảnh/)).toBeVisible();

  await step.getByRole('textbox', { name: 'Nhãn ảnh 1' }).fill('A');
  await step.getByRole('textbox', { name: 'Nhãn ảnh 2' }).fill('法律');
  const label3 = step.getByRole('textbox', { name: 'Nhãn ảnh 3' });
  await label3.click();
  await page.keyboard.insertText('x'.repeat(101));
  await expect(label3).toHaveValue('x'.repeat(100));

  await step.getByRole('button', { name: 'Xuống (ảnh 1)' }).click();
  await step.getByRole('button', { name: 'Xóa ảnh 3' }).click();
  await expect(list.getByRole('listitem')).toHaveText([/p2\.png/, /p1\.png/]);

  const caption = step.getByRole('textbox', { name: 'Chú thích' });
  await caption.click();
  await page.keyboard.insertText('c'.repeat(201));
  await expect(caption).toHaveValue('c'.repeat(200));
  await caption.fill('Áp phích phim');
  await step.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(step.getByText('Chưa lưu', { exact: true })).toHaveCount(0);

  await page.reload();
  const again = page.getByRole('region', { name: 'Bước học 1' });
  const list2 = again.getByRole('list', { name: 'Ảnh của bộ ảnh' });
  await expect(list2.getByRole('listitem')).toHaveText([/p2\.png/, /p1\.png/]);
  await expect(again.getByRole('textbox', { name: 'Nhãn ảnh 1' })).toHaveValue('法律');
  await expect(again.getByRole('textbox', { name: 'Nhãn ảnh 2' })).toHaveValue('A');
  await expect(again.getByRole('textbox', { name: 'Chú thích' })).toHaveValue('Áp phích phim');
  await expect(page.getByRole('toolbar', { name: 'Phần Bài học' }).getByText(/Đã dùng .* GB \/ 10 GB/)).toBeVisible();
  // The images count in the workspace storage (p1 + p2 at least; p3, removed before any save, is swept after 24 h).
  const kept = files[0]!.buffer.length + files[1]!.buffer.length;
  expect(await storageBytes(page)).toBeGreaterThanOrEqual(before + kept);
  await evidence(page, 'TC-106');
});
