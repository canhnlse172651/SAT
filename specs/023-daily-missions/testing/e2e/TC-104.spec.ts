import { expect, test } from '@playwright/test';
import { missionsUnitTests } from './helpers';

test('[023:NFR-5] [023:AC-2.7] [023:AC-2.8] TC-104 1 800 dealt days: rounds of 9 different topics, no repeat 2 days running; 3 000 days: no activity / game 3 days in a row, 40 – 60 %', () => {
  test.setTimeout(300_000);
  const { status, out, lines } = missionsUnitTests();
  const deck = lines.filter((l) => l.includes('[023:NFR-5] V26-89: the topics are dealt like a deck'));
  const row3 = lines.filter((l) => l.includes('[023:NFR-5] V26-89: the activity and the game never come 3 days in a row'));
  console.log([...deck, ...row3].join('\n'));
  expect(status, out.slice(-3000)).toBe(0);
  expect(deck.length, 'test "the topics are dealt like a deck" ran').toBeGreaterThan(0);
  expect(row3.length, 'test "never come 3 days in a row" ran').toBeGreaterThan(0);
  for (const l of [...deck, ...row3]) expect(l, l).toMatch(/✓|√/);
});
