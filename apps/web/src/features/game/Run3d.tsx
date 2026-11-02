import type { DrawableFigure } from '@sat/shared';
import { useEffect, useRef } from 'react';
import type { Engine, GameState } from './engine/engine';
import { createFrameWatchdog } from './frame-watchdog';
import type { Lane } from './engine/track';
import { mountGateLabels } from './gate-labels';
import { createInput } from './input';
import type { RunnerHandle } from './runner-scene';

/** What the HUD needs ~10 times a second, plus the scene's projection for the gate labels. */
export interface RunFrame {
  state: GameState;
  fps: { median: number; p5: number };
  project: (lane: Lane, d: number) => { x: number; y: number } | null;
}

const PUBLISH_MS = 100;

/** Median and 5th-percentile fps over the last ~3 s of frame deltas (NFR-3). */
function fpsOf(deltas: readonly number[]): { median: number; p5: number } {
  if (deltas.length < 10) return { median: 0, p5: 0 };
  const sorted = [...deltas].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0;
  const ms = (d: number) => (d > 0 ? Math.round(1000 / d) : 0);
  return { median: ms(at(0.5)), p5: ms(at(0.95)) };
}

/**
 * S23's 3D stage (AC-4.1 – AC-4.7): mounts the lazy `runner-scene` over the full window, steps the `Engine` every frame
 * with the swipes / keys of the last frame, and publishes the state to the HUD and to `data-game-state` (≤ 10 Hz, QA).
 * A slow device (< 20 fps for 5 s of running) pauses the run and calls `onSlow` once per run (AC-12.7).
 */
export function Run3d({
  engine,
  figure,
  onFrame,
  onPause,
  onSlow,
  onFailed,
}: {
  engine: Engine;
  figure: DrawableFigure;
  onFrame: (f: RunFrame) => void;
  onPause: () => void;
  onSlow: () => void;
  /** The 3D scene could not start (AC-12.5 fallback is S22's). */
  onFailed: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef({ onFrame, onPause, onSlow, onFailed });
  useEffect(() => {
    cb.current = { onFrame, onPause, onSlow, onFailed };
  }, [onFrame, onPause, onSlow, onFailed]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    let raf = 0;
    let handle: RunnerHandle | null = null;
    const input = createInput(el, () => cb.current.onPause());
    const labels = mountGateLabels(el);
    const deltas: number[] = [];
    let last = 0;
    let published = 0;
    const watchdog = createFrameWatchdog();
    let slowAsked = false;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? now - last : 16;
      last = now;
      if (engine.state.phase === 'running') {
        deltas.push(dt);
        if (deltas.length > 180) deltas.shift();
        if (!slowAsked && watchdog.sample(dt)) {
          slowAsked = true;
          engine.pause();
          cb.current.onSlow();
        }
      } else watchdog.reset();
      engine.step(dt, input.take());
      handle?.frame(now);
      if (handle) {
        const h = handle;
        labels.update(engine.state, (lane, d) => h.project(lane, d));
      }
      if (now - published >= PUBLISH_MS && handle) {
        published = now;
        const s = engine.state;
        const fps = fpsOf(deltas);
        el.dataset['gameState'] = JSON.stringify({
          phase: s.phase,
          lane: s.lane,
          lives: s.lives,
          coins: s.coins,
          distance: Math.floor(s.distance),
          speedFactor: Number(s.speedFactor.toFixed(2)),
          question: s.question ? { i: s.question.q.i, correct: s.question.q.correct } : null,
          next: engine.track.rows
            .filter((r) => r.d > s.distance)
            .slice(0, 4)
            .map((r) =>
              r.type === 'coin'
                ? { d: Math.round(r.d), coin: r.lane }
                : { d: Math.round(r.d), obstacles: r.obstacles },
            ),
          fps,
        });
        const h = handle;
        cb.current.onFrame({ state: s, fps, project: (lane, d) => h.project(lane, d) });
      }
    };

    import('./runner-scene')
      .then((m) => {
        if (gone) return;
        handle = m.mountRunner(el, figure, engine);
        raf = requestAnimationFrame(loop);
      })
      .catch(() => {
        if (!gone) cb.current.onFailed();
      });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      input.dispose();
      labels.dispose();
      handle?.dispose();
    };
  }, [engine, figure]);

  return <div ref={host} className="run3d" data-testid="run-stage" />;
}
