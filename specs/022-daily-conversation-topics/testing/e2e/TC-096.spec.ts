/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, anchors, closeOpened, evidence, inScene, newHv, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.5] TC-096 no drag / wheel / pinch camera; whole room from 1024 px; on phones the view follows the HV', async ({ browser }) => {
  test.setTimeout(240_000);
  const d = await newHv(browser, { viewport: DESKTOP });
  await d.page.goto('/giai-tri/nha-hang');
  await waitPhase(d.page, ['await']);
  await d.page.waitForTimeout(1500);
  const box = (await d.page.locator('.story-stage').boundingBox())!;
  const meets = async () => Object.fromEntries(Object.entries(await anchors(d.page)).filter(([k]) => k.startsWith('meet:')).map(([k, v]: [string, any]) => [k, [Math.round(v.x), Math.round(v.y)]]));
  const m0 = await meets();
  for (const k of Object.keys(m0)) expect(await inScene(d.page, (await anchors(d.page))[k]), `${k} visible`).toBe(true);
  for (const w of ['you', 'friend', 'waiter', 'chef', 'cashier']) expect(await inScene(d.page, (await anchors(d.page))[w]), `${w} visible`).toBe(true);
  // drag
  await d.page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
  await d.page.mouse.down();
  await d.page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3, { steps: 10 });
  await d.page.mouse.up();
  await d.page.mouse.wheel(0, -600);
  await d.page.waitForTimeout(800);
  // pinch: two touch points moving apart (CDP)
  const cdp = await d.ctx.newCDPSession(d.page);
  const c = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x - 20, y: c.y }, { x: c.x + 20, y: c.y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c.x - 120, y: c.y }, { x: c.x + 120, y: c.y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await d.page.waitForTimeout(800);
  expect(await meets(), 'the camera did not move').toEqual(m0);
  await evidence(d.page, 'TC-096', 1280);
  // phone: the view follows the HV, keeps the HV, the speaker and the bubble in the scene
  const p = await newHv(browser, { viewport: PHONE });
  await stagesViaApi(p.page, 'nha-hang', 2);
  await p.page.goto('/giai-tri/nha-hang');
  await waitPhase(p.page, ['await']);
  await p.page.getByRole('button', { name: 'Nói chuyện với Đầu bếp' }).click();
  for (let i = 0; i < 80; i++) {
    const st = await story(p.page);
    expect(await inScene(p.page, (await anchors(p.page)).you), `walk ${i}: HV in view`).toBe(true);
    if (st.phase === 'stage') break;
    await p.page.waitForTimeout(150);
  }
  await waitPhase(p.page, ['stage']);
  for (let i = 0; i < 6; i++) {
    const a = await anchors(p.page);
    expect(await inScene(p.page, a.you), 'HV in view').toBe(true);
    expect(await inScene(p.page, a.chef), 'chef in view').toBe(true);
    const bb = await p.page.locator('.story-bubble').boundingBox();
    const sb = (await p.page.locator('.story-stage').boundingBox())!;
    if (bb) {
      expect(bb.x).toBeGreaterThanOrEqual(sb.x - 1);
      expect(bb.x + bb.width).toBeLessThanOrEqual(sb.x + sb.width + 1);
    }
    await p.page.waitForTimeout(700);
  }
  await evidence(p.page, 'TC-096', 390);
});
