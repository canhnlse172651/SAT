import { expect, test } from '@playwright/test';
import {
  CUSHIONS,
  HALL_X,
  HD,
  closeOpened,
  inHall,
  evidence,
  judged,
  nameLog,
  near,
  newHv,
  openTemple,
  pixelDiff,
  seesName,
  sitOn,
  tapWorld,
  temple,
  toScreen,
  waitStill,
  waitYou,
  walkTo,
  watchNames,
} from './helpers';

test.afterEach(closeOpened);

/** ms from `t0` until the other HV's name on `log` changed (position / visibility) for the first time after t0. */
const firstChange = (log: { t: number; name: string }[], name: string, t0: number) => {
  const e = log.find((x) => x.name === name && x.t >= t0);
  return e ? e.t - t0 : Infinity;
};

test('[024:AC-11.1] TC-072 two HVs in the hall: Hai sees Một kneeling with the name, Một\'s walk / sit / stand / bow within 500 ms, Hai walks through Một', async ({ browser }) => {
  test.setTimeout(240_000);
  // Học viên Một và Hai mở S32 ở hai ngữ cảnh (two different HVs of the seeded workspace)
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  await openTemple(mot.page);
  // 1. Một ngồi bồ đoàn (9) — S32 opens in the hall (V26-101)
  await inHall(mot.page);
  await sitOn(mot.page, 9);
  // 2. Hai mở S32 (vào thẳng chánh điện)
  await openTemple(hai.page);
  await inHall(hai.page);
  await hai.page.waitForTimeout(800);
  const seen = await seesName(hai.page, mot.name);
  console.log('Hai sees Một on opening S32:', seen);
  await evidence(hai.page, 'TC-072', 1);
  expect(seen, 'Hai thấy nhân vật của Một kèm Họ tên quỳ trên bồ đoàn 9').toBe(true);
  await watchNames(hai.page);
  await hai.page.waitForTimeout(600);

  // Một đứng dậy → Hai sees it ≤ 500 ms (the name drops from the kneeling to the standing head height)
  let t0 = Date.now();
  await mot.page.getByRole('button', { name: 'Đứng dậy' }).click();
  await hai.page.waitForTimeout(1500);
  const stand = firstChange(await nameLog(hai.page), mot.name, t0);
  // Một đi (tap a floor point of the aisle)
  const spot = { x: HALL_X, z: 5.0 };
  t0 = Date.now();
  await tapWorld(mot.page, spot);
  await hai.page.waitForTimeout(1500);
  const walk = firstChange(await nameLog(hai.page), mot.name, t0);
  await waitStill(mot.page);
  // Một ngồi (cushion 9 again)
  t0 = Date.now();
  await tapWorld(mot.page, CUSHIONS[9]!);
  await hai.page.waitForTimeout(1500);
  const sit = firstChange(await nameLog(hai.page), mot.name, t0);
  await waitYou(mot.page, (s) => s.you?.pose === 'kneel' && near(s.you, CUSHIONS[9]!, 0.15));
  await hai.page.waitForTimeout(800);
  await evidence(hai.page, 'TC-072', 2);
  // Một lạy (3 lạy): Hai's picture of Một changes — screenshots of Một's chibi on Hai's screen every ~80 ms
  const q = await toScreen(hai.page, CUSHIONS[9]!, 0.6);
  const r = q.scale * 1.4;
  const clip = { x: q.x - r, y: q.y - r * 1.4, width: r * 2, height: r * 2.2 };
  const before = await hai.page.screenshot({ clip });
  t0 = Date.now();
  await mot.page.getByRole('button', { name: 'Lạy Phật' }).click();
  let bow = Infinity;
  while (Date.now() - t0 < 3000) {
    const shot = await hai.page.screenshot({ clip });
    const at = Date.now();
    if ((await pixelDiff(hai.page, before, shot)).diff > 400) {
      bow = at - t0;
      await evidence(hai.page, 'TC-072', 'bow', clip);
      break;
    }
  }
  console.log('latency ms', JSON.stringify({ stand, walk, sit, bow }));

  // Hai walks through Một: Một stands in the aisle, Hai walks from one side of Một to the other on a straight line
  await mot.page.getByRole('button', { name: 'Đứng dậy' }).click();
  await waitYou(mot.page, (s) => s.you?.pose === 'stand');
  await walkTo(mot.page, { x: HALL_X, z: 5.0 }, 0.3);
  const m = (await temple(mot.page)).you!;
  await walkTo(hai.page, { x: m.x - 3, z: m.z }, 0.3);
  const track: { x: number; z: number }[] = [];
  await tapWorld(hai.page, { x: m.x + 3, z: m.z });
  for (let i = 0; i < 40; i++) {
    const s = await temple(hai.page);
    if (s.you) track.push(s.you);
    if (near(s.you, { x: m.x + 3, z: m.z }, 0.3)) break;
    await hai.page.waitForTimeout(100);
  }
  // distance from Một's point to Hai's walked line (segments between the ~100 ms samples)
  const seg = (a: { x: number; z: number }, b: { x: number; z: number }) => {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const l = dx * dx + dz * dz;
    const t = l ? Math.max(0, Math.min(1, ((m.x - a.x) * dx + (m.z - a.z) * dz) / l)) : 0;
    return Math.hypot(a.x + t * dx - m.x, a.z + t * dz - m.z);
  };
  const closest = Math.min(...track.slice(1).map((p, i) => seg(track[i]!, p)));
  console.log('Hai closest to Một (m)', closest.toFixed(2), 'off line', Math.max(...track.map((p) => Math.abs(p.z - m.z))).toFixed(2));
  await evidence(hai.page, 'TC-072', 3);

  expect(stand, 'đứng dậy ≤ 500 ms').toBeLessThanOrEqual(500);
  expect(walk, 'đi ≤ 500 ms').toBeLessThanOrEqual(500);
  expect(sit, 'ngồi ≤ 500 ms').toBeLessThanOrEqual(500);
  expect(bow, 'lạy ≤ 500 ms (upper bound incl. one screenshot)').toBeLessThanOrEqual(500);
  expect(closest, 'Hai đi xuyên qua nhân vật của Một').toBeLessThan(0.3);
  // QA run 2026-12-01-0429, screenshots TC-072-1 … 3
  judged('TC-072', {
    "Hai's hall shows Một's chibi (as worn) kneeling on cushion 9 with Một's Họ tên floating above": true,
  });
});
