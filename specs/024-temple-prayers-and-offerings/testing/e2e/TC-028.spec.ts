import { expect, test } from '@playwright/test';
import { HALL_COLUMNS, HALL_X, HD, POINTS, closeOpened, enterHall, evidence, newHv, openTemple, temple, toScreen, waitStill, walkTo } from './helpers';

test.afterEach(closeOpened);

/** The altar platform and the merit box (packages/shared temple.ts). */
const onAltar = (p: { x: number; z: number }) => p.x > HALL_X - 3.6 && p.x < HALL_X + 3.6 && p.z < -3.6;
const inMeritBox = (p: { x: number; z: number }) => Math.abs(p.x - POINTS.meritBox.x) < 0.6 && Math.abs(p.z - POINTS.meritBox.z) < 0.3;

test('[024:AC-5.2] TC-028 tapping the Buddha, altar, merit box or a column opens nothing; the chibi stops on the nearest floor in front', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await enterHall(page);
  const targets = [
    { name: 'Buddha', p: POINTS.buddha, y: 2.6 },
    { name: 'altar', p: POINTS.altar, y: 0.9 },
    { name: 'merit box', p: POINTS.meritBox, y: 0.5 },
    { name: 'column', p: HALL_COLUMNS[1]!, y: 2.0 },
  ];
  for (const t of targets) {
    // stand in the middle aisle first
    await walkTo(page, { x: HALL_X, z: 4.6 }, 0.7);
    const q = await toScreen(page, t.p, t.y);
    await page.mouse.click(q.x, q.y);
    // sample the walk
    const pts: { x: number; z: number }[] = [];
    for (let i = 0; i < 30; i++) {
      const s = await temple(page);
      if (s.you) pts.push(s.you);
      await page.waitForTimeout(120);
    }
    const s = await waitStill(page);
    pts.push(s.you!);
    console.log(t.name, '→', JSON.stringify(s.you));
    await evidence(page, 'TC-028', t.name.replace(' ', '-'));
    // nothing opens: no dialog, same screen and area
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(s.area).toBe('hall');
    await expect(page).toHaveURL(/\/giai-tri\/chua$/);
    // never on / behind the altar or the statue's platform, never inside the merit box
    expect.soft(pts.some(onAltar), `${t.name}: on / behind the altar or the statue platform`).toBe(false);
    expect.soft(s.you!.z < POINTS.altar.z && Math.abs(s.you!.x - HALL_X) < 4.5, `${t.name}: stands behind the altar (beside the statue)`).toBe(false);
    expect.soft(pts.some(inMeritBox), `${t.name}: in the merit box`).toBe(false);
    // the nearest floor point in front of what was tapped
    expect.soft(s.you!.z, `${t.name}: in front`).toBeGreaterThan(t.p.z);
    expect.soft(Math.hypot(s.you!.x - t.p.x, s.you!.z - t.p.z), `${t.name}: close`).toBeLessThan(t.name === 'Buddha' ? 2.8 : 1.6);
  }
});
