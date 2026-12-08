import { type Page, expect, test } from '@playwright/test';
import {
  CUSHIONS,
  HALL,
  POINTS,
  TEMPLE,
  cameraOf,
  closeOpened,
  evidence,
  judged,
  near,
  newHv,
  openMap,
  openTemple,
  panelButtons,
  panelLine,
  tapWorld,
  temple,
  templeItem,
  toScreen,
  waitStill,
} from './helpers';

test.afterEach(closeOpened);

/** What steps 1 and 2 read: S32 opened straight in the hall (V26-101). */
async function opening(page: Page) {
  await expect.poll(async () => (await temple(page)).you, { timeout: 30_000 }).not.toBeNull();
  await page.waitForTimeout(1500);
  const st = await temple(page);
  const cam = await cameraOf(page);
  return {
    area: st.area,
    you: st.you,
    camKind: cam?.kind ?? null,
    bar: (await page.locator('.temple-bar__area').innerText()).trim(),
    line: await panelLine(page),
    buttons: await panelButtons(page),
    enter: await page.getByRole('button', { name: 'Vào chánh điện' }).count(),
    leave: await page.getByRole('button', { name: 'Ra sân chùa' }).count(),
    veil: await page.locator('.temple-veil').count(),
  };
}
function expectOpening(o: Awaited<ReturnType<typeof opening>>, tag: string) {
  expect.soft(o.area, `${tag} data-area`).toBe('hall');
  expect.soft(o.camKind, `${tag} camera`).toBe('orthographic');
  expect.soft(o.bar, `${tag} top bar`).toBe('Chánh điện');
  expect.soft(o.you?.pose, `${tag} pose`).toBe('stand');
  expect.soft(near(o.you, POINTS.hallIn, 0.2), `${tag} just inside the hall door`).toBe(true);
  expect.soft(o.line, `${tag} panel line`).toBe('Chạm một bồ đoàn trống để ngồi xuống lạy Phật.');
  expect.soft(o.buttons, `${tag} panel buttons`).toEqual(['Ngồi vào bồ đoàn']);
  expect.soft(o.enter + o.leave, `${tag} no "Vào chánh điện" / "Ra sân chùa"`).toBe(0);
  expect.soft(o.veil, `${tag} no dimming veil`).toBe(0);
}
/** The chibi (feet and head) is inside the part of the stage the bottom panel does not cover. */
async function chibiOnStage(page: Page) {
  const h = (await page.locator('.temple-stage__host').boundingBox())!;
  const pb = (await page.locator('.temple-panel').boundingBox())!;
  const you = (await temple(page)).you!;
  const feet = await toScreen(page, you);
  const head = await toScreen(page, you, 2.32 * 0.72);
  const bottom = Math.min(h.y + h.height, pb.y);
  return {
    inside: feet.x >= h.x + 8 && feet.x <= h.x + h.width - 8 && head.y >= h.y && feet.y <= bottom,
    scale: feet.scale,
  };
}
/** The whole hall: its four floor corners are on the stage. */
async function wholeHall(page: Page) {
  const h = (await page.locator('.temple-stage__host').boundingBox())!;
  for (const c of [
    { x: HALL.x0, z: HALL.z0 },
    { x: HALL.x1, z: HALL.z1 },
    { x: HALL.x0, z: HALL.z1 },
    { x: HALL.x1, z: HALL.z0 },
  ]) {
    const q = await toScreen(page, c);
    if (q.x < h.x - 1 || q.x > h.x + h.width + 1 || q.y < h.y - 1 || q.y > h.y + h.height + 1) return false;
  }
  return true;
}
/** Between the 2nd and 3rd row of cushions, between two columns of cushions. */
const BETWEEN = { x: (CUSHIONS[8]!.x + CUSHIONS[9]!.x) / 2, z: (CUSHIONS[8]!.z + CUSHIONS[14]!.z) / 2 };

// V26-101 (2026-12-08): S32 opens straight inside the main hall; AC-4.8 (perspective court camera) dropped.
test('[024:AC-4.1] [024:AC-4.6] [024:NFR-11] TC-020 S32 opens straight in "Chánh điện"; the camera follows (1280×720, 360×640)', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  // 1. Mở S32 bằng đường dẫn trực tiếp
  await openTemple(page);
  const o1 = await opening(page);
  await evidence(page, 'TC-020', '1280-open');
  // 2. Mở S26, chạm "Chùa" (danh sách tương đương), chờ S32 mở
  await openMap(page);
  await templeItem(page).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`));
  const o2 = await opening(page);
  await evidence(page, 'TC-020', '1280-from-map');
  // 3. Chạm một điểm sàn giữa các hàng bồ đoàn, chờ nhân vật dừng
  await tapWorld(page, BETWEEN);
  await waitStill(page);
  await page.waitForTimeout(800);
  const s3 = { you: (await temple(page)).you, chibi: await chibiOnStage(page), whole: await wholeHall(page) };
  await evidence(page, 'TC-020', '1280-walked');
  // 4. Ở 360 × 640, mở lại S32; làm lại bước 3
  await page.setViewportSize({ width: 360, height: 640 });
  await openTemple(page);
  const o4 = await opening(page);
  const s4a = await chibiOnStage(page);
  await evidence(page, 'TC-020', '360-open');
  await tapWorld(page, BETWEEN);
  await waitStill(page);
  await page.waitForTimeout(800);
  const s4b = { you: (await temple(page)).you, chibi: await chibiOnStage(page) };
  await evidence(page, 'TC-020', '360-walked');
  console.log(JSON.stringify({ o1, o2, s3, o4, s4a, s4b }));
  expectOpening(o1, 'step 1');
  expectOpening(o2, 'step 2');
  expectOpening(o4, 'step 4');
  expect.soft(near(s3.you, BETWEEN, 0.6), 'step 3 reached the point between the rows').toBe(true);
  expect.soft(s3.whole, 'step 3 (1280): the whole hall is shown').toBe(true);
  expect.soft(s3.chibi.inside, 'step 3 (1280): the chibi is shown').toBe(true);
  expect.soft(s4a.scale, 'step 4 (360): ≥ 40 px per metre').toBeGreaterThanOrEqual(40 - 1e-3); // 1e-3: float rounding of the projected camera matrix (39.99996 = 40)
  expect.soft(s4a.inside, 'step 4 (360): chibi inside the uncovered stage').toBe(true);
  expect.soft(s4b.chibi.scale, 'step 4 walked (360): ≥ 40 px per metre').toBeGreaterThanOrEqual(40 - 1e-3); // 1e-3: float rounding of the projected camera matrix (39.99996 = 40)
  expect.soft(s4b.chibi.inside, 'step 4 walked (360): chibi inside the uncovered stage').toBe(true);
  // QA run 2026-12-08-1457, screenshots TC-020-1280-open, -1280-from-map, -1280-walked, -360-open, -360-walked (DPR 2)
  judged('TC-020', {
    'no courtyard view, no paifang seen from inside, no dimming: the picture is the hall from the start': true,
    "the HV's chibi (as worn) just inside the hall's door with its back to the viewer, facing the Buddha": true,
    'the features of the "Chánh điện" table: Buddha on the lotus, altar, merit box, 24 cushions': true,
  });
});
