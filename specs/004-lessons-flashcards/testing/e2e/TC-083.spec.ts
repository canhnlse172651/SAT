import { expect, test } from '@playwright/test';
import {
  S11,
  addStep,
  archiveStep,
  evidence,
  gvPage,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  saveStep,
  text,
} from './helpers';

test('[004:AC-14.1] [004:AC-14.7] [004:AC-14.8] TC-083 S03 is one lesson page of the visible steps, "Về trang bài" at the end, nothing tracked', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id, 'Bài chào hỏi');
  await publishedStep(page, les.id, 'Chào hỏi', [text('<p>一</p>'), text('<p>二</p>', 't2')], 'Chào hỏi cơ bản');
  const draft = await addStep(page, les.id);
  await saveStep(page, les.id, draft, 'Bước nháp', { goal: '', blocks: [text('<p>草</p>')] });
  await publishedStep(page, les.id, 'Số đếm', [text('<p>三</p>')]);
  const archived = await publishedStep(page, les.id, 'Bước lưu trữ', [text('<p>四</p>')]);
  await archiveStep(page, les.id, archived);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  const p = hv.page;

  // 1. Tap "Chào hỏi" on the Bài học tab of S11 (390 × 844).
  await p.goto(S11(cls.id, les.id));
  await p.getByRole('link', { name: /Chào hỏi/ }).click();
  const lp = p.locator('article.lp');
  await expect(lp.getByRole('heading', { level: 1, name: 'Bài chào hỏi' })).toBeVisible();
  await expect(p.getByRole('button', { name: 'Mục lục' })).toBeVisible();
  await expect(lp.locator('h2')).toHaveText(['Chào hỏi', 'Số đếm']);
  const s1 = p.getByRole('region', { name: 'Chào hỏi', exact: true });
  const s2 = p.getByRole('region', { name: 'Số đếm', exact: true });
  await expect(s1.getByText('Bước 1/2', { exact: true })).toBeVisible();
  await expect(s1.getByText('Mục tiêu: Chào hỏi cơ bản')).toBeVisible();
  expect((await s1.locator('.sv-block').allInnerTexts()).map((t) => t.trim())).toEqual(['一', '二']);
  await expect(s2.getByText('Bước 2/2', { exact: true })).toBeVisible();
  await expect(p.getByText('Bước nháp')).toHaveCount(0);
  await expect(p.getByText('Bước lưu trữ')).toHaveCount(0);
  await expect(p.getByText(/草|四/)).toHaveCount(0);
  await expect(p.getByRole('button', { name: /Trước|Tiếp|Bước sau|Bước trước/ })).toHaveCount(0);
  await expect(p.getByRole('link', { name: /Trước|Tiếp|Bước sau|Bước trước/ })).toHaveCount(0);
  await expect(p.getByText(/Đánh dấu đã học|Đã học \d+\/\d+|Tiến độ/)).toHaveCount(0);
  await evidence(p, 'TC-083', 1);

  // No horizontal scroll at 360 px.
  await p.setViewportSize({ width: 360, height: 740 });
  await expect(lp.locator('h2')).toHaveText(['Chào hỏi', 'Số đếm']);
  const widths = await p.evaluate(() => {
    const els = [document.documentElement, ...Array.from(document.querySelectorAll<HTMLElement>('main, article.lp'))];
    return els.map((e) => e.scrollWidth - e.clientWidth);
  });
  for (const w of widths) expect(w).toBeLessThanOrEqual(0);

  // 2. Scroll to the end: "Về trang bài" after step 2.
  const back = lp.getByRole('link', { name: 'Về trang bài' });
  await back.scrollIntoViewIfNeeded();
  await expect(back).toBeInViewport();
  const b2 = (await s2.boundingBox())!;
  expect((await back.boundingBox())!.y).toBeGreaterThanOrEqual(b2.y + b2.height - 1);
  await evidence(p, 'TC-083', 2);

  // 3. "Về trang bài" opens S11 on the Bài học tab.
  await back.click();
  await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/bai/${les.id}(\\?tab=bai-hoc)?$`));
  await expect(p.getByRole('tab', { name: /Bài học/ })).toHaveAttribute('aria-selected', 'true');
});
