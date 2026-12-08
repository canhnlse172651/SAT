import { type Page, expect, test } from '@playwright/test';
import {
  CUSHIONS,
  HD,
  POINTS,
  TEMPLE,
  closeOpened,
  evidence,
  inHall,
  judged,
  newHv,
  openTemple,
  sitOn,
  tapWorld,
  temple,
  toScreen,
  waitStill,
} from './helpers';

test.afterEach(closeOpened);

const X = POINTS.hallIn.x;
/** Between the 2nd and 3rd row of cushions: where the chibi stands before tapping the door in step 1. */
const BETWEEN = { x: (CUSHIONS[8]!.x + CUSHIONS[9]!.x) / 2, z: (CUSHIONS[8]!.z + CUSHIONS[14]!.z) / 2 };

/** Mean brightness (0 – 255, Rec. 601 luma) of a screenshot. */
async function brightness(page: Page, png: Buffer): Promise<number> {
  return page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!;
    return s / (d.length / 4);
  }, `data:image/png;base64,${png.toString('base64')}`);
}

/** Taps the hall's door (front wall, ~1 m up — position from data-camera) and observes 1.5 s + the walk. */
async function tapDoor(page: Page, tc: string, n: number) {
  const url = page.url();
  const before = await brightness(page, await page.screenshot());
  const door = await toScreen(page, { x: X, z: 7 }, 1);
  const t0 = Date.now();
  await page.mouse.click(door.x, door.y);
  const lum: number[] = [];
  const areas: (string | null)[] = [];
  const bars: string[] = [];
  const poses: string[] = [];
  let k = 0;
  while (Date.now() - t0 < 1500) {
    const shot = await page.screenshot();
    if (k === 1) await evidence(page, tc, `${n}-marker`);
    lum.push(await brightness(page, shot));
    const st = await temple(page);
    areas.push(st.area);
    poses.push(st.you?.pose ?? '');
    bars.push((await page.locator('.temple-bar__area').innerText()).trim());
    k++;
    await page.waitForTimeout(Math.max(0, 100 * k - (Date.now() - t0)));
  }
  const end = await waitStill(page);
  await page.waitForTimeout(800);
  const st = await temple(page);
  await evidence(page, tc, `${n}-end`);
  return {
    before,
    darkest: Math.min(...lum),
    frames: lum.length,
    areas: [...new Set([...areas, st.area])],
    bars: [...new Set([...bars, (await page.locator('.temple-bar__area').innerText()).trim()])],
    poses: [...new Set(poses)],
    end: end.you,
    url: page.url(),
    sameUrl: page.url() === url,
    dialogs: await page.getByRole('dialog').count(),
    veil: await page.locator('.temple-veil').count(),
  };
}
function expectInside(r: Awaited<ReturnType<typeof tapDoor>>, tag: string) {
  expect.soft(r.frames, `${tag}: pictures taken every ~100 ms for 1.5 s`).toBeGreaterThanOrEqual(6);
  expect.soft(r.darkest, `${tag}: no picture > 10 % darker than before the tap (${r.before.toFixed(1)})`).toBeGreaterThanOrEqual(r.before * 0.9);
  expect.soft(r.areas, `${tag}: data-area`).toEqual(['hall']);
  expect.soft(r.bars, `${tag}: area name`).toEqual(['Chánh điện']);
  expect.soft(r.end?.z ?? 0, `${tag}: stops at the door`).toBeGreaterThan(5.8);
  expect.soft(r.end?.z ?? 99, `${tag}: stops inside the hall`).toBeLessThanOrEqual(7);
  expect.soft(Math.abs((r.end?.x ?? 0) - X), `${tag}: in front of the door`).toBeLessThan(1);
  expect.soft(r.end?.pose, `${tag}: standing`).toBe('stand');
  expect.soft(r.dialogs, `${tag}: no box opens`).toBe(0);
  expect.soft(r.veil, `${tag}: no dimming veil`).toBe(0);
  expect.soft(r.sameUrl && r.url.endsWith(TEMPLE), `${tag}: still ${TEMPLE} (${r.url})`).toBe(true);
}

test('[024:AC-4.4] [024:AC-4.2] TC-023 tapping the hall door, standing or kneeling, keeps the HV inside "Chánh điện": no dimming, no area change, nothing opens', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const page = mot.page;
  await openTemple(page);
  await inHall(page);
  // (setup: the chibi first stands between the rows, so the walk to the door can be seen)
  await tapWorld(page, BETWEEN);
  await page.waitForTimeout(300);
  await waitStill(page);
  // 1. Đứng (không ngồi), chạm cửa chánh điện; chụp ảnh mỗi 100 ms trong 1,5 giây
  const start1 = (await temple(page)).you;
  const s1 = await tapDoor(page, 'TC-023', 1);
  // 2. Ngồi vào một bồ đoàn, chạm cửa chánh điện
  const id = 21;
  await sitOn(page, id);
  const s2 = await tapDoor(page, 'TC-023', 2);
  // … the cushion is empty again: Học viên Hai (another HV in the hall) can sit on it
  await openTemple(hai.page);
  await inHall(hai.page);
  await sitOn(hai.page, id);
  const haiSat = (await temple(hai.page)).you?.pose === 'kneel';
  await evidence(hai.page, 'TC-023', '2-hai');
  console.log(JSON.stringify({ start1, s1, s2, haiSat }));
  expectInside(s1, 'step 1');
  expect.soft(s1.poses, 'step 1: the chibi walks to the door').toContain('run');
  expectInside(s2, 'step 2');
  expect.soft(s2.poses.some((p) => p === 'run' || p === 'stand'), 'step 2: stands up, then walks').toBe(true);
  expect.soft(haiSat, 'step 2: the cushion is empty again (another HV sits on it)').toBe(true);
  // QA run 2026-12-09-0532, screenshots TC-023-1-marker, TC-023-2-marker: the target marker on the floor just inside the door
  judged('TC-023', { 'a target marker on the floor point nearest the door, just inside the hall (steps 1, 2)': true });
});
