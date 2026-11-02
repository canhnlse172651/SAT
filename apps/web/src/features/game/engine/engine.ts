import { GAME_RULES, type GameQuestion } from '@sat/shared';
import { type Lane, Track, type TrackRow } from './track';

export type Phase = 'countdown' | 'running' | 'paused' | 'ended';
/** How a 3D run ended: lives out, "Kết thúc lượt", or the slow-device switch to Chế độ đơn giản (AC-12.7). */
export type EndReason = 'lives' | 'ended' | 'slowSwitch';
export type Variant = 'listen' | 'meaning';

/** What the player does this frame (edge-triggered). */
export interface Input {
  left?: boolean;
  right?: boolean;
  jump?: boolean;
  slide?: boolean;
}

export interface ActiveQuestion {
  q: GameQuestion;
  /** Shown as a listening or a meaning question (AC-5.6 may swap a listening one). */
  variant: Variant;
  bannerAt: number;
  /** Distance of the gate row; null until the gates are placed (5 s after the banner). */
  gateD: number;
}

export interface GateFlash {
  lane: Lane;
  ok: boolean;
  until: number;
}

/** The whole run as plain data, read by the scene, the HUD and `data-game-state` (AC-4.2). */
export interface GameState {
  phase: Phase;
  /** Remaining ms of the 3-2-1 (AC-6.2). */
  countdownMs: number;
  /** Active time (ms): pauses and countdowns do not count (AC-6.1). */
  t: number;
  distance: number;
  speedFactor: number;
  lane: Lane;
  /** Remaining ms of a jump / a slide. */
  jumpMs: number;
  slideMs: number;
  lives: number;
  coins: number;
  correct: number;
  /** No life lost to an obstacle before this time (AC-4.6). */
  graceUntil: number;
  question: ActiveQuestion | null;
  /** AC-5.4: the correct answer shown for 3 s after a wrong gate. */
  answerLine: { text: string; until: number } | null;
  /** AC-5.3 / AC-5.4: the gate just passed, green or red. */
  flash: GateFlash | null;
  answers: { i: number; choice: number; variant?: Variant }[];
  endReason: EndReason | null;
}

const COUNTDOWN_MS = 3000;
const JUMP_MS = 600;
const SLIDE_MS = 700;
const ANSWER_LINE_MS = 3000;
const FLASH_MS = 900;
/** The simulation never advances more than this in one step (a dropped frame does not tunnel through rows). */
const MAX_STEP_MS = 50;

/** Distance (m) after `t` ms of running: 8 m/s ramping linearly to 16 m/s over 180 s (= `maxDistance` without slack). */
export function distanceAt(t: number): number {
  const { baseSpeed, maxSpeedFactor, rampMs } = GAME_RULES;
  const s = t / 1000;
  const ramp = rampMs / 1000;
  const slope = (baseSpeed * (maxSpeedFactor - 1)) / ramp;
  return s <= ramp
    ? baseSpeed * s + (slope * s * s) / 2
    : baseSpeed * ramp + (slope * ramp * ramp) / 2 + baseSpeed * maxSpeedFactor * (s - ramp);
}

export const speedFactorAt = (t: number): number =>
  Math.min(GAME_RULES.maxSpeedFactor, 1 + t / GAME_RULES.rampMs);

const clampLane = (n: number): Lane => (n < 0 ? -1 : n > 0 ? 1 : 0);

/**
 * The 3D run's simulation (017 REQ-4 … REQ-6), pure and framework-free: `step(dtMs, input)` advances it; the scene, HUD
 * and result read `state`. Gates are placed exactly where the runner will be 5 s after the banner, so the number of
 * answers always fits `maxQuestions3d(activeMs)` on the server (AC-5.1, NFR-5).
 */
export class Engine {
  readonly track: Track;
  readonly state: GameState;
  private nextBannerAt: number = GAME_RULES.firstBannerMs;
  private qIndex = 0;
  /** Gate bands [from, to] (m) kept empty of coins and obstacles (AC-5.2). */
  private readonly bands: [number, number][] = [];

  constructor(
    seed: number,
    private readonly questions: readonly GameQuestion[],
    private readonly soundOn: () => boolean = () => true,
  ) {
    this.track = new Track(seed);
    this.state = {
      phase: 'countdown',
      countdownMs: COUNTDOWN_MS,
      t: 0,
      distance: 0,
      speedFactor: 1,
      lane: 0,
      jumpMs: 0,
      slideMs: 0,
      lives: GAME_RULES.lives,
      coins: 0,
      correct: 0,
      graceUntil: 0,
      question: null,
      answerLine: null,
      flash: null,
      answers: [],
      endReason: null,
    };
    this.track.extend(60, (d) => this.isFree(d));
  }

  private isFree(d: number): boolean {
    return !this.bands.some(([from, to]) => d >= from && d <= to);
  }

  /** AC-6.1: everything stops; active time does not run. */
  pause(): void {
    if (this.state.phase === 'running' || this.state.phase === 'countdown')
      this.state.phase = 'paused';
  }

  /** AC-6.2: 3-2-1, then on from the same place. */
  resume(): void {
    if (this.state.phase !== 'paused') return;
    this.state.phase = 'countdown';
    this.state.countdownMs = COUNTDOWN_MS;
  }

  /** AC-6.3: end now, keeping coins and bonus. */
  end(reason: EndReason = 'ended'): void {
    if (this.state.phase === 'ended') return;
    this.state.phase = 'ended';
    this.state.endReason = reason;
  }

  /** AC-5.6: the listening audio did not load in time — ask the same word by meaning (same options). */
  toMeaning(i: number): void {
    const q = this.state.question;
    if (q && q.q.i === i) q.variant = 'meaning';
  }

  step(dtMs: number, input: Input = {}): void {
    const s = this.state;
    if (s.phase === 'paused' || s.phase === 'ended') return;
    if (s.phase === 'countdown') {
      s.countdownMs -= dtMs;
      if (s.countdownMs <= 0) {
        s.countdownMs = 0;
        s.phase = 'running';
      }
      return;
    }
    let left = Math.max(0, dtMs);
    let first = true;
    while (left > 0 && s.phase === 'running') {
      const dt = Math.min(MAX_STEP_MS, left);
      this.tick(dt, first ? input : {});
      first = false;
      left -= dt;
    }
  }

  private tick(dt: number, input: Input): void {
    const s = this.state;
    // controls (AC-4.3): lanes are always kept; a jump is not possible while sliding and vice versa
    if (input.left) s.lane = clampLane(s.lane - 1);
    if (input.right) s.lane = clampLane(s.lane + 1);
    if (input.jump && s.jumpMs <= 0 && s.slideMs <= 0) s.jumpMs = JUMP_MS;
    if (input.slide && s.jumpMs <= 0 && s.slideMs <= 0) s.slideMs = SLIDE_MS;

    const from = s.distance;
    s.t += dt;
    s.distance = distanceAt(s.t);
    s.speedFactor = speedFactorAt(s.t);
    s.jumpMs = Math.max(0, s.jumpMs - dt);
    s.slideMs = Math.max(0, s.slideMs - dt);
    if (s.answerLine && s.t >= s.answerLine.until) s.answerLine = null;
    if (s.flash && s.t >= s.flash.until) s.flash = null;

    this.questionClock();
    this.crossRows(from, s.distance);
    this.crossGate(from, s.distance);

    const speed = GAME_RULES.baseSpeed * s.speedFactor;
    this.track.extend(s.distance + speed * 2.5 + 20, (d) => this.isFree(d));
    this.track.forget(s.distance - 5);
  }

  /** AC-5.1: a banner after 10 s, then 20 s after each answer; the gates 5 s after the banner. */
  private questionClock(): void {
    const s = this.state;
    if (s.question || s.t < this.nextBannerAt) return;
    const q = this.questions[this.qIndex];
    if (!q) return;
    this.qIndex += 1;
    const gateT = s.t + GAME_RULES.gatesAfterBannerMs;
    const gateD = distanceAt(gateT);
    const band: [number, number] = [distanceAt(gateT - 2000), distanceAt(gateT + 1000)];
    this.bands.push(band);
    this.track.clear(band[0], band[1]);
    const listen = q.type === 'listenToHanzi' && this.soundOn();
    s.question = { q, variant: listen ? 'listen' : 'meaning', bannerAt: s.t, gateD };
  }

  private crossRows(from: number, to: number): void {
    const s = this.state;
    for (let k = 0; k < this.track.rows.length; k += 1) {
      const row: TrackRow | undefined = this.track.rows[k];
      if (!row || row.d <= from) continue;
      if (row.d > to) break;
      if (row.type === 'coin') {
        if (row.lane === s.lane) {
          s.coins += 1; // AC-4.5
          this.track.rows.splice(k, 1);
          k -= 1;
        }
        continue;
      }
      const hit = row.obstacles.find(
        (o) =>
          o.lane === s.lane &&
          (o.kind === 'block' ||
            (o.kind === 'low' && s.jumpMs <= 0) ||
            (o.kind === 'high' && s.slideMs <= 0)),
      );
      if (hit && s.t >= s.graceUntil) {
        // AC-4.6: one life, then 2 s without losing another to an obstacle
        s.lives -= 1;
        s.graceUntil = s.t + GAME_RULES.hitGraceMs;
        if (s.lives <= 0) {
          this.end('lives'); // AC-4.7
          return;
        }
      }
    }
  }

  private crossGate(from: number, to: number): void {
    const s = this.state;
    const active = s.question;
    if (!active || active.gateD <= from || active.gateD > to) return;
    const choice = s.lane + 1;
    const ok = choice === active.q.correct;
    s.answers.push({
      i: active.q.i,
      choice,
      ...(active.q.type === 'listenToHanzi' ? { variant: active.variant } : {}),
    });
    s.flash = { lane: s.lane, ok, until: s.t + FLASH_MS };
    if (ok) {
      s.correct += 1; // AC-5.3
    } else {
      // AC-5.4: always one life, even inside the obstacle grace; the correct answer for 3 s
      const w = active.q.word;
      s.lives -= 1;
      s.answerLine = {
        text: `${w.hanzi} · ${w.pinyin} · ${w.meaning}`,
        until: s.t + ANSWER_LINE_MS,
      };
    }
    s.question = null;
    this.nextBannerAt = s.t + GAME_RULES.nextBannerMs;
    if (s.lives <= 0) this.end('lives');
  }
}
