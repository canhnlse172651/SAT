import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, inScene, nameVisibility, newHv, openTopic, panelHead, playStage, story, waitPhase, watchInterlude } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-11.13] [022:AC-15.8] TC-205 lift ride to room 816: one area at a time, housekeeper stage 2', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openTopic(page, 'khach-san');
  // 1. Learn stage 1.
  await playStage(page);
  // 2. The interlude: lobby and room 816 are never in the scene together.
  const frames = await watchInterlude(page, 'TC-205', 'i1');
  const both = [];
  for (const f of frames) if ((await inSceneOf(page, f.a.reception)) && (await inSceneOf(page, f.a['meet:roomDoor']))) both.push(f.t);
  expect(both, 'frames showing the lobby desk and room 816 together').toEqual([]);
  await page.waitForTimeout(800);
  expect(await inScene(page, (await anchors(page))['meet:roomDoor'])).toBe(true);
  expect(await inScene(page, (await anchors(page)).reception)).toBe(false);
  await evidence(page, 'TC-205', 1);
  // 4 (between stages). Tap the floor in several places: the chibi stays in room 816 / the corridor.
  const box = (await page.locator('.story-stage').boundingBox())!;
  for (const [fx, fy] of [[0.15, 0.5], [0.5, 0.3], [0.85, 0.6], [0.5, 0.95]] as const) {
    await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
    await page.waitForTimeout(1500);
    expect(await inScene(page, (await anchors(page)).you), 'chibi in the scene (room area)').toBe(true);
    expect(await inScene(page, (await anchors(page)).reception)).toBe(false);
  }
  await evidence(page, 'TC-205', 2);
  // 3. "Nói chuyện với Nhân viên buồng phòng".
  expect(await panelHead(page)).toBe('Chặng 2/5 · Gặp nhân viên buồng phòng 客房服务 kèfáng fúwù');
  expect((await nameVisibility(page)).housekeeper).toBe(true);
  await expect(page.locator('.story-name--housekeeper')).toHaveText('Nhân viên buồng phòng · 客房服务员 kèfáng fúwùyuán');
  await page.getByRole('button', { name: 'Nói chuyện với Nhân viên buồng phòng' }).click();
  await waitPhase(page, ['stage']);
  expect((await story(page)).at).toBe('roomDoor');
  await expect(page.locator('.story-bubble')).toContainText('您好！我是客房服务员。这是您的两瓶水。', { timeout: 15_000 });
  await expect(page.locator('.story-bubble')).toHaveAttribute('data-speaker', 'housekeeper');
  await evidence(page, 'TC-205', 3);
});

async function inSceneOf(page: import('@playwright/test').Page, p: { x: number; y: number } | undefined) {
  return inScene(page, p);
}
