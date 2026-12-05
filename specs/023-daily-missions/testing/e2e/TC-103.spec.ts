import { expect, test } from '@playwright/test';
import { OLD_IDS, TOPIC_STAGES, closeOpened, newHv, pastMidnight, resetClock, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.3] [023:AC-2.6] TC-103 120 sets (30 HVs × 4 days): topic / temple|lucky / run-1|quiz-1, never an id of the old pool', async ({ browser }) => {
  test.setTimeout(900_000);
  const pages = [];
  for (let i = 0; i < 30; i++) {
    const hv = await newHv(browser);
    await wallet(hv.page, 150, 0);
    pages.push(hv.page);
  }
  const sets: string[][] = [];
  try {
    for (let day = 0; day < 4; day++) {
      if (day > 0) {
        await pastMidnight(pages[0]!);
        for (const p of pages) await wallet(p, 150);
      }
      for (const p of pages) sets.push((await today(p)).missions.map((m: { id: string }) => m.id));
    }
  } finally {
    await resetClock(pages[0]!);
  }
  expect(sets).toHaveLength(120);
  const count = new Map<string, number>();
  for (const s of sets) {
    expect(s[0], s.join(',')).toMatch(/^topic@/);
    expect(Object.keys(TOPIC_STAGES), s.join(',')).toContain(s[0]!.slice(6));
    expect(['temple', 'lucky'], s.join(',')).toContain(s[1]);
    expect(['run-1', 'quiz-1'], s.join(',')).toContain(s[2]);
    for (const id of s) {
      expect(id).not.toMatch(OLD_IDS);
      count.set(id, (count.get(id) ?? 0) + 1);
    }
  }
  console.log(JSON.stringify(Object.fromEntries(count)));
});
