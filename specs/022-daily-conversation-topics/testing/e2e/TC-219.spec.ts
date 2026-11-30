import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, anchors, closeOpened, evidence, inScene, newHv, openTopic, playStage, watchInterlude } from './helpers';

test.afterEach(closeOpened);

for (const [vp, tag] of [[DESKTOP, 'desktop'], [PHONE, 'phone']] as const)
  test(`[022:AC-15.8] TC-219 hotel: only the area the chibi is in fills the scene (${tag})`, async ({ browser }) => {
    test.setTimeout(240_000);
    const { page } = await newHv(browser, { viewport: vp });
    // 1. S31 Khách sạn in the lobby: only the lobby.
    await openTopic(page, 'khach-san');
    await page.waitForTimeout(1500);
    const lobby = await anchors(page);
    // expected result 1 names only "only the lobby (room 816 not seen)"; at 390 px the camera follows the HV (AC-15.5), so
    // the lobby is checked by its entrance and desk, the far lift may be outside the window
    for (const m of ['meet:door', 'meet:desk']) expect(await inScene(page, lobby[m]), `${m} in the scene`).toBe(true);
    for (const m of ['meet:roomDoor', 'meet:phone']) expect(await inScene(page, lobby[m]), `${m} not in the scene`).toBe(false);
    await evidence(page, 'TC-219', `1-${tag}`);
    // 2. On to stage 2: only the corridor + room 816, every meeting point of the area in the scene.
    await playStage(page);
    await watchInterlude(page);
    await page.waitForTimeout(1000);
    const room = await anchors(page);
    for (const m of ['meet:roomDoor', 'meet:phone']) expect(await inScene(page, room[m]), `${m} in the scene`).toBe(true);
    for (const m of ['meet:door', 'meet:desk', 'meet:lift']) expect(await inScene(page, room[m]), `${m} not in the scene`).toBe(false);
    await evidence(page, 'TC-219', `2-${tag}`);
    // 3. In room 816 tap where the reception desk was in the lobby: the chibi stays on the floor of the room area.
    const box = (await page.locator('.story-stage').boundingBox())!;
    await page.mouse.click(box.x + lobby['meet:desk'].x, box.y + lobby['meet:desk'].y);
    await page.waitForTimeout(3000);
    const after = await anchors(page);
    expect(await inScene(page, after.you), 'chibi still in the room area').toBe(true);
    expect(await inScene(page, after['meet:desk']), 'lobby not shown').toBe(false);
    await evidence(page, 'TC-219', `3-${tag}`);
  });
