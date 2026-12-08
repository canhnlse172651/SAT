/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, centreOn, closeOpened, evidence, mapBox, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

// moving decorations (V26-84): conv2 revolving door, conv3 striped awnings of the market / kiosk, conv4 milk-tea cup;
// conv1 restaurant lanterns and the 3 planes always stand still. `[data-village].parts` reports the parts' places only
// (2026-12-05: they never change, even at full speed — a turning part keeps its place), so each moving part is
// compared on two pictures taken 2 s apart; a control at full speed shows which motions a picture can see (2026-12-08).
const MOVING = ['conv2', 'conv3', 'conv4'];

/** Two pictures 2 s apart of each moving part (revolving door, striped canopy, giant cup): unchanged? */
async function partShots(page: Page) {
  const out: Record<string, boolean> = {};
  for (const [id, part] of [['conv2', 'revolvingDoor'], ['conv3', 'canopyL'], ['conv4', 'cup']] as const) {
    const d = (await village(page)).doors[id] as [number, number];
    await zoomTo(page, 0.5);
    await centreOn(page, d[0], d[1]);
    await zoomTo(page, 1);
    await centreOn(page, d[0], d[1]);
    await page.waitForTimeout(1500);
    const p = (await village(page)).parts?.[id]?.[part] as [number, number] | undefined;
    const box = await mapBox(page);
    expect(p, `${id}.${part} reported`).toBeTruthy();
    const x = Math.max(box.x, Math.min(box.x + box.width - 160, box.x + p![0] - 80));
    const y = Math.max(box.y, Math.min(box.y + box.height - 160, box.y + p![1] - 80));
    const clip = { x, y, width: 160, height: 160 };
    const a = await page.screenshot({ clip });
    await page.waitForTimeout(2000);
    const b = await page.screenshot({ clip });
    out[part] = a.equals(b);
  }
  return out;
}

async function openKhachSan(page: Page, tag: string) {
  const name = page.locator('.village-label[data-item="conv2"]');
  await name.focus();
  await page.waitForTimeout(500);
  await name.click();
  await expect(page).toHaveURL(/\/giai-tri\/giao-tiep\/khach-san$/, { timeout: 120_000 });
  await expect(page.locator('[data-screen="S31"]')).toBeVisible({ timeout: 60_000 });
  await evidence(page, 'TC-153', tag);
}

test('[022:AC-22.5] TC-153 reduced motion: decorations stand still; a slow device keeps them moving (no low-fps still mode)', async ({ browser }) => {
  test.setTimeout(1_200_000);
  // lần 1: prefers-reduced-motion
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openMap3d(page);
  const a = await village(page);
  await page.waitForTimeout(2000);
  const b = await village(page);
  expect(a.motion, 'reduced: motion = 0 at once').toBe(0);
  expect(b.motion, 'reduced: motion = 0 after 2 s').toBe(0);
  for (const id of [...MOVING, 'conv1']) expect(b.parts?.[id], `reduced: ${id} same place after 2 s`).toEqual(a.parts?.[id]);
  expect(b.plane).toEqual(a.plane);
  const r = await partShots(page);
  await evidence(page, 'TC-153', 'reduced-parts');
  console.log('[TC-153] reduced', 'motion', a.motion, b.motion, 'pictures unchanged', JSON.stringify(r));
  for (const [part, same] of Object.entries(r)) expect(same, `reduced: ${part} stands still (same picture after 2 s)`).toBe(true);
  await openKhachSan(page, 'reduced');

  // lần 2: no reduced motion, CPU 20× slower
  const slow = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(slow.page);
  // control at full speed (no reduced motion, no throttling): which parts' motion shows in two pictures 2 s apart
  const control = await partShots(slow.page);
  const cdp = await slow.page.context().newCDPSession(slow.page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });
  await slow.page.waitForTimeout(6000);
  const c = await village(slow.page);
  await slow.page.waitForTimeout(2000);
  const d = await village(slow.page);
  const s = await partShots(slow.page);
  await evidence(slow.page, 'TC-153', 'slow-parts');
  console.log('[TC-153] slow', 'scene', c.scene, d.scene, 'motion', c.motion, d.motion, 'pictures unchanged', JSON.stringify(s), 'control (full speed)', JSON.stringify(control));
  expect(d.motion, 'slow: motion > 0').toBeGreaterThan(0);
  expect(d.scene, 'slow: not stopped for a low frame rate').not.toBe('still');
  // every part whose motion shows in a picture at full speed (control) must still move on the slow device
  for (const [part, same] of Object.entries(control)) if (!same) expect(s[part], `slow: ${part} keeps moving (pictures differ after 2 s)`).toBe(false);
  expect(Object.values(control).some((same) => !same), 'control: some decoration motion is visible in the pictures').toBe(true);
  await openKhachSan(slow.page, 'slow');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => undefined);
});
