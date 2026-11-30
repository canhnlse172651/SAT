import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
import { expect, test } from '@playwright/test';
import { STORY_SCRIPTS } from '../../../../packages/shared/src/conversation/scripts';

const TOPICS = ['khach-san', 'sieu-thi-cho', 'tra-sua-ca-phe', 'di-lai', 'benh-vien', 'ngan-hang-buu-dien', 'ga-tau-san-bay', 'san-bay'];

// Kho mã: the toolchain's [022:AC-11.12] tests (machine checks of every interlude: moves of §7, 0 – 2 lines, HSK words), plus the
// shape of every interlude of topics 2 – 9 counted here on the shipped content.
test('[022:AC-11.12] TC-225 every interlude of the stories of topics 2 – 9 passes the automated checks', () => {
  test.setTimeout(300_000);
  const root = join(HERE, '..', '..', '..', '..');
  const r = spawnSync(process.execPath, ['.sdd/scripts/sdd.mjs', 'run', 'test', '--', 'packages/shared/src/conversation', '--reporter=verbose'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NODE_OPTIONS: `--require ${process.env.SAT_NODE20_SHIM ?? 'C:/Users/CanhLN/.sat/node20-shim.cjs'}` },
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = `${r.stdout}\n${r.stderr}`;
  const cited = out.split('\n').filter((l) => l.includes('[022:AC-11.12]'));
  console.log(cited.join('\n'));
  expect(r.status, out.slice(-3000)).toBe(0);
  expect(cited.length, 'tests citing [022:AC-11.12]').toBeGreaterThan(0);
  for (const l of cited) expect(l, l).toMatch(/✓|√|passed/);
  for (const t of TOPICS) {
    const story = STORY_SCRIPTS[t] as unknown as { stages: unknown[]; interludes: { after: number; steps: ({ move: string } | { line: { role: string } })[] }[] };
    expect(story, t).toBeTruthy();
    expect(story.interludes.length, `${t} interludes`).toBe(story.stages.length - 1);
    for (const it of story.interludes) {
      const lines = it.steps.filter((s) => 'line' in s) as { line: { role: string } }[];
      expect(lines.length, `${t} after ${it.after}: 0 – 2 lines`).toBeLessThanOrEqual(2);
      for (const l of lines) expect(l.line.role, `${t} after ${it.after}: no HV turn`).not.toBe('you');
    }
  }
});
