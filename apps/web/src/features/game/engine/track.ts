import { GAME_RULES } from '@sat/shared';
import { between, mulberry32 } from './rng';

/** Lanes: −1 left, 0 middle, 1 right. */
export type Lane = -1 | 0 | 1;
export const LANES: readonly Lane[] = [-1, 0, 1];

/** `low` is jumped over, `high` slid under, `block` must be avoided by changing lane (AC-4.4). */
export type ObstacleKind = 'low' | 'high' | 'block';

export interface CoinRow {
  type: 'coin';
  id: number;
  /** Distance along the track (m). */
  d: number;
  lane: Lane;
}
export interface ObstacleRow {
  type: 'obstacle';
  id: number;
  d: number;
  /** One or two lanes; at least one lane of the row stays free (AC-4.4). */
  obstacles: { lane: Lane; kind: ObstacleKind }[];
}
export type TrackRow = CoinRow | ObstacleRow;

const MAX_SPEED = GAME_RULES.baseSpeed * GAME_RULES.maxSpeedFactor;
/** Coins at least 8 m apart: at the top speed (16 m/s) that is ≤ 2 coins per active second (AC-7.5, NFR-5). */
export const COIN_SPACING = MAX_SPEED / GAME_RULES.maxCoinsPerSecond;
/** ≥ 0.8 s of reaction between obstacle rows at the top speed (AC-4.4). */
export const MIN_OBSTACLE_GAP = MAX_SPEED * 0.8;
/** Nothing in the first metres: the HV gets going after the 3-2-1. */
const START_FREE = 24;

/**
 * The seeded track of a 3D run (017 REQ-4, REQ-5): coin lines and obstacle rows, generated lazily ahead of the runner.
 * `isFree(d)` reports the empty band around question gates (2 s before → 1 s after, AC-5.2) — rows are never put there.
 */
export class Track {
  private readonly rnd: () => number;
  private nextD = START_FREE;
  private lastCoinD = -Infinity;
  private nextId = 1;
  readonly rows: TrackRow[] = [];

  constructor(seed: number) {
    this.rnd = mulberry32(seed);
  }

  /** Generates rows up to `until` (m), skipping any distance where `isFree(d)` is false. */
  extend(until: number, isFree: (d: number) => boolean): void {
    while (this.nextD < until) {
      const d = this.nextD;
      if (!isFree(d)) {
        this.nextD += 2;
        continue;
      }
      if (this.rnd() < 0.55) this.coinLine(d, isFree);
      else this.obstacleRow(d);
      this.nextD += between(this.rnd, Math.ceil(MIN_OBSTACLE_GAP), 28);
    }
  }

  /** Removes the rows inside `[from, to]` (a gate band that appeared after they were generated, AC-5.2). */
  clear(from: number, to: number): void {
    for (let i = this.rows.length - 1; i >= 0; i -= 1) {
      const row = this.rows[i];
      if (row && row.d >= from && row.d <= to) this.rows.splice(i, 1);
    }
  }

  /** Drops rows the runner has left behind. */
  forget(before: number): void {
    while (this.rows.length > 0 && (this.rows[0]?.d ?? Infinity) < before) this.rows.shift();
  }

  private coinLine(d: number, isFree: (d: number) => boolean): void {
    const lane = LANES[between(this.rnd, 0, 2)] ?? 0;
    const count = between(this.rnd, 3, 5);
    let at = Math.max(d, this.lastCoinD + COIN_SPACING);
    for (let k = 0; k < count && isFree(at); k += 1) {
      this.rows.push({ type: 'coin', id: this.nextId++, d: at, lane });
      this.lastCoinD = at;
      at += COIN_SPACING;
    }
    this.nextD = Math.max(this.nextD, at);
  }

  private obstacleRow(d: number): void {
    const kinds: ObstacleKind[] = ['low', 'high', 'block'];
    const lanes = [...LANES].sort(() => this.rnd() - 0.5);
    const blocked = this.rnd() < 0.4 ? 2 : 1; // the third lane always stays free
    this.rows.push({
      type: 'obstacle',
      id: this.nextId++,
      d,
      obstacles: lanes.slice(0, blocked).map((lane) => ({
        lane,
        kind: kinds[between(this.rnd, 0, 2)] ?? 'block',
      })),
    });
  }
}
