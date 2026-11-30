import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const HERE = dirname(fileURLToPath(import.meta.url));

test('[023:NFR-5] [023:AC-2.6] TC-104 8 000 picks with #7: all 8 topics 2 – 9, each 850 – 1 150 times, never a situation', () => {
  test.setTimeout(300_000);
  const root = join(HERE, '..', '..', '..', '..');
  const r = spawnSync(process.execPath, ['.sdd/scripts/sdd.mjs', 'run', 'test', '--', 'packages/shared/src/missions.test.ts', '--reporter=verbose'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NODE_OPTIONS: `--require ${process.env.SAT_NODE20_SHIM ?? 'C:/Users/CanhLN/.sat/node20-shim.cjs'}` },
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = `${r.stdout}\n${r.stderr}`;
  const lines = out.split('\n');
  const nfr5 = lines.filter((l) => l.includes('[023:NFR-5] over 8 000 picks with #7'));
  const uni = lines.filter((l) => l.includes('[023:AC-2.6]') && l.includes('a topic drawn uniformly'));
  console.log([...nfr5, ...uni].join('\n'));
  expect(r.status, out.slice(-3000)).toBe(0);
  expect(nfr5.length, 'test "[023:NFR-5] over 8 000 picks with #7 …" ran').toBeGreaterThan(0);
  expect(uni.length, 'test "[023:AC-2.6] … a topic drawn uniformly" ran').toBeGreaterThan(0);
  for (const l of [...nfr5, ...uni]) expect(l, l).toMatch(/✓|√/);
});
