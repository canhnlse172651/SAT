import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { call, closeOpened, newHv, preset, today } from './helpers';

test.afterEach(closeOpened);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');

test('[023:NFR-6] TC-085 refused: unfinished claims, early bonus, unknown fields, foreign / over-target events, 024 / 021 / 018 events from the device', async ({ browser }) => {
  const { page } = await newHv(browser);
  // hv1 in the test case: a new HV of the same workspace so earlier runs do not change the day
  const t = await preset(page, ['bridge', 'temple', 'run-1'], [1, 0, 0]);
  // 1. a mission not done
  let r = await call(page, 'POST', '/api/missions/claims', { day: t.day, slot: 'medium' });
  expect(r.status).toBe(409);
  expect(r.body.error.code).toBe('MISSION_NOT_DONE');
  // 2. the bonus with fewer than 3 done
  r = await call(page, 'POST', '/api/missions/claims', { day: t.day, slot: 'bonus' });
  expect(r.status).toBe(409);
  expect(r.body.error.code).toBe('MISSION_NOT_DONE');
  // 3. unknown fields
  for (const extra of [{ xu: 9999 }, { progress: 2 }]) {
    r = await call(page, 'POST', '/api/missions/claims', { day: t.day, slot: 'easy', ...extra });
    expect(r.status, JSON.stringify(extra)).toBe(400);
  }
  // 4. a place not of the day (gazebo), beyond the target (bridge again), an unknown item
  const before = JSON.stringify((await today(page)).missions);
  expect((await call(page, 'POST', '/api/missions/events', { kind: 'place', place: 'gazebo' })).status).toBeLessThan(300);
  expect((await call(page, 'POST', '/api/missions/events', { kind: 'place', place: 'bridge' })).status).toBeLessThan(300);
  expect((await call(page, 'POST', '/api/missions/events', { kind: 'tryOn', itemId: 'hat:cap' })).status).toBeLessThan(300);
  expect(JSON.stringify((await today(page)).missions)).toBe(before);
  r = await call(page, 'POST', '/api/missions/events', { kind: 'tryOn', itemId: 'khong-co-mon-nay' });
  expect(r.status).toBe(400);
  // 5. the device cannot report 024 / 021 / 018 activities
  for (const kind of ['prayer', 'offering', 'lucky', 'quizRound']) {
    r = await call(page, 'POST', '/api/missions/events', { kind });
    expect(r.status, kind).toBe(400);
  }
  expect(JSON.stringify((await today(page)).missions)).toBe(before);
  // 6. POST /api/dev/missions only exists with devHelpers (NODE_ENV development / test) — production cannot be started
  // here (ADR-0008 guard), so the wiring is read: the dev controller is registered only when devHelpers is true.
  const mod = readFileSync(join(ROOT, 'apps/api/src/modules/missions/missions.module.ts'), 'utf8');
  expect(mod).toContain('...(options.devHelpers ? [MissionsDevController] : [])');
  const app = readFileSync(join(ROOT, 'apps/api/src/app.module.ts'), 'utf8');
  expect(app).toContain('MissionsModule.forRoot({ devHelpers })');
  expect(app).toContain("const devHelpers = config.NODE_ENV === 'development' || config.NODE_ENV === 'test';");
});
