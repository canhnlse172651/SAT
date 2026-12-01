import { expect, test } from '@playwright/test';
import { HD, POINTS, closeOpened, enterHall, evidence, newHv, openTemple, pixelDiff, temple, toScreen } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-5.3] TC-029 standing in "Chánh điện" for 10 s: the chibi only stands still', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  await openTemple(page);
  await enterHall(page);
  await page.waitForTimeout(500);
  // 1. Quan sát nhân vật: a picture of the chibi every 2 s for 10 s
  const feet = await toScreen(page, POINTS.hallIn);
  const clip = { x: feet.x - 50, y: feet.y - 95, width: 100, height: 110 };
  const shots: Buffer[] = [];
  const poses = new Set<string>();
  for (let i = 0; i <= 5; i++) {
    shots.push(await page.screenshot({ clip }));
    await evidence(page, 'TC-029', `t${i * 2}`, clip);
    poses.add((await temple(page)).you!.pose);
    if (i < 5) await page.waitForTimeout(2000);
  }
  await evidence(page, 'TC-029', 1, clip);
  expect([...poses]).toEqual(['stand']);
  const st = (await temple(page)).you!;
  expect([st.x, st.z]).toEqual([POINTS.hallIn.x, POINTS.hallIn.z]);
  // the same picture every time — no waving, jumping or turning (a waved arm, a jump or a turn changes thousands of
  // pixels; a faint breathing of the figure stays under 1 % of the clip)
  for (let i = 1; i < shots.length; i++) {
    const d = await pixelDiff(page, shots[0]!, shots[i]!);
    console.log(`picture ${i * 2} s: ${d.diff} / ${d.total} pixels differ`);
    expect(d.diff / d.total, `picture ${i * 2} s vs 0 s`).toBeLessThan(0.01);
  }
});
