import { expect, test } from '@playwright/test';
import { closeOpened, newHv, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.2] TC-006 12 new HVs (150 xu): each a valid set, ≥ 3 different sets, picked at the first GET', async ({ browser }) => {
  test.setTimeout(300_000);
  const sets: string[] = [];
  for (let i = 0; i < 12; i++) {
    const { page, ctx } = await newHv(browser);
    await wallet(page, 150, 0);
    const t = await today(page);
    const ids = t.missions.map((m: { id: string }) => m.id);
    expect(t.missions.map((m: { slot: string }) => m.slot)).toEqual(['easy', 'medium', 'hard']);
    expect(ids[0]).toMatch(/^topic@/);
    expect(['temple', 'lucky']).toContain(ids[1]);
    expect(['run-1', 'quiz-1']).toContain(ids[2]);
    // the same 3 at the next read (picked once, at the first GET)
    expect((await today(page)).missions.map((m: { id: string }) => m.id)).toEqual(ids);
    sets.push(ids.join(','));
    await ctx.close();
  }
  console.log(sets.join('\n'));
  expect(new Set(sets).size).toBeGreaterThanOrEqual(3);
});
