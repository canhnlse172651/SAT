import { describe, expect, it } from 'vitest';
import { createAdaptiveQuality, qualityLevels } from './adaptive-quality';

/** V26-99 P2-6: slow devices lose resolution / shadow detail / decoration frame rate — never a feature. */
describe('qualityLevels', () => {
  it('steps the render resolution down to 1, then shadow detail, then decoration rate', () => {
    expect(qualityLevels(2)).toEqual([
      { pixelRatio: 2, shadowScale: 1, decorFps: 30 },
      { pixelRatio: 1.5, shadowScale: 1, decorFps: 30 },
      { pixelRatio: 1.25, shadowScale: 0.5, decorFps: 30 },
      { pixelRatio: 1, shadowScale: 0.5, decorFps: 20 },
    ]);
  });

  it('drops steps that would not lower anything on a DPR-1 screen', () => {
    expect(qualityLevels(1)).toEqual([
      { pixelRatio: 1, shadowScale: 1, decorFps: 30 },
      { pixelRatio: 1, shadowScale: 0.5, decorFps: 30 },
      { pixelRatio: 1, shadowScale: 0.5, decorFps: 20 },
    ]);
  });
});

describe('createAdaptiveQuality', () => {
  const feed = (q: ReturnType<typeof createAdaptiveQuality>, frameMs: number, totalMs: number) => {
    for (let t = 0; t < totalMs; t += frameMs) q.frame(frameMs);
  };

  it('starts at the best level', () => {
    const q = createAdaptiveQuality({ levels: qualityLevels(2) });
    expect(q.index).toBe(0);
    expect(q.level.pixelRatio).toBe(2);
  });

  it('steps down one level after 3 s of slow frames (≈ 30 fps) and tells the scene', () => {
    const seen: number[] = [];
    const q = createAdaptiveQuality({
      levels: qualityLevels(2),
      onChange: (l) => seen.push(l.pixelRatio),
    });
    feed(q, 33, 2900);
    expect(q.index).toBe(0);
    feed(q, 33, 200);
    expect(q.index).toBe(1);
    expect(seen).toEqual([1.5]);
  });

  it('keeps stepping down while it stays slow, never below the last level', () => {
    const q = createAdaptiveQuality({ levels: qualityLevels(2) });
    feed(q, 50, 30_000);
    expect(q.index).toBe(3);
  });

  it('steps back up after 10 s of smooth frames', () => {
    const q = createAdaptiveQuality({ levels: qualityLevels(2) });
    feed(q, 40, 3100);
    expect(q.index).toBe(1);
    feed(q, 16.7, 9900);
    expect(q.index).toBe(1);
    feed(q, 16.7, 200);
    expect(q.index).toBe(0);
  });

  it('a scene drawing only its decorations (one measured frame every 50 ms) still steps back up after 10 s — 024 TC-104', () => {
    const q = createAdaptiveQuality({ levels: qualityLevels(2) });
    feed(q, 40, 3100);
    expect(q.index).toBe(1);
    for (let t = 0; t < 9900; t += 50) q.frame(16.7, 50);
    expect(q.index).toBe(1);
    for (let t = 0; t < 200; t += 50) q.frame(16.7, 50);
    expect(q.index).toBe(0);
  });

  it('sparse slow frames step down after 3 s of elapsed time; an elapsed span is capped like a long gap', () => {
    const q = createAdaptiveQuality({ levels: qualityLevels(2) });
    for (let t = 0; t < 2900; t += 50) q.frame(40, 50);
    expect(q.index).toBe(0);
    for (let t = 0; t < 200; t += 50) q.frame(40, 50);
    expect(q.index).toBe(1);
    const r = createAdaptiveQuality({ levels: qualityLevels(2) });
    for (let i = 0; i < 5; i++) r.frame(40, 5000);
    expect(r.index).toBe(0);
  });

  it('ignores long gaps (hidden tab, idle on-demand rendering) instead of reading them as slow', () => {
    const q = createAdaptiveQuality({ levels: qualityLevels(2) });
    for (let i = 0; i < 20; i++) q.frame(1000);
    expect(q.index).toBe(0);
  });

  it('a few slow frames among smooth ones do not step down', () => {
    const q = createAdaptiveQuality({ levels: qualityLevels(2) });
    for (let i = 0; i < 600; i++) q.frame(i % 20 === 0 ? 60 : 16.7);
    expect(q.index).toBe(0);
  });
});
