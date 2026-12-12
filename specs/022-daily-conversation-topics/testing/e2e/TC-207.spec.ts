import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, inScene, newHv, openTopic, panelHead, playStage, stagesViaApi, watchInterlude } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.1] [022:AC-15.8] TC-207 interlude after stage 4: tray, night, lift down to the lobby, stage 5 at the desk', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // Precondition: stages 1 – 3 learnt; stage 4 learnt now.
  await stagesViaApi(page, 'khach-san', 3);
  await openTopic(page, 'khach-san');
  await playStage(page);
  // 1. Watch the interlude after stage 4.
  const frames = await watchInterlude(page, 'TC-207', 'i4');
  const ats = frames.map((f) => f.at);
  expect(ats, ats.join(',')).toContain('lift');
  await page.waitForTimeout(800);
  expect(await panelHead(page)).toContain('Chặng 5/5 · Trả phòng');
  // ends in the lobby: the desk in the scene, room 816 not
  expect(await inScene(page, (await anchors(page)).reception)).toBe(true);
  expect(await inScene(page, (await anchors(page))['meet:roomDoor'])).toBe(false);
  await expect(page.getByRole('button', { name: 'Nói chuyện với Lễ tân' })).toBeVisible();
  await evidence(page, 'TC-207', 1);
});
