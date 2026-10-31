import { expect, test } from '@playwright/test';
import {
  GV_VIEW,
  S11,
  evidence,
  gvPage,
  hvPage,
  lessonPage,
  longText,
  lpProbe,
  stepTop,
  studentIds,
  tocCurrent,
} from './helpers';
import type { QaWindow } from './helpers';

test('[004:AC-14.10] [004:AC-14.13] TC-122 wide S03: sticky "Mục lục" sidebar, scroll-spy highlight', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  // 20 published steps, one long text block each (about two screens).
  const { les, cls } = await lessonPage(gv, 20, hv1!, (k) => [longText(k, 30)]);
  const hv = await hvPage(browser, hv1);
  await hv.page.setViewportSize(GV_VIEW.viewport);
  await lpProbe(hv.page);
  const p = hv.page;

  // 1. Open S03 at step 1 from S11.
  await p.goto(S11(cls.id, les.id));
  await p.getByRole('link', { name: /Chủ đề 1$/ }).click();
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 1', exact: true })).toBeVisible();
  const side = p.getByRole('complementary');
  const toc = side.getByRole('navigation', { name: 'Mục lục' });
  await expect(toc.getByRole('button')).toHaveText(Array.from({ length: 20 }, (_, i) => `${i + 1}. Chủ đề ${i + 1}`));
  await expect(p.getByRole('button', { name: 'Mục lục' })).toHaveCount(0);
  // The sidebar is left of the content area.
  const sideBox = (await side.boundingBox())!;
  const contentBox = (await p.locator('.lp__content').boundingBox())!;
  expect(sideBox.x + sideBox.width).toBeLessThanOrEqual(contentBox.x);
  await expect(tocCurrent(side)).toHaveCount(1);
  await expect(tocCurrent(side)).toHaveText('1. Chủ đề 1');
  // The list is longer than the screen and scrolls on its own.
  const own = await side.evaluate((el) => ({ sh: el.scrollHeight, ch: el.clientHeight, oy: getComputedStyle(el).overflowY }));
  expect(own.sh).toBeGreaterThan(own.ch);
  expect(['auto', 'scroll']).toContain(own.oy);
  await evidence(p, 'TC-122', 1);

  // 2. Wheel down until the middle of step 7 is at the top of the content area.
  await p.mouse.move(contentBox.x + contentBox.width / 2, 400);
  for (let i = 0; i < 400; i++) {
    const t7 = await stepTop(p, 'Chủ đề 7');
    if (t7 !== null && t7 < -300) break;
    await p.mouse.wheel(0, 200);
    await p.waitForTimeout(30);
  }
  expect(await stepTop(p, 'Chủ đề 8')).toBeGreaterThan(100);
  await expect(tocCurrent(side)).toHaveCount(1);
  await expect(tocCurrent(side)).toHaveText('7. Chủ đề 7');
  await expect(tocCurrent(side)).toHaveAttribute('aria-current', 'location');
  const inView = async () => {
    const s = (await side.boundingBox())!;
    expect(s.y).toBeGreaterThanOrEqual(0);
    expect(s.y).toBeLessThan(GV_VIEW.viewport.height);
    const item = (await tocCurrent(side).boundingBox())!;
    expect(item.y).toBeGreaterThanOrEqual(s.y - 1);
    expect(item.y + item.height).toBeLessThanOrEqual(s.y + s.height + 1);
  };
  await inView();
  await evidence(p, 'TC-122', 2);

  // 3. Scroll to the very end.
  for (let i = 0; i < 400; i++) {
    const end = await p.evaluate(() => {
      const r = (window as unknown as QaWindow).__lp.root() as HTMLElement;
      return r.scrollTop + r.clientHeight >= r.scrollHeight - 2;
    });
    if (end) break;
    await p.mouse.wheel(0, 600);
    await p.waitForTimeout(20);
  }
  await expect(tocCurrent(side)).toHaveCount(1);
  await expect(tocCurrent(side)).toHaveText('20. Chủ đề 20');
  await inView();
  await evidence(p, 'TC-122', 3);
});
