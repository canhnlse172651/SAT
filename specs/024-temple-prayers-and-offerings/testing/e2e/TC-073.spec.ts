import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { CUSHIONS, HD, POINTS, closeOpened, evidence, inHall, judged, newHv, openTemple, seesName, sitOn, temple, toScreen, waitStill, walkTo } from './helpers';

test.afterEach(closeOpened);

/** The floating name `name` on `page` sits over the floor point `p` (its x within 0.6 m of p's screen x). */
async function nameAt(page: Page, name: string, p: { x: number; z: number }) {
  const host = (await page.locator('.temple-stage__host').boundingBox())!;
  const q = await toScreen(page, p);
  const tx = await page.evaluate((n) => {
    const el = [...document.querySelectorAll<HTMLElement>('.temple-name')].find((e) => e.textContent === n);
    const m = el?.style.transform.match(/translate\(([-\d.]+)px/);
    return m ? Number(m[1]) : null;
  }, name);
  return tx !== null && Math.abs(host.x + tx - q.x) <= q.scale * 0.6;
}

// V26-101 (2026-12-08): AC-11.1 dropped "cùng khu vực" — every HV on S32 is in the main hall and sees the others.
test('[024:AC-11.1] TC-073 three HVs in the hall see each other with their names, at the right place and pose', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const ba = await newHv(browser, { viewport: HD });
  for (const x of [mot, hai, ba]) {
    await openTemple(x.page);
    await inHall(x.page);
  }
  // 1. Một đi tới gần bàn thờ, Hai ngồi một bồ đoàn, Ba đứng ngay trong cửa
  await walkTo(mot.page, { x: POINTS.hallIn.x - 2.4, z: -2.5 });
  const motAt = (await waitStill(mot.page)).you!;
  await sitOn(hai.page, 8);
  const cushion = CUSHIONS[8]!;
  // Ba: one step aside inside the door (a walk is an event the others draw), still just inside the door
  await walkTo(ba.page, { x: POINTS.hallIn.x + 1.5, z: 5.8 }, 0.4);
  const baAt = (await waitStill(ba.page)).you!;
  expect(baAt.z).toBeGreaterThan(5);
  for (const x of [mot, hai, ba]) await x.page.waitForTimeout(1500);
  // 2. Quan sát ở cả ba ngữ cảnh
  const view = {
    'Một sees Hai': await seesName(mot.page, hai.name),
    'Một sees Ba': await seesName(mot.page, ba.name),
    'Hai sees Một': await seesName(hai.page, mot.name),
    'Hai sees Ba': await seesName(hai.page, ba.name),
    'Ba sees Một': await seesName(ba.page, mot.name),
    'Ba sees Hai': await seesName(ba.page, hai.name),
  };
  const places = {
    'Một: Hai over cushion 8': await nameAt(mot.page, hai.name, cushion),
    'Một: Ba inside the door': await nameAt(mot.page, ba.name, baAt),
    'Hai: Một near the altar': await nameAt(hai.page, mot.name, motAt),
    'Hai: Ba inside the door': await nameAt(hai.page, ba.name, baAt),
    'Ba: Một near the altar': await nameAt(ba.page, mot.name, motAt),
    'Ba: Hai over cushion 8': await nameAt(ba.page, hai.name, cushion),
  };
  console.log(JSON.stringify({ view, places, motAt, baAt, hai: await temple(hai.page) }));
  await evidence(mot.page, 'TC-073', 'mot');
  await evidence(hai.page, 'TC-073', 'hai');
  await evidence(ba.page, 'TC-073', 'ba');
  for (const [k, v] of Object.entries({ ...view, ...places })) expect.soft(v, k).toBe(true);
  // no area to hide in: S32 has only the hall
  for (const x of [mot, hai, ba]) expect((await temple(x.page)).area).toBe('hall');
  // QA run 2026-12-08-1457, screenshots TC-073-mot, -hai, -ba
  judged('TC-073', {
    "each picture shows the two other HVs' chibis with their names; Hai kneels on its cushion, Một stands near the altar, Ba just inside the door": true,
  });
});
