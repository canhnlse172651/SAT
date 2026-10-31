import { expect, test } from '@playwright/test';
import {
  GV_VIEW,
  S03,
  SMOOTH,
  evidence,
  expectAtTop,
  gvPage,
  hvPage,
  lessonPage,
  lpProbe,
  scrollSettled,
  startRecording,
  stopRecording,
  studentIds,
} from './helpers';

// Smooth scrolling is enabled in the browser, so a jump can only come from the page honouring "reduce motion".
test.use(SMOOTH);

test('[004:AC-14.15] TC-128 reduced motion: TOC choice jumps, sheet opens and closes without animation', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  const { cls, steps } = await lessonPage(gv, 15, hv1!);
  const hv = await hvPage(browser, hv1);
  const p = hv.page;
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await lpProbe(p);
  const running = () =>
    p.evaluate(() =>
      // Motion = an animation or transition that lasts (reduce-motion styles shorten them to ~1 ms).
      document.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getComputedTiming().duration) > 20).map((a) => `${(a as Partial<CSSAnimation & CSSTransition>).animationName ?? (a as Partial<CSSAnimation & CSSTransition>).transitionProperty} on ${((a.effect as KeyframeEffect).target as Element)?.className} ${a.effect?.getComputedTiming().duration}ms`),
    );

  // 1. S03 at step 1.
  await p.goto(S03(cls.id, steps[0]!));
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 1', exact: true })).toBeVisible();
  await scrollSettled(p);

  // 2. (390 px) "Mục lục" opens without animation; "12. …" brings step 12 to the top at once.
  await p.getByRole('button', { name: 'Mục lục' }).click();
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });
  await expect(sheet).toBeVisible();
  expect(await running(), 'animations while the sheet opens').toEqual([]);
  const opened = (await sheet.boundingBox())!;
  await p.waitForTimeout(400);
  expect((await sheet.boundingBox())!.y).toBe(opened.y);
  await startRecording(p);
  await sheet.getByRole('button', { name: '12. Chủ đề 12' }).click();
  expect(await running(), 'animations while the sheet closes').toEqual([]);
  await expect(sheet).toHaveCount(0);
  await scrollSettled(p);
  const path = await stopRecording(p);
  expect(path.length, `scroll positions: ${path.join(', ')}`).toBeLessThanOrEqual(2);
  await expectAtTop(p, 'Chủ đề 12');
  await evidence(p, 'TC-128', 1);

  // 3. (1280 px) "9. …" on the sidebar.
  await p.setViewportSize(GV_VIEW.viewport);
  const side = p.getByRole('complementary');
  await expect(side.getByRole('navigation', { name: 'Mục lục' })).toBeVisible();
  await scrollSettled(p);
  await startRecording(p);
  await side.getByRole('button', { name: '9. Chủ đề 9' }).click();
  await scrollSettled(p);
  const path2 = await stopRecording(p);
  expect(path2.length, `scroll positions: ${path2.join(', ')}`).toBeLessThanOrEqual(2);
  await expectAtTop(p, 'Chủ đề 9');
  await evidence(p, 'TC-128', 2);
});
