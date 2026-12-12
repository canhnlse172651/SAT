import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { HALL_X, HD, POINTS, closeOpened, dragMapTo, evidence, guideTo, inHall, newHv, openMap, openTemple, pixelDiff, toScreen, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

type Clip = { x: number; y: number; width: number; height: number };
/** A clip of `w` × `h` page px centred on (x, y), kept inside the window under the top bar. */
const around = (page: Page, x: number, y: number, w: number, h: number): Clip => {
  const vp = page.viewportSize()!;
  const x0 = Math.max(0, Math.min(vp.width - w, x - w / 2));
  const y0 = Math.max(64, Math.min(vp.height - h, y - h / 2));
  return { x: x0, y: y0, width: Math.min(w, vp.width - x0), height: Math.min(h, vp.height - y0) };
};
/** Changed pixels of `clip` between two pictures 2 s apart (both saved as evidence). */
async function twoShots(page: Page, clip: Clip, tag: string) {
  const a = await page.screenshot({ clip });
  await page.waitForTimeout(2000);
  const b = await page.screenshot({ clip });
  await evidence(page, 'TC-123', `${tag}-a`, clip);
  return (await pixelDiff(page, a, b, 16)).diff;
}

// V26-102 (2026-12-08): the bamboo groves stand still on S26 and S32, other decorative motion keeps running.
test('[024:AC-2.1] [024:AC-5.1] [024:AC-15.7] TC-123 without reduced motion: the bamboo stands still on S26 and S32, the lanterns / smoke / candles still move', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: HD });
  // 1. Mở S26, "Chỉ đường" → "Chùa", chờ tới nơi, phóng to hết cỡ
  await openMap(page);
  await guideTo(page, 'Chùa');
  await waitWalk(page, 60_000);
  const zin = page.getByRole('button', { name: 'Phóng to' });
  for (let i = 0; i < 12 && (await zin.isEnabled()); i++) {
    await zin.click();
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(1000);
  const s26: Record<string, number> = {};
  for (let i = 1; i <= 4; i++) {
    const at = async (): Promise<[number, number]> => {
      const p = (await village(page)).parts.temple[`bamboo${i}`];
      return [p[0], p[1]];
    };
    await dragMapTo(page, at);
    await page.waitForTimeout(1500);
    const [x, y] = await at();
    s26[`bamboo${i}`] = await twoShots(page, around(page, x, y - 80, 220, 260), `s26-bamboo${i}`);
  }
  for (const k of ['lantern1', 'lantern2']) {
    const at = async (): Promise<[number, number]> => {
      const p = (await village(page)).parts.temple[k];
      return [p[0], p[1]];
    };
    await dragMapTo(page, at);
    await page.waitForTimeout(1500);
    const [x, y] = await at();
    s26[k] = await twoShots(page, around(page, x, y, 120, 120), `s26-${k}`);
  }
  // 2. Mở S32, hai ảnh cách 2 giây của một bên chánh điện (3 khóm tre) và của bàn thờ / lư hương
  await openTemple(page);
  await inHall(page);
  await page.waitForTimeout(2000);
  const groves = [
    { x: HALL_X - 12.6, z: -4.6 },
    { x: HALL_X - 12.4, z: 2.4 },
    { x: HALL_X - 16.8, z: -1.2 },
  ];
  const s32: Record<string, number> = {};
  for (const [i, g] of groves.entries()) {
    const q = await toScreen(page, g, 2);
    s32[`bamboo${i + 1}`] = await twoShots(page, around(page, q.x, q.y, 160, 240), `s32-bamboo${i + 1}`);
  }
  const altar = await toScreen(page, POINTS.altar, 1.2);
  s32['altar'] = await twoShots(page, around(page, altar.x, altar.y, 660, 340), 's32-altar');
  console.log(JSON.stringify({ s26, s32 }));
  for (let i = 1; i <= 4; i++) expect.soft(s26[`bamboo${i}`], `S26 bamboo grove ${i} identical in both pictures`).toBeLessThanOrEqual(30);
  expect.soft(Math.max(s26['lantern1']!, s26['lantern2']!), 'S26 the gate lanterns still sway').toBeGreaterThan(10);
  for (let i = 1; i <= 3; i++) expect.soft(s32[`bamboo${i}`], `S32 bamboo grove ${i} identical in both pictures`).toBeLessThanOrEqual(30);
  expect.soft(s32['altar'], 'S32 smoke / lanterns / candles differ between the pictures').toBeGreaterThan(30);
});
