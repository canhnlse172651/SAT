import { expect, test } from '@playwright/test';
import {
  T21,
  evidence,
  gallery,
  gvPage,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  taggedPng,
  upload,
} from './helpers';

test('[004:AC-14.9] [004:AC-7.6] TC-112 T21 shows a "Bộ ảnh" in 3 columns (Web) and 2 columns (Mobile)', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const labels = ['A', 'B', '', 'D', 'E'];
  const images = [];
  for (let i = 0; i < 5; i++)
    images.push({ file: (await upload(page, 'image', `p${i + 1}.png`, taggedPng(`p${i + 1}`))).body, label: labels[i] });
  await publishedStep(page, les.id, 'Áp phích', [gallery(images, 'Áp phích phim')]);
  await publishLesson(page, les.id);

  await page.goto(T21(cur.id, les.id));
  await expect(page.getByRole('radio', { name: 'Web' })).toBeChecked();
  const grid = page.locator('.sv-gallery__grid');
  const columns = async () => (await grid.evaluate((g) => getComputedStyle(g).gridTemplateColumns)).split(' ').length;
  await expect(page.getByRole('button', { name: 'Xem ảnh 1/5 toàn màn hình' })).toBeVisible();
  expect(await columns()).toBe(3);
  await expect(page.locator('.sv-gallery__cell')).toHaveText(['A', 'B', '', 'D', 'E']);
  await expect(page.locator('figure.sv-gallery').getByText('Áp phích phim')).toBeVisible();
  await evidence(page, 'TC-112', 1);

  await page.getByRole('radio', { name: 'Mobile' }).click();
  await expect.poll(columns).toBe(2);
  await expect(page.locator('.sv-gallery__cell')).toHaveText(['A', 'B', '', 'D', 'E']);
  await expect(page.locator('figure.sv-gallery').getByText('Áp phích phim')).toBeVisible();

  await page.getByRole('button', { name: 'Xem ảnh 1/5 toàn màn hình' }).click();
  const box = page.getByRole('dialog');
  const nav = box.locator('.st-lightbox__nav');
  await expect(nav).toContainText('1/5');
  await expect(nav).toContainText('A');
  await box.getByRole('button', { name: 'Ảnh sau' }).click();
  await expect(nav).toContainText('2/5');
  await expect(nav).toContainText('B');
  await evidence(page, 'TC-112', 2);
  await box.getByRole('button', { name: 'Đóng' }).click();
});
