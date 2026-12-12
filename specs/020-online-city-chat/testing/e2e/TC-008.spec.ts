import { expect, test } from '@playwright/test';
import { city, closeOpened, dist, evidence, guideTo, openCity, player, state, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.8] TC-008 A walks through B on its 019 route (no detour, no push); B does not move', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  // B stands at the "Quảng trường" point; A starts at the "Cửa hàng" door
  await guideTo(b!.page, 'Công viên', 'Quảng trường');
  await waitWalk(b!.page).catch(() => undefined);
  await guideTo(a!.page, 'Cửa hàng');
  await waitWalk(a!.page);
  const bAt = (await state(b!.page)).own;
  // A walks to the same "Quảng trường" point (B's spot), then on to "Chòi nghỉ mát"
  const samples: any[] = [];
  await guideTo(a!.page, 'Công viên', 'Quảng trường');
  for (let k = 0; k < 600; k++) {
    const v = await village(a!.page);
    samples.push({ ...v.player, b: await player(a!.page, b!.id) });
    if (k > 10 && !v.player.walking) break;
    await a!.page.waitForTimeout(100);
  }
  const closest = Math.min(...samples.map((s) => dist(s, bAt)));
  expect(closest, "A reaches B's spot (walks into B, no detour)").toBeLessThanOrEqual(0.83);
  await guideTo(a!.page, 'Công viên', 'Chòi nghỉ mát');
  await waitWalk(a!.page);
  // B never moved (own and on A)
  expect(dist((await state(b!.page)).own, bAt)).toBeLessThan(0.05);
  for (const s of samples) if (s.b) expect(dist(s.b, bAt)).toBeLessThan(0.05);
  await evidence(a!.page, 'TC-008', 1);
});
