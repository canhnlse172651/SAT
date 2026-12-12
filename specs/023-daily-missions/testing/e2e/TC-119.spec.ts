import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

// NFR-11 (V26-99) budgets of S26. QA 2026-12-08: the perf harness (`node .sdd/scripts/sdd.mjs run perf`) was NOT run (a
// shared machine, parallel QA runs); this script checks the S26 rows of the last harness runs of the V26-99 work against
// the test case's budgets: docs/perf/runs/2026-12-05-1443-mid and docs/perf/runs/2026-12-05-1451-low. Re-point RUNS at a
// fresh `mid` / `low` run to re-judge.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const RUNS = { mid: 'docs/perf/runs/2026-12-05-1443-mid', low: 'docs/perf/runs/2026-12-05-1451-low' } as const;

const BUDGETS: Record<keyof typeof RUNS, Record<string, { min?: number; max?: number }>> = {
  mid: { fpsMean: { min: 55 }, fpsP5: { min: 45 }, jank100: { max: 0 }, longTaskMax: { max: 200 }, readyMs: { max: 3000 }, backMs: { max: 500 }, heapGrowthMB: { max: 2 }, contextRecovered: { min: 1 } },
  low: { fpsMean: { min: 30 }, fpsP5: { min: 25 }, jank100: { max: 1 }, longTaskMax: { max: 300 }, readyMs: { max: 5000 }, backMs: { max: 1000 } },
};

for (const profile of ['mid', 'low'] as const) {
  test(`[023:NFR-11] TC-119 S26 budgets with missions — ${profile} (${RUNS[profile]})`, () => {
    const r = JSON.parse(readFileSync(join(ROOT, RUNS[profile], 'results.json'), 'utf8')) as { results: { screen: string; metric: string; value: number }[] };
    const rows = r.results.filter((x) => x.screen === 'S26');
    const misses: string[] = [];
    for (const [metric, b] of Object.entries(BUDGETS[profile])) {
      const row = rows.find((x) => x.metric === metric);
      if (!row) {
        misses.push(`${metric}: not measured`);
        continue;
      }
      if ((b.min !== undefined && row.value < b.min) || (b.max !== undefined && row.value > b.max))
        misses.push(`${metric} ${row.value} (budget ${b.min !== undefined ? `≥ ${b.min}` : `≤ ${b.max}`})`);
    }
    console.log(profile, 'S26', rows.map((x) => `${x.metric}=${x.value}`).join(' '), '| misses:', misses);
    expect(misses).toEqual([]);
  });
}
