import { expect, test } from '@playwright/test';
import {
  GV_VIEW,
  S03,
  SMOOTH,
  evidence,
  expectAtTop,
  fileBlock,
  gvPage,
  hvPage,
  lessonPage,
  longText,
  lpProbe,
  scrollSettled,
  startRecording,
  stepTop,
  stopRecording,
  studentIds,
  text,
  tocCurrent,
  upload,
  webm,
} from './helpers';
import type { QaWindow } from './helpers';

test.use(SMOOTH);

test('[004:AC-14.12] [004:AC-14.13] TC-124 choosing a TOC item scrolls smoothly in the same page', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  await gv.goto('/gv');
  const video = (await upload(gv, 'video', 'buoc2.webm', await webm(gv, 6000))).body;
  const dialogue = {
    id: 'd',
    type: 'dialogue',
    kind: 'dialogue',
    title: '',
    lines: [
      { speaker: 'A', hanzi: '你好', pinyin: 'nǐ hǎo', translation: 'Xin chào' },
      { speaker: 'B', hanzi: '谢谢', pinyin: 'xièxie', translation: 'Cảm ơn' },
    ],
  };
  const { cls, steps } = await lessonPage(gv, 15, hv1!, (k) =>
    k === 2 ? [dialogue, fileBlock('video', video, 'Video bước 2', 'vd'), longText(k)] : k >= 14 ? [text('<p>Một dòng.</p>')] : [longText(k)],
  );
  const hv = await hvPage(browser, hv1);
  const p = hv.page;
  await lpProbe(p);
  const pageCalls: string[] = [];
  p.on('request', (r) => {
    if (/\/api\/learn\/classes\/[^/]+\/steps\/[^/]+\/page/.test(r.url())) pageCalls.push(r.url());
  });

  // 1. (390 px) Open S03 at step 2, turn "Pinyin" off and play the video of step 2.
  await p.goto(S03(cls.id, steps[1]!));
  const step2 = p.getByRole('region', { name: 'Chủ đề 2', exact: true });
  await expect(step2.getByText('nǐ hǎo', { exact: true })).toBeVisible();
  await step2.getByRole('switch', { name: 'Pinyin' }).click();
  await expect(step2.getByText('nǐ hǎo', { exact: true })).toHaveCount(0);
  const player = step2.locator('video');
  await player.evaluate(async (m: HTMLMediaElement) => {
    m.muted = true;
    await m.play();
  });
  await expect.poll(() => player.evaluate((m: HTMLMediaElement) => m.paused)).toBe(false);
  const callsBefore = pageCalls.length;
  const tocButton = p.getByRole('button', { name: 'Mục lục' });
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });
  const highlighted = async (label: string) => {
    await tocButton.click();
    await expect(tocCurrent(sheet)).toHaveCount(1);
    await expect(tocCurrent(sheet)).toHaveText(label);
    await sheet.getByRole('button', { name: 'Đóng' }).click();
    await expect(sheet).toHaveCount(0);
  };

  // 2. "Mục lục" → "12. …": the sheet closes, the page scrolls smoothly (intermediate positions) to step 12.
  await tocButton.click();
  await startRecording(p);
  await sheet.getByRole('button', { name: '12. Chủ đề 12' }).click();
  await expect(sheet).toHaveCount(0);
  await scrollSettled(p);
  const path = await stopRecording(p);
  expect(path.length, `scroll positions: ${path.join(', ')}`).toBeGreaterThan(4);
  await expectAtTop(p, 'Chủ đề 12');
  expect(pageCalls.length, 'no new request for the lesson page').toBe(callsBefore);
  await expect(step2.getByText('nǐ hǎo', { exact: true })).toHaveCount(0);
  await expect(step2.getByRole('switch', { name: 'Pinyin' })).not.toBeChecked();
  expect(await player.evaluate((m: HTMLMediaElement) => m.paused)).toBe(false);
  await highlighted('12. Chủ đề 12');
  await evidence(p, 'TC-124', 1);

  // 3. "14. …": the page scrolls to the end; item 14 (not 15) stays highlighted.
  await tocButton.click();
  await sheet.getByRole('button', { name: '14. Chủ đề 14' }).click();
  await scrollSettled(p);
  expect(
    await p.evaluate(() => {
      const r = (window as unknown as QaWindow).__lp.root() as HTMLElement;
      return r.scrollTop + r.clientHeight >= r.scrollHeight - 2;
    }),
  ).toBe(true);
  await highlighted('14. Chủ đề 14');
  await evidence(p, 'TC-124', 2);

  // 4. Scroll up a little by hand: the highlight follows the scroll position — the step whose part is at the top of the
  //    content area (its name at or above the top), here step 12 or 13, no longer the chosen 14.
  await p.mouse.move(195, 400);
  await p.mouse.wheel(0, -700);
  await scrollSettled(p);
  let atTop = 0;
  for (let k = 1; k <= 15; k++) if (((await stepTop(p, `Chủ đề ${k}`)) ?? 9999) <= 32) atTop = k;
  expect(atTop).toBeGreaterThanOrEqual(12);
  expect(atTop).toBeLessThan(14);
  await highlighted(`${atTop}. Chủ đề ${atTop}`);

  // 5. (1280 px) "9. …" on the sidebar.
  await p.setViewportSize(GV_VIEW.viewport);
  const side = p.getByRole('complementary');
  await expect(side.getByRole('navigation', { name: 'Mục lục' })).toBeVisible();
  await side.getByRole('button', { name: '9. Chủ đề 9' }).click();
  await scrollSettled(p);
  await expectAtTop(p, 'Chủ đề 9');
  await expect(tocCurrent(side)).toHaveCount(1);
  await expect(tocCurrent(side)).toHaveText('9. Chủ đề 9');
  await evidence(p, 'TC-124', 3);
});
