/**
 * V26-99 P2-6: adaptive quality for the Giải trí 3D scenes, replacing the old low-FPS "still" modes. A slow device keeps
 * every feature (motion, walking, bows, decorations) and only loses what the HV hardly notices: render resolution first,
 * then shadow detail, then the decoration frame rate. Feed it the real gap between rendered frames while the scene is
 * rendering continuously; it steps down after a sustained slow stretch and back up after a sustained smooth one.
 */
export interface QualityLevel {
  /** Renderer pixel ratio (capped by the scene's own maximum). */
  pixelRatio: number;
  /** Multiplier for the shadow map size (1 or 0.5). */
  shadowScale: number;
  /** Frame rate of decorative / idle motion. */
  decorFps: number;
}

/** The ladder for a scene whose best pixel ratio is `maxRatio`: resolution → shadow detail → decoration rate. */
export function qualityLevels(maxRatio: number): QualityLevel[] {
  const steps: QualityLevel[] = [
    { pixelRatio: maxRatio, shadowScale: 1, decorFps: 30 },
    { pixelRatio: Math.min(maxRatio, 1.5), shadowScale: 1, decorFps: 30 },
    { pixelRatio: Math.min(maxRatio, 1.25), shadowScale: 0.5, decorFps: 30 },
    { pixelRatio: 1, shadowScale: 0.5, decorFps: 20 },
  ];
  const out: QualityLevel[] = [];
  for (const s of steps) {
    const last = out[out.length - 1];
    const same =
      last !== undefined &&
      last.pixelRatio === s.pixelRatio &&
      last.shadowScale === s.shadowScale &&
      last.decorFps === s.decorFps;
    if (!same) out.push(s);
  }
  return out;
}

export interface AdaptiveQualityOptions {
  levels: readonly QualityLevel[];
  onChange?: (level: QualityLevel, index: number) => void;
  /** Smoothed frame time above this is "slow" (default 25 ms ≈ 40 fps). */
  slowMs?: number;
  /** A frame faster than this counts towards stepping up (default 20 ms ≈ 50 fps). */
  fastMs?: number;
  /** Sustained slow time before stepping down (default 3 s). */
  downAfterMs?: number;
  /** Sustained smooth time before stepping up (default 10 s). */
  upAfterMs?: number;
  /** Gaps longer than this (hidden tab, idle on-demand rendering) are ignored (default 250 ms). */
  ignoreGapMs?: number;
}

export interface AdaptiveQuality {
  /**
   * Report one rendered frame: `dtMs` = how long it took (the time since the previous rendered frame while rendering
   * continuously). `elapsedMs` = the time this measurement stands for, when frames are measured sparsely (a scene that
   * only draws its decorations every ~50 ms — 024 TC-104); defaults to `dtMs`, capped like a long gap.
   */
  frame(dtMs: number, elapsedMs?: number): void;
  readonly level: QualityLevel;
  readonly index: number;
  /** Back to the best level (e.g. after a context restore or a new screen size). */
  reset(): void;
}

export function createAdaptiveQuality(options: AdaptiveQualityOptions): AdaptiveQuality {
  const levels = options.levels;
  if (levels.length === 0) throw new Error('createAdaptiveQuality: no levels');
  const slowMs = options.slowMs ?? 25;
  const fastMs = options.fastMs ?? 20;
  const downAfter = options.downAfterMs ?? 3000;
  const upAfter = options.upAfterMs ?? 10_000;
  const ignoreGap = options.ignoreGapMs ?? 250;
  let index = 0;
  let ema: number | null = null;
  let slowFor = 0;
  let fastFor = 0;

  const go = (next: number) => {
    index = next;
    slowFor = 0;
    fastFor = 0;
    const level = levels[index];
    if (level) options.onChange?.(level, index);
  };

  return {
    frame(dt, elapsed = dt) {
      if (!(dt > 0) || dt > ignoreGap) return;
      const span = elapsed > 0 ? Math.min(elapsed, ignoreGap) : dt;
      ema = ema === null ? dt : ema + (dt - ema) * 0.1;
      // step down on the smoothed frame time (a single hitch never does it)
      if (ema > slowMs) slowFor += span;
      else slowFor = 0;
      // step up only on a run of genuinely fast frames
      if (dt < fastMs) fastFor += span;
      else if (dt >= slowMs) fastFor = 0;
      if (slowFor >= downAfter && index < levels.length - 1) go(index + 1);
      else if (fastFor >= upAfter && index > 0) go(index - 1);
    },
    get level() {
      return levels[index] as QualityLevel;
    },
    get index() {
      return index;
    },
    reset() {
      ema = null;
      if (index !== 0) go(0);
      slowFor = 0;
      fastFor = 0;
    },
  };
}
