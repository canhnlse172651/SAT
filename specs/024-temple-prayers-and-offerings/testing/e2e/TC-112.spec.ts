import { test } from '@playwright/test';
import { COURT_BAMBOO } from '../../../../packages/shared/src/temple';
import { HD, closeOpened, dragMapTo, evidence, guideTo, judged, newHv, openMap, openTemple, toScreen, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.1] [024:AC-4.1] TC-112 every bamboo culm stands on its grove\'s soil mound, on S26 and in "Sân chùa"', async ({ browser }) => {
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
  // 2. Mở S32, chụp gần mỗi khóm tre của "Sân chùa"
  await openTemple(page);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-112', 's32');
  for (const [i, c] of COURT_BAMBOO.entries()) {
    const q = await toScreen(page, c);
    const x = Math.max(0, Math.min(HD.width - 320, q.x - 160));
    const y = Math.max(0, Math.min(HD.height - 360, q.y - 300));
    await evidence(page, 'TC-112', `s32-${i + 1}`, { x, y, width: 320, height: 360 });
  }
  // QA run 2026-12-03-1105, screenshots TC-112-s26-* and TC-112-s32-* (DPR 2), judged by the QA agent
  judged('TC-112', {
    'S26: every grove of the forecourt grows from a soil mound, no culm foot outside it (on paving, grass or wall)': true,
    'S32 "Sân chùa": every grove grows from a soil mound, no culm foot outside it': true,
  });
});
