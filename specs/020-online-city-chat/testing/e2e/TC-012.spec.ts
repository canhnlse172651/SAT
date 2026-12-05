import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, guideTo, openCity, player, waitWalk } from './helpers';

test.afterEach(closeOpened);

// The drawn position is read from the body point on screen (`players[].sx, sy`, projected by the scene) — the
// `x`, `z`, `walking` fields of `[data-city]` are the position along the walk path whatever the motion setting.
test('[020:AC-2.4] TC-012 with reduced motion on A, B walking far is drawn straight at the goal, no walking', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', ''], [{ reducedMotion: true }, {}]);
  await openCity(a!.page);
  await openCity(b!.page);
  // B chooses a goal that A sees on screen (the gazebo, ~10 m from the plaza)
  await guideTo(b!.page, 'Công viên', 'Chòi nghỉ mát');
  await expect.poll(async () => {
    const p = await player(a!.page, b!.id);
    return p && (p.x !== 0 || p.z !== 2.5);
  }, { timeout: 3000, intervals: [50] }).toBe(true);
  await a!.page.waitForTimeout(300);
  const early = await player(a!.page, b!.id);
  await evidence(a!.page, 'TC-012', 1);
  await waitWalk(b!.page, 60_000);
  await a!.page.waitForTimeout(500);
  const end = await player(a!.page, b!.id);
  console.log('TC-012', JSON.stringify(early), JSON.stringify(end));
  expect(early.sx, 'B drawn on screen').not.toBeNull();
  expect(Math.hypot(early.sx - end.sx, early.sy - end.sy), 'B drawn at the goal right after the move').toBeLessThanOrEqual(4);
});
