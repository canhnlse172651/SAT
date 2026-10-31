import { expect, test } from '@playwright/test';
import {
  HV_VIEW,
  S11,
  evidence,
  gvPage,
  hvPage,
  lessonPage,
  lpProbe,
  pageScroll,
  stepTop,
  studentIds,
  tocCurrent,
} from './helpers';

test('[004:AC-14.11] [004:AC-14.13] TC-123 narrow S03: "Mục lục" button and sheet, closing keeps the position', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  const { les, cls, steps } = await lessonPage(gv, 15, hv1!);
  const hv = await hvPage(browser, hv1);
  const p = hv.page;
  await lpProbe(p);

  // 1. Open S03 at step 1, scroll (wheel) until step 5 is at the top.
  await p.goto(S11(cls.id, les.id));
  await p.getByRole('link', { name: /Chủ đề 1$/ }).click();
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 1', exact: true })).toBeVisible();
  await expect(p.getByRole('complementary')).toHaveCount(0);
  const tocButton = p.getByRole('button', { name: 'Mục lục' });
  await p.mouse.move(195, 400);
  for (let i = 0; i < 300; i++) {
    const t = await stepTop(p, 'Chủ đề 5');
    if (t !== null && t <= 16) break;
    await p.mouse.wheel(0, Math.min(150, Math.max(10, (t ?? 150) - 4)));
    await p.waitForTimeout(30);
  }
  const t5 = (await stepTop(p, 'Chủ đề 5'))!;
  expect(t5).toBeGreaterThan(-60);
  expect(t5).toBeLessThanOrEqual(16);
  await expect(tocButton).toBeInViewport();
  const box = (await tocButton.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(HV_VIEW.viewport.height);
  await expect(p).toHaveURL(new RegExp(`/buoc/${steps[4]}$`));
  const at = await pageScroll(p);

  // 2. "Mục lục": the sheet slides up with 15 items, item 5 highlighted.
  await tocButton.click();
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('heading', { name: 'Mục lục' })).toBeVisible();
  await expect(sheet.getByRole('navigation', { name: 'Mục lục' }).getByRole('button')).toHaveText(
    Array.from({ length: 15 }, (_, i) => `${i + 1}. Chủ đề ${i + 1}`),
  );
  await expect(tocCurrent(sheet)).toHaveCount(1);
  await expect(tocCurrent(sheet)).toHaveText('5. Chủ đề 5');
  await expect
    .poll(async () => {
      const b = (await sheet.boundingBox())!;
      return Math.round(b.y + b.height);
    })
    .toBe(HV_VIEW.viewport.height);
  await evidence(p, 'TC-123', 1);

  const stillThere = async () => {
    await expect(sheet).toHaveCount(0);
    await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/buoc/${steps[4]}$`));
    await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 5', exact: true })).toBeVisible();
    expect(Math.abs((await pageScroll(p)) - at)).toBeLessThanOrEqual(1);
    expect(await stepTop(p, 'Chủ đề 5')).toBe(t5);
  };
  // 3. "Đóng".
  await sheet.getByRole('button', { name: 'Đóng' }).click();
  await stillThere();
  // 4. Tap outside the sheet.
  await tocButton.click();
  await expect(sheet).toBeVisible();
  await p.mouse.click(195, 40);
  await stillThere();
  // 5. The browser / device back button.
  await tocButton.click();
  await expect(sheet).toBeVisible();
  await p.goBack();
  await stillThere();
  await evidence(p, 'TC-123', 2);
});
