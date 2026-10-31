import { expect, test } from '@playwright/test';
import {
  S03,
  evidence,
  fileBlock,
  gvPage,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  scrollSettled,
  lpProbe,
  upload,
  wav,
  webm,
} from './helpers';

const play = (m: HTMLMediaElement) => {
  m.muted = true;
  return m.play();
};

test('[004:AC-14.2] [004:AC-14.3] TC-084 video and audio players: controls, speeds, one playing at a time across steps', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await page.goto('/gv');
  // Playable videos recorded in the browser (WebM; the hermetic build has no MP4 encoder).
  const v1 = await upload(page, 'video', 'mot.webm', await webm(page, 4000));
  const v2 = await upload(page, 'video', 'hai.webm', await webm(page, 4000));
  const a1 = await upload(page, 'audio', 'am.wav', wav(4));
  const step1 = await publishedStep(page, les.id, 'Xem video', [
    fileBlock('video', v1.body, 'Video 1', 'v1'),
    fileBlock('video', v2.body, 'Video 2', 'v2'),
  ]);
  await publishedStep(page, les.id, 'Nghe', [fileBlock('audio', a1.body, 'Bài nghe', 'a1')]);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  const p = hv.page;
  await lpProbe(p);

  // 1. S03 at step 1: the players.
  await p.goto(S03(cls.id, step1));
  const s1 = p.getByRole('region', { name: 'Xem video', exact: true });
  const s2 = p.getByRole('region', { name: 'Nghe', exact: true });
  const videos = s1.locator('video');
  const audio = s2.locator('audio');
  await expect(videos).toHaveCount(2);
  await expect(audio).toHaveCount(1);
  for (const media of [videos.nth(0), videos.nth(1), audio.nth(0)]) {
    await expect(media).toHaveAttribute('controls', '');
    await expect(media).toHaveAttribute('controlslist', /nodownload/);
    expect(await media.evaluate((m: HTMLMediaElement) => m.autoplay || !m.paused)).toBe(false);
  }
  for (const v of [videos.nth(0), videos.nth(1)]) await expect(v).not.toHaveAttribute('controlslist', /nofullscreen/);
  const speeds = p.getByLabel('Tốc độ phát');
  await expect(speeds).toHaveCount(3);
  await expect(speeds.first().locator('option')).toHaveText(['0,5×', '0,75×', '1×', '1,25×', '1,5×']);
  await expect(speeds.first()).toHaveValue('1');
  await evidence(p, 'TC-084', 1);

  // 2. Play video 1, then video 2: video 1 pauses.
  await videos.nth(0).evaluate(play);
  await expect.poll(() => videos.nth(0).evaluate((m: HTMLMediaElement) => m.paused)).toBe(false);
  await videos.nth(1).evaluate(play);
  await expect.poll(() => videos.nth(0).evaluate((m: HTMLMediaElement) => m.paused)).toBe(true);
  expect(await videos.nth(1).evaluate((m: HTMLMediaElement) => m.paused)).toBe(false);

  // 3. "2. …" in the TOC, play the audio of step 2: video 2 (step 1) pauses.
  await p.getByRole('button', { name: 'Mục lục' }).click();
  await p.getByRole('dialog', { name: 'Mục lục' }).getByRole('button', { name: '2. Nghe' }).click();
  await scrollSettled(p);
  expect(await videos.nth(1).evaluate((m: HTMLMediaElement) => m.paused)).toBe(false);
  await audio.nth(0).evaluate(play);
  await expect.poll(() => videos.nth(1).evaluate((m: HTMLMediaElement) => m.paused)).toBe(true);
  expect(await audio.nth(0).evaluate((m: HTMLMediaElement) => m.paused)).toBe(false);
  expect(await videos.nth(0).evaluate((m: HTMLMediaElement) => m.paused)).toBe(true);

  // 4. Speed 1,5×.
  const audioSpeed = s2.getByLabel('Tốc độ phát');
  await audioSpeed.selectOption({ label: '1,5×' });
  expect(await audio.nth(0).evaluate((m: HTMLMediaElement) => m.playbackRate)).toBe(1.5);
  await evidence(p, 'TC-084', 2);
});
