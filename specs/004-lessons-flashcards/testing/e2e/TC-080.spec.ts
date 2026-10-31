import { expect, test } from '@playwright/test';
import {
  S03,
  S04,
  api,
  archiveStep,
  deck,
  evidence,
  gvPage,
  hideSection,
  hvPage,
  longText,
  lpProbe,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  scrollSettled,
} from './helpers';

const GONE = 'Bước học này hiện không còn khả dụng.';

test('[004:AC-13.5] TC-080 the next system action after the step became unavailable; scrolling and the TOC are not blocked', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const one = await publishedStep(page, les.id, 'Bước 1', [longText(1), deck([{ id: 'c1', front: '你', meaning: 'bạn' }], 'Thẻ một')]);
  const two = await publishedStep(page, les.id, 'Bước 2', [longText(2), deck([{ id: 'c2', front: '好', meaning: 'tốt' }], 'Thẻ hai')]);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  const p = hv.page;
  await lpProbe(p);
  const tocButton = p.getByRole('button', { name: 'Mục lục' });
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });
  const toast = p.getByText(GONE);

  // 1. Step 1 archived while S03 is open: scrolling and the TOC work silently; "Học flashcard" of step 1 → S11.
  await p.goto(S03(cls.id, one));
  await expect(p.getByRole('heading', { level: 2, name: 'Bước 1', exact: true })).toBeVisible();
  await archiveStep(page, les.id, one);
  await p.mouse.move(195, 400);
  await p.mouse.wheel(0, 400);
  await scrollSettled(p);
  await tocButton.click();
  await sheet.getByRole('button', { name: '2. Bước 2' }).click();
  await expect(sheet).toHaveCount(0);
  await scrollSettled(p);
  await expect(toast).toHaveCount(0);
  await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/buoc/`));
  await p.getByRole('region', { name: 'Bước 1', exact: true }).getByRole('button', { name: 'Học flashcard' }).click();
  await expect(toast).toBeVisible();
  await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/bai/${les.id}(\\?.*)?$`));
  await evidence(p, 'TC-080', 1);

  // 4. After (1): S03 of step 2 opened again — the page and the TOC no longer have step 1.
  await p.goto(S03(cls.id, two));
  await expect(p.getByRole('heading', { level: 2, name: 'Bước 2', exact: true })).toBeVisible();
  await expect(p.locator('article.lp h2')).toHaveText(['Bước 2']);
  await tocButton.click();
  await expect(sheet.getByRole('navigation', { name: 'Mục lục' }).getByRole('button')).toHaveText(['1. Bước 2']);
  await sheet.getByRole('button', { name: 'Đóng' }).click();
  await evidence(p, 'TC-080', 2);
  const marks = await api(p, 'GET', `/api/learn/classes/${cls.id}/steps/${two}/page`);
  expect(marks.marks).toEqual({});

  // 2. Both sections of the Bài (Bài học and Bài tập) hidden in the class while S04 of step 2 is open, so the HV can no
  //    longer open the Bài (003 AC-17.2) → "Đã thuộc" → S02.
  await p.goto(S04(cls.id, two, 'k'));
  await expect(p.getByText('Thẻ 1/1')).toBeVisible();
  await hideSection(page, cls.id, les.id, 'lesson');
  await hideSection(page, cls.id, les.id, 'exercise');
  await p.getByRole('button', { name: 'Đã thuộc' }).click();
  await expect(toast).toBeVisible();
  // The HV can no longer open the Bài → S02 of the class.
  await expect.soft(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}$`));
  await evidence(p, 'TC-080', 3);
  await hideSection(page, cls.id, les.id, 'lesson', false);
  await hideSection(page, cls.id, les.id, 'exercise', false);
  // Not recorded.
  expect((await api(p, 'GET', `/api/learn/classes/${cls.id}/steps/${two}/page`)).marks).toEqual({});

  // 3. Removed from the class while S03 is open → "Học flashcard" of step 2 → S01.
  await p.goto(S03(cls.id, two));
  await expect(p.getByRole('heading', { level: 2, name: 'Bước 2', exact: true })).toBeVisible();
  await api(page, 'DELETE', `/api/classes/${cls.id}/students/${hv.who.user.id}`);
  await p.getByRole('region', { name: 'Bước 2', exact: true }).getByRole('button', { name: 'Học flashcard' }).click();
  await expect(toast).toBeVisible();
  await expect(p).toHaveURL(/\/hv$/);
  await evidence(p, 'TC-080', 4);
});
