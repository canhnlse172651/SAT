/**
 * S25 sound (018 REQ-13): a quiet looping music bed and short effects, synthesised with Web Audio (no asset to download,
 * NFR-1). Nothing plays unless `setSoundOn(true)` (AC-13.3); browsers that block audio until a gesture start it on the
 * next tap or key (spec §8). Every sound played is also appended to `window.__quizSound` so QA can read what played.
 */

export type QuizEffect = 'right' | 'wrong' | 'timeout' | 'tick' | 'win' | 'lose';

type Tone = [frequency: number, startS: number, lengthS: number];

const EFFECTS: Record<QuizEffect, Tone[]> = {
  right: [
    [660, 0, 0.12],
    [880, 0.12, 0.22],
  ],
  wrong: [
    [300, 0, 0.18],
    [220, 0.18, 0.3],
  ],
  timeout: [
    [440, 0, 0.12],
    [330, 0.14, 0.12],
    [247, 0.28, 0.3],
  ],
  tick: [[1000, 0, 0.05]],
  win: [
    [523, 0, 0.14],
    [659, 0.14, 0.14],
    [784, 0.28, 0.14],
    [1047, 0.42, 0.4],
  ],
  lose: [
    [392, 0, 0.22],
    [330, 0.22, 0.22],
    [262, 0.44, 0.5],
  ],
};

/** A slow four-chord arpeggio, one bar = 2 s. */
const MUSIC: number[][] = [
  [220, 277, 330],
  [196, 247, 294],
  [175, 220, 262],
  [196, 247, 294],
];

let ctx: AudioContext | null = null;
let on = false;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let bar = 0;

declare global {
  interface Window {
    __quizSound?: string[];
  }
}

function record(name: string): void {
  window.__quizSound ??= [];
  window.__quizSound.push(name);
}

function context(): AudioContext | null {
  if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') return null;
  ctx ??= new window.AudioContext();
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  return ctx;
}

function play(tones: Tone[], volume: number, wave: OscillatorType = 'triangle'): void {
  const ac = context();
  if (!ac) return;
  const t0 = ac.currentTime + 0.01;
  for (const [f, start, length] of tones) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = wave;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0, t0 + start);
    gain.gain.linearRampToValueAtTime(volume, t0 + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0 + start);
    osc.stop(t0 + start + length + 0.05);
  }
}

function playBar(): void {
  const chord = MUSIC[bar % MUSIC.length] ?? [];
  bar += 1;
  play(
    chord.flatMap((f, k) => [[f, k * 0.5, 0.9] as Tone, [f * 2, 1 + k * 0.3, 0.6] as Tone]),
    0.035,
    'sine',
  );
}

function startMusic(): void {
  if (musicTimer || !on) return;
  record('music');
  playBar();
  musicTimer = setInterval(playBar, 2000);
}

function stopMusic(): void {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}

/** AC-13.2 / AC-13.3: turns the whole S25 sound on or off at once (music included). */
export function setSoundOn(next: boolean): void {
  on = next;
  if (on) startMusic();
  else stopMusic();
}

/** A browser that refused audio before a gesture gets it on the next tap / key (spec §8). */
export function resumeOnGesture(): void {
  if (!on) return;
  context();
  startMusic();
}

export function effect(name: QuizEffect): void {
  if (!on) return;
  record(name);
  play(EFFECTS[name], name === 'tick' ? 0.08 : 0.16);
}

/** Leaving S25 stops everything. */
export function stopSound(): void {
  stopMusic();
  on = false;
}

export const isSoundOn = (): boolean => on;
