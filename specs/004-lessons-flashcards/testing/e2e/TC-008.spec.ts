import { expect, test } from '@playwright/test';
import {
  S11,
  T07,
  T21,
  evidence,
  gvPage,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  text,
} from './helpers';

test('[004:AC-1.5] TC-008 moving a step down is saved and shared by T18, S11, the S03 page and its TOC', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  for (const n of ['A', 'B', 'C']) await publishedStep(page, les.id, n, [text(`<p>文 ${n}</p>`)]);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);

  // 1. "Xuống" on step A.
  await page.goto(T07(cur.id, les.id));
  await page.getByRole('region', { name: 'Bước học 1' }).getByRole('button', { name: 'Xuống dưới' }).click();
  await expect(page.getByText('Đã chuyển tới vị trí 2/3 · Đã lưu').first()).toBeVisible();
  const names = async () =>
    Promise.all([1, 2, 3].map((n) => page.getByRole('region', { name: `Bước học ${n}` }).getByLabel('Tên bước học').inputValue()));
  expect(await names()).toEqual(['B', 'A', 'C']);
  await evidence(page, 'TC-008', 1);

  // 2. T18 (002) shows only a summary of the section; the order is visible in T21, also 002's.
  await page.goto(`/gv/giao-trinh/${cur.id}/bai/${les.id}`);
  await expect(page.getByText('3 bước học · 3 đã xuất bản')).toBeVisible();
  await page.goto(T21(cur.id, les.id));
  await expect(page.locator('article.lp h2')).toHaveText(['B', 'A', 'C']);
  // S11 of the HV.
  await hv.page.goto(S11(cls.id, les.id));
  const rows = hv.page.getByRole('tabpanel').getByRole('link');
  await expect(rows).toHaveCount(3);
  expect((await rows.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim())).toEqual(['1 B', '2 A', '3 C']);
  await evidence(hv.page, 'TC-008', 2);

  // 3. The HV taps "B" on S11: the lesson page and its "Mục lục" in the new order.
  await rows.first().click();
  await expect(hv.page.locator('article.lp h2')).toHaveText(['B', 'A', 'C']);
  for (const [i, n] of ['B', 'A', 'C'].entries())
    await expect(hv.page.getByRole('region', { name: n, exact: true }).getByText(`Bước ${i + 1}/3`, { exact: true })).toBeVisible();
  await hv.page.getByRole('button', { name: 'Mục lục' }).click();
  const sheet = hv.page.getByRole('dialog', { name: 'Mục lục' });
  await expect(sheet.getByRole('navigation', { name: 'Mục lục' }).getByRole('button')).toHaveText(['1. B', '2. A', '3. C']);
  await evidence(hv.page, 'TC-008', 3);
});
