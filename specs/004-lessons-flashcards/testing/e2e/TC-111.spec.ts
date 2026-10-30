import { expect, test } from '@playwright/test';
import {
  S03,
  evidence,
  gallery,
  gvPage,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  taggedPng,
  upload,
} from './helpers';

test('[004:AC-3.4] [004:AC-14.4] [004:AC-14.9] TC-111 the HV sees a "Bộ ảnh" as a grid and browses it full screen', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const labels = ['A', 'B', '', 'D', 'E'];
  const images = [];
  for (let i = 0; i < 5; i++)
    images.push({ file: (await upload(page, 'image', `p${i + 1}.png`, taggedPng(`p${i + 1}`))).body, label: labels[i] });
  const step = await publishedStep(page, les.id, 'Áp phích', [gallery(images, 'Áp phích phim')]);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser); // 390 × 844
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  const p = hv.page;
  await p.goto(S03(cls.id, step));

  // Grid of 2 columns in the GV's order, labels under the images (none for image 3), caption under the grid.
  const thumbs = p.getByRole('button', { name: /^Xem ảnh \d\/5 toàn màn hình$/ });
  await expect(thumbs).toHaveCount(5);
  const ids = await thumbs.locator('img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src') ?? ''));
  images.forEach((im, i) => expect(ids[i]).toContain((im.file as { id: string }).id));
  const grid = p.locator('.sv-gallery__grid');
  expect((await grid.evaluate((g) => getComputedStyle(g).gridTemplateColumns)).split(' ')).toHaveLength(2);
  await expect(p.locator('.sv-gallery__cell')).toHaveText(['A', 'B', '', 'D', 'E']);
  const figure = p.locator('figure.sv-gallery');
  const captionBelow = await figure.evaluate((f) => {
    const g = f.querySelector('.sv-gallery__grid')!.getBoundingClientRect();
    const c = [...f.querySelectorAll('*')].find((e) => e.textContent?.trim() === 'Áp phích phim' && e.children.length === 0);
    return c ? c.getBoundingClientRect().top >= g.bottom : false;
  });
  expect(captionBelow).toBe(true);
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  // Full screen from image 2, then "Ảnh sau" × 2 and "Ảnh trước" without leaving full screen.
  await p.getByRole('button', { name: 'Xem ảnh 2/5 toàn màn hình' }).click();
  const box = p.getByRole('dialog');
  const nav = box.locator('.st-lightbox__nav');
  await expect(nav).toContainText('B');
  await expect(nav).toContainText('2/5');
  await box.getByRole('button', { name: 'Ảnh sau' }).click();
  await box.getByRole('button', { name: 'Ảnh sau' }).click();
  await expect(nav).toContainText('4/5');
  await expect(nav).toContainText('D');
  await box.getByRole('button', { name: 'Ảnh trước' }).click();
  await expect(nav).toContainText('3/5');
  await expect(box.locator('.st-lightbox__label .strong')).toHaveCount(0); // image 3 has no label

  // Zoom up to 4× (not more), caption and "Đóng"; "Ảnh sau" keeps full screen.
  const plus = box.getByRole('button', { name: 'Phóng to' });
  for (let i = 0; i < 10 && (await plus.isEnabled()); i++) await plus.click();
  await expect(box.getByText('400%')).toBeVisible();
  await expect(plus).toBeDisabled();
  await expect(box.getByText('Áp phích phim')).toBeVisible();
  await evidence(p, 'TC-111');
  await box.getByRole('button', { name: 'Ảnh sau' }).click();
  await expect(nav).toContainText('4/5');
  await expect(box).toHaveCount(1);
  await box.getByRole('button', { name: 'Đóng' }).click();
  await expect(p.getByRole('dialog')).toHaveCount(0);
  await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/buoc/${step}$`));
  await expect(thumbs.first()).toBeVisible();
});
