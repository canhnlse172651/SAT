import { expect, test } from '@playwright/test';
import { missionsUnitTests } from './helpers';

test('[023:NFR-5] [023:AC-2.2] [023:AC-2.3] TC-084 simulated picks: one mission per slot every day; < 100 xu no lucky, < 10 xu temple-pray, no quiz → run-1; no old ids', () => {
  test.setTimeout(300_000);
  const { status, out, lines } = missionsUnitTests();
  const slots = lines.filter((l) => l.includes('[023:AC-2.1] V26-89: 3 slots'));
  const picks = lines.filter((l) => l.includes('[023:AC-2.2] V26-89: a topic, an activity, a game'));
  console.log([...slots, ...picks].join('\n'));
  expect(status, out.slice(-3000)).toBe(0);
  expect(slots.length, 'test "3 slots …" ran').toBeGreaterThan(0);
  expect(picks.length, 'test "a topic, an activity, a game …" ran').toBeGreaterThan(0);
  for (const l of [...slots, ...picks]) expect(l, l).toMatch(/✓|√/);
});
