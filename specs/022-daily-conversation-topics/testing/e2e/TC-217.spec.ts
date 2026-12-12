import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
import { expect, test } from '@playwright/test';
import { STORY_SCRIPTS } from '../../../../packages/shared/src/conversation/scripts';

type Line = { speaker: string; hanzi: string; wrong?: { hint: string }[] };
type Stage = { context: string; lines: readonly Line[]; words: readonly unknown[] };

// Kho mã: 1. the toolchain's tests of packages/shared/src/conversation (story checks incl. pinyin rules, checkStory), then the
// numbers of the test case's expected result counted here on the shipped story content.
test('[022:AC-11.14] TC-217 new stages of Khách sạn, Ga tàu, Sân bay within the limits; story totals', () => {
  test.setTimeout(300_000);
  const root = join(HERE, '..', '..', '..', '..');
  const r = spawnSync(process.execPath, ['.sdd/scripts/sdd.mjs', 'run', 'test', '--', 'packages/shared/src/conversation'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NODE_OPTIONS: `--require ${process.env.SAT_NODE20_SHIM ?? 'C:/Users/CanhLN/.sat/node20-shim.cjs'}` },
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = `${r.stdout}\n${r.stderr}`;
  console.log(out.split('\n').filter((l) => /Test Files|Tests {2}/.test(l)).join('\n'));
  expect(r.status, out.slice(-3000)).toBe(0);

  const NEW: Record<string, number[]> = { 'khach-san': [2, 4], 'ga-tau-san-bay': [3], 'san-bay': [2, 3, 4] };
  const TOTALS: Record<string, [number, number, number, number]> = {
    'khach-san': [15, 28, 20, 45],
    'ga-tau-san-bay': [9, 20, 15, 35],
    'san-bay': [12, 26, 20, 45],
  };
  for (const [topic, stages] of Object.entries(NEW)) {
    const story = STORY_SCRIPTS[topic] as unknown as { stages: readonly Stage[] };
    for (const n of stages) {
      const s = story.stages[n - 1]!;
      const where = `${topic} chặng ${n}`;
      const sentences = s.context.split(/(?<=[.!?…])\s+/).filter(Boolean).length;
      expect(sentences, `${where} context sentences: ${s.context}`).toBeGreaterThanOrEqual(1);
      expect(sentences, `${where} context sentences: ${s.context}`).toBeLessThanOrEqual(2);
      expect(s.lines.length, `${where} lines`).toBeGreaterThanOrEqual(4);
      expect(s.lines.length, `${where} lines`).toBeLessThanOrEqual(12);
      const turns = s.lines.filter((l) => l.speaker === 'you');
      expect(turns.length, `${where} turns`).toBeGreaterThanOrEqual(2);
      expect(turns.length, `${where} turns`).toBeLessThanOrEqual(6);
      expect(s.words.length, `${where} new words`).toBeLessThanOrEqual(10);
      for (const t of turns) {
        expect(t.wrong?.length, `${where} ${t.hanzi}: 2 wrong options`).toBe(2);
        for (const w of t.wrong ?? []) expect(w.hint.length, `${where} ${t.hanzi}: hint`).toBeGreaterThan(0);
      }
    }
    const [t0, t1, w0, w1] = TOTALS[topic]!;
    const turns = story.stages.reduce((k, s) => k + s.lines.filter((l) => l.speaker === 'you').length, 0);
    const words = story.stages.reduce((k, s) => k + s.words.length, 0);
    console.log(`${topic}: ${turns} turns, ${words} new words`);
    expect(turns, `${topic} turns`).toBeGreaterThanOrEqual(t0);
    expect(turns, `${topic} turns`).toBeLessThanOrEqual(t1);
    expect(words, `${topic} words`).toBeGreaterThanOrEqual(w0);
    expect(words, `${topic} words`).toBeLessThanOrEqual(w1);
  }
});
