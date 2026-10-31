import { expect, test } from '@playwright/test';
import {
  SMOOTH,
  T21,
  addStep,
  evidence,
  expectAtTop,
  gvPage,
  longText,
  lpProbe,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  saveStep,
  scrollSettled,
  stepTop,
  tocCurrent,
} from './helpers';
import type { QaWindow } from './helpers';

test.use(SMOOTH);

test('[004:AC-7.6] [004:AC-14.11] [004:AC-14.14] TC-127 T21 "Mobile": TOC button and sheet inside the phone frame', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const cur = await newCurriculum(gv);
  const les = await newLesson(gv, cur.id, 'Bài xem thử');
  // 6 published steps, a draft at position 3.
  const names = ['Chủ đề 1', 'Chủ đề 2', null, 'Chủ đề 3', 'Chủ đề 4', 'Chủ đề 5', 'Chủ đề 6'];
  for (const [i, name] of names.entries()) {
    if (name) await publishedStep(gv, les.id, name, [longText(i + 1)]);
    else {
      const draft = await addStep(gv, les.id);
      await saveStep(gv, les.id, draft, 'Bước nháp', { goal: '', blocks: [longText(99)] });
    }
  }
  await publishLesson(gv, les.id);
  await lpProbe(gv);

  // 1. T21, tab "Bài học", "Mobile".
  await gv.goto(T21(cur.id, les.id));
  await expect(gv.getByRole('tab', { name: /Bài học/ })).toHaveAttribute('aria-selected', 'true');
  await gv.getByRole('radio', { name: 'Mobile' }).click();
  const frame = gv.locator('.pv-frame__device');
  await expect(frame).toBeVisible();
  const fb = (await frame.boundingBox())!;

  // 2. The page from the top: name of the Bài, step 1; no sidebar; "Mục lục" inside the frame; sheet inside the frame.
  await expect(gv.locator('article.lp').getByText('Bài xem thử', { exact: true })).toBeVisible();
  await gv.waitForTimeout(500);
  // From the top: the name of the Bài is inside the frame (not scrolled out above it), step 1 below it.
  const bàiTop = await gv.evaluate(() => {
    const r = (window as unknown as QaWindow).__lp.root() as HTMLElement;
    return Math.round(document.querySelector('article.lp .lp__title')!.getBoundingClientRect().top - r.getBoundingClientRect().top);
  });
  expect.soft(bàiTop, 'name of the Bài visible at the top of the frame').toBeGreaterThanOrEqual(0);
  expect.soft(await gv.evaluate(() => (window as unknown as QaWindow).__lp.scrollTop()), 'frame scrolled from the top').toBe(0);
  expect(await stepTop(gv, 'Chủ đề 1')).toBeGreaterThanOrEqual(0);
  await expect(frame.getByRole('complementary')).toHaveCount(0);
  const tocButton = gv.getByRole('button', { name: 'Mục lục' });
  const inFrame = (b: { x: number; y: number; width: number; height: number }) => {
    expect(b.x).toBeGreaterThanOrEqual(fb.x - 1);
    expect(b.y).toBeGreaterThanOrEqual(fb.y - 1);
    expect(b.x + b.width).toBeLessThanOrEqual(fb.x + fb.width + 1);
    expect(b.y + b.height).toBeLessThanOrEqual(fb.y + fb.height + 1);
  };
  inFrame((await tocButton.boundingBox())!);
  await tocButton.click();
  const sheet = gv.getByRole('dialog', { name: 'Mục lục' });
  await expect(sheet).toBeVisible();
  await expect.poll(async () => {
    const b = (await sheet.boundingBox())!;
    return Math.round(b.y + b.height) <= Math.round(fb.y + fb.height) + 1 && b.x >= fb.x - 1;
  }).toBe(true);
  inFrame((await sheet.boundingBox())!);
  expect((await sheet.boundingBox())!.width).toBeLessThanOrEqual(376);
  await expect(tocCurrent(sheet)).toHaveText('1. Chủ đề 1');
  await evidence(gv, 'TC-127', 1);

  // 3. "5. …": the sheet closes, the frame scrolls until step 5 ("Chủ đề 5") is at the top.
  await sheet.getByRole('button', { name: '5. Chủ đề 5' }).click();
  await expect(sheet).toHaveCount(0);
  await scrollSettled(gv);
  await expectAtTop(gv, 'Chủ đề 5');

  // 4. "Gồm cả mục Nháp", "Mục lục" again: 7 items, item 3 tagged "Nháp".
  await gv.getByRole('switch', { name: 'Gồm cả mục Nháp' }).click();
  await tocButton.click();
  const items = sheet.getByRole('navigation', { name: 'Mục lục' }).getByRole('button');
  await expect(items).toHaveCount(7);
  await expect(items.nth(2)).toContainText('3. Bước nháp');
  await expect(items.nth(2).getByText('Nháp', { exact: true })).toBeVisible();
  for (const i of [0, 1, 3, 4, 5, 6]) await expect(items.nth(i).getByText('Nháp', { exact: true })).toHaveCount(0);
  await evidence(gv, 'TC-127', 2);
  await sheet.getByRole('button', { name: 'Đóng' }).click();
  await expect(sheet).toHaveCount(0);
  await scrollSettled(gv);
  let inView = '';
  for (const n of names) if (n && ((await stepTop(gv, n)) ?? 9999) <= 32) inView = n;
  expect(inView).not.toBe('');

  // 5. "Web": the "Mục lục" sidebar on the left; the step in view stays at the top.
  await gv.getByRole('radio', { name: 'Web' }).click();
  const side = gv.locator('article.lp').getByRole('complementary');
  await expect(side.getByRole('navigation', { name: 'Mục lục' })).toBeVisible();
  const sb = (await side.boundingBox())!;
  const cb = (await gv.locator('.lp__content').boundingBox())!;
  expect(sb.x + sb.width).toBeLessThanOrEqual(cb.x);
  await scrollSettled(gv);
  await expectAtTop(gv, inView);
  await evidence(gv, 'TC-127', 3);
});
