import { expect, test } from '@playwright/test';
import {
  T07,
  addStep,
  chooseFiles,
  evidence,
  gallery,
  gvPage,
  newCurriculum,
  newLesson,
  pngFiles,
  saveStep,
  taggedPng,
  upload,
} from './helpers';

test('[004:AC-3.8] TC-107 a "Bộ ảnh" holds 12 images at most', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  const images = [];
  for (let i = 1; i <= 10; i++)
    images.push({ file: (await upload(page, 'image', `g${i}.png`, taggedPng(`g${i}`))).body, label: `L${i}` });
  await saveStep(page, les.id, id, 'Bộ ảnh', { goal: '', blocks: [gallery(images)] });
  await page.goto(T07(cur.id, les.id));
  const step = page.getByRole('region', { name: 'Bước học 1' });
  const list = step.getByRole('list', { name: 'Ảnh của bộ ảnh' });
  await expect(list.getByRole('listitem')).toHaveCount(10);

  const add = step.getByRole('button', { name: 'Thêm ảnh' });
  await chooseFiles(page, add, pngFiles('n1', 'n2', 'n3', 'n4'));
  await expect(list.getByRole('listitem')).toHaveCount(12);
  await expect(list.getByRole('listitem').nth(10)).toContainText('n1.png');
  await expect(list.getByRole('listitem').nth(11)).toContainText('n2.png');
  await expect(list.getByText(/n[34]\.png/)).toHaveCount(0);
  await expect(step.getByRole('alert').filter({ hasText: 'Mỗi khối Bộ ảnh có tối đa 12 ảnh' })).toBeVisible();
  await expect(add).toBeDisabled();
  await expect(add).toHaveAccessibleDescription(/Mỗi khối Bộ ảnh có tối đa 12 ảnh/);
  await evidence(page, 'TC-107', 1);

  await step.getByRole('button', { name: 'Xóa ảnh 1', exact: true }).click();
  await expect(list.getByRole('listitem')).toHaveCount(11);
  await expect(add).toBeEnabled();
  await chooseFiles(page, add, pngFiles('m1'));
  await expect(list.getByRole('listitem')).toHaveCount(12);
  await expect(list.getByRole('listitem').nth(11)).toContainText('m1.png');
  await expect(add).toBeDisabled();
  await evidence(page, 'TC-107', 2);
});
