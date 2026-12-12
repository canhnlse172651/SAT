import { describe, expect, it } from 'vitest';
import {
  boundsFor,
  checkBound,
  compareBudgets,
  formatSummary,
  formatWarm,
  frameStats,
  hasFailure,
  mean,
  percentile,
  type BudgetTable,
} from './analysis.mjs';

const budgets: BudgetTable = {
  profiles: {
    mid: {
      default: { fpsMean: { min: 55 }, jank100: { max: 0 } },
      S26: { readyMs: { max: 3000 }, fpsMean: { min: 50 } },
    },
  },
};

describe('perf stats', () => {
  it('mean of values', () => {
    expect(mean([2, 4, 6])).toBe(4);
    expect(mean([])).toBe(0);
  });

  it('percentile on a sorted list, null when empty', () => {
    const s = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(percentile(s, 0.5)).toBe(51);
    expect(percentile(s, 0.95)).toBe(96);
    expect(percentile(s, 1)).toBe(100);
    expect(percentile([], 0.5)).toBeNull();
  });

  it('frame stats: steady 60 fps', () => {
    const s = frameStats(Array.from({ length: 120 }, () => 16.67));
    expect(s.fpsMean).toBeCloseTo(60, 0);
    expect(s.fpsP5).toBeCloseTo(60, 0);
    expect(s.jank100).toBe(0);
    expect(s.frames).toBe(120);
  });

  it('frame stats: p5 fps comes from the p95 frame time, long frames counted, junk ignored', () => {
    const f = [
      ...Array.from({ length: 90 }, () => 16.67),
      ...Array.from({ length: 10 }, () => 120),
      0,
      9000,
    ];
    const s = frameStats(f);
    expect(s.jank100).toBe(10);
    expect(s.p95ms).toBe(120);
    expect(s.fpsP5).toBeCloseTo(8.3, 1);
    expect(s.frames).toBe(100);
  });

  it('frame stats of nothing', () => {
    const s = frameStats([]);
    expect(s.fpsMean).toBe(0);
    expect(s.fpsP5).toBeNull();
  });
});

describe('perf budgets', () => {
  it('screen bounds override the profile default, unknown profile gives none', () => {
    const b = boundsFor(budgets, 'mid', 'S26');
    expect(b['fpsMean']).toEqual({ min: 50 });
    expect(b['jank100']).toEqual({ max: 0 });
    expect(b['readyMs']).toEqual({ max: 3000 });
    expect(boundsFor(budgets, 'nope', 'S26')).toEqual({});
  });

  it('checkBound: inclusive limits, null is skipped', () => {
    expect(checkBound(55, { min: 55 })).toBe('PASS');
    expect(checkBound(54.9, { min: 55 })).toBe('WARN');
    expect(checkBound(0, { max: 0 })).toBe('PASS');
    expect(checkBound(1, { max: 0 })).toBe('WARN');
    expect(checkBound(null, { max: 0 })).toBe('SKIP');
    expect(checkBound(undefined, { min: 1 })).toBe('SKIP');
  });

  it('compareBudgets lists only budgeted metrics and flags failures', () => {
    const r = compareBudgets(budgets, 'mid', {
      S26: { readyMs: 6000, fpsMean: 52, jank100: 5, extra: 1 },
      S27: { fpsMean: 60, jank100: 0 },
    });
    const find = (s: string, m: string) => r.find((x) => x.screen === s && x.metric === m);
    expect(find('S26', 'readyMs')?.status).toBe('WARN');
    expect(find('S26', 'fpsMean')?.status).toBe('PASS');
    expect(find('S26', 'jank100')?.status).toBe('WARN');
    expect(find('S27', 'fpsMean')?.status).toBe('PASS');
    expect(find('S26', 'extra')).toBeUndefined();
    expect(hasFailure(r)).toBe(true);
    expect(hasFailure(r.filter((x) => x.status !== 'WARN'))).toBe(false);
  });
});

describe('perf summary', () => {
  it('renders a markdown table per screen and the budget verdicts', () => {
    const md = formatSummary({
      profile: 'mid',
      stamp: '2026-12-04-2200',
      gpu: 'GPU X',
      screens: {
        S26: {
          readyMs: 6061,
          longTaskMax: 2932,
          fpsMean: 40.4,
          fpsP5: 29.9,
          jank100: 5,
          draws: 349,
          tris: 697000,
          heapEndMB: 16.3,
        },
      },
      results: compareBudgets(budgets, 'mid', { S26: { readyMs: 6061, fpsMean: 40.4 } }),
    });
    expect(md).toContain('# Perf run 2026-12-04-2200 · mid');
    expect(md).toContain('| S26 |');
    expect(md).toContain('6,1 s');
    expect(md).toContain('40,4 / 29,9');
    expect(md).toContain('WARN');
    expect(md).toContain('GPU X');
  });
});

describe('perf warm suite', () => {
  const load = (readyMs: number | null, js: number) => ({
    readyMs,
    longTaskMax: 120,
    kb: { js, css: 10, font: 5 },
    requests: 40,
    cached: 36,
  });
  it('renders cold vs warm per screen, totals the kilobytes and lists errors', () => {
    const lines = formatWarm({
      S31: { cold: load(4113, 300), warm: load(1500, 0) },
      S32: { error: 'boom' },
    });
    expect(lines).toContain('| S31 | 4,1 s | 1,5 s | 315 | 15 | 36 / 40 | 0,1 s |');
    expect(lines.some((l) => l.startsWith('| S32 | error: boom'))).toBe(true);
  });
  it('the summary shows the warm table instead of its raw data', () => {
    const md = formatSummary({
      profile: 'low',
      stamp: 's',
      screens: {},
      results: [],
      suites: { warm: { S24: { cold: load(5600, 380), warm: load(null, 0) } } },
    });
    expect(md).toContain('### Warm loads');
    expect(md).toContain('| S24 | 5,6 s | – |');
    expect(md).not.toContain('**warm**');
  });
});
