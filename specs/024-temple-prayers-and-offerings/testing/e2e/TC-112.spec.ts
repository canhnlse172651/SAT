import { test } from '@playwright/test';
import { HALL_X, HD, closeOpened, dragMapTo, evidence, guideTo, inHall, judged, newHv, openMap, openTemple, toScreen, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

/** The 3 bamboo groves on each side of the main hall (apps/web/src/features/temple/temple-art.ts HALL_SIDE_BAMBOO) — read-only copy. */
const HALL_SIDE_BAMBOO = [-1, 1].flatMap((s) => [
  { x: HALL_X + s * 12.6, z: -4.6 },
  { x: HALL_X + s * 12.4, z: 2.4 },
  { x: HALL_X + s * 16.8, z: -1.2 },
]);

// V26-101 (2026-12-08): S32 has no courtyard — its groves are those of the grounds on both sides of the hall.
test('[024:AC-2.1] [024:AC-5.1] TC-112 every bamboo culm stands on its grove soil mound, on S26 and in the grounds beside the hall of S32', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  // 1. Mở S26, "Chỉ đường" → "Chùa", chờ tới nơi, phóng to hết cỡ
  await openMap(page);
  await guideTo(page, 'Chùa');
  await waitWalk(page, 60_000);
  const zin = page.getByRole('button', { name: 'Phóng to' });
  for (let i = 0; i < 12 && (await zin.isEnabled()); i++) {
    await zin.click();
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1000);
  // close-ups of each grove of the forecourt (parts bamboo1 … bamboo4)
  for (let i = 1; i <= 4; i++) {
    const at = async (): Promise<[number, number]> => {
      const p = (await village(page)).parts.temple[`bamboo${i}`];
      return [p[0], p[1]];
    };
    await dragMapTo(page, at);
    await page.waitForTimeout(800);
    const [x, y] = await at();
    await evidence(page, 'TC-112', `s26-${i}`, { x: Math.max(0, x - 220), y: Math.max(0, y - 300), width: 440, height: Math.min(420, HD.height - Math.max(0, y - 300)) });
  }
  // the end of "Đường lên chùa" at the gate
  await dragMapTo(page, async () => {
    const p = (await village(page)).parts.temple.gate;
    return [p[0], p[1] + 120];
  });
  await evidence(page, 'TC-112', 's26-road');
  // 2. Mở S32, chụp gần mỗi khóm tre ở khuôn viên hai bên chánh điện (3 khóm mỗi bên)
  await openTemple(page);
  await inHall(page);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-112', 's32');
  for (const [i, c] of HALL_SIDE_BAMBOO.entries()) {
    const q = await toScreen(page, c);
    const x = Math.max(0, Math.min(HD.width - 260, q.x - 130));
    const y = Math.max(0, Math.min(HD.height - 300, q.y - 230));
    await evidence(page, 'TC-112', `s32-${i + 1}`, { x, y, width: 260, height: 300 });
  }
  // QA run 2026-12-08-1457, screenshots TC-112-s26-* and TC-112-s32-* (DPR 2), judged by the QA agent
  judged('TC-112', {
    'S26: every grove of the forecourt grows from a soil mound, no culm foot outside it (on paving, grass or wall)': true,
    'S32 grounds beside the hall: every grove grows from a soil mound, no culm foot outside it': true,
  });
});
