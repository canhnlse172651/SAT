import type { DrawableFigure } from '@sat/shared';
import { useEffect, useRef } from 'react';
import type { Engine, GameState } from './engine/engine';
import type { Lane } from './engine/track';
import { mountGateLabels } from './gate-labels';
import { createInput } from './input';
import { sharedImport } from '../../lib/load-with-retry';
import { qaHooksEnabled } from '../../lib/qa-hooks';
import type { Scene3DFailure } from '../village/Scene3DError';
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
 * A slow device keeps running (V26-96: there is no other mode to switch to). V26-99 P3-1: a lost 3D context pauses the
 * run (as a hidden window does) and, once it is back, the same run goes on (3-2-1 as after "Tiếp tục"); not back within
 * 3 s — or a throw while drawing — and the page shows the 3D error screen, the run left unsubmitted (AC-12.10, AC-6.7).
 */
export function Run3d({
  engine,
  figure,
  onFrame,
  onPause,
  onFailed,
}: {
  engine: Engine;
  figure: DrawableFigure;
  onFrame: (f: RunFrame) => void;
  onPause: () => void;
  /**
   * The 3D run cannot go on: its chunk failed to load after its retries, it threw, or its context was not restored
   * within 3 s (V26-96, V26-99 P3: the page shows the error screen).
   */
  onFailed: (reason: Scene3DFailure) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef({ onFrame, onPause, onFailed });
  useEffect(() => {
    cb.current = { onFrame, onPause, onFailed };
  }, [onFrame, onPause, onFailed]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    let raf = 0;
    let handle: RunnerHandle | null = null;
    /** The 3D context is away: the engine does not move (even after "Tiếp tục") until it is back. */
    let blind = false;
    /** This loss paused a running run (a run the HV or a hidden window paused stays paused). */
    let pausedByLoss = false;
    /** The context did not come back (the error screen shows): the loop never starts. */
    let broken = false;
    const input = createInput(el, () => cb.current.onPause());
    const labels = mountGateLabels(el);
    const deltas: number[] = [];
    let last = 0;
    let published = 0;
    const qa = qaHooksEnabled();
    // one projection function for the whole run (V26-99 P0-7: no closure per frame)
    const project = (lane: Lane, d: number) => handle?.project(lane, d) ?? null;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? now - last : 16;
      last = now;
      if (engine.state.phase === 'running') {
        deltas.push(dt);
        if (deltas.length > 180) deltas.shift();
      }
      if (blind) input.take();
      else engine.step(dt, input.take());
      try {
        handle?.frame(now);
      } catch (err) {
        // AC-12.10: a throw inside the frame loop ends the 3D run (left unsubmitted)
        console.error('S23: the 3D run could not be drawn', err);
        cancelAnimationFrame(raf);
        raf = 0;
        cb.current.onFailed('init');
        return;
      }
      if (handle) labels.update(engine.state, project);
      if (now - published >= PUBLISH_MS && handle) {
        published = now;
        const s = engine.state;
        const fps = fpsOf(deltas);
        // QA hook (V26-99 P0-3): only under automation / ?qa=1
        if (qa)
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

    sharedImport('runner-scene', () => import('./runner-scene'))
      .then((m) => {
        if (gone) return;
        try {
          handle = m.mountRunner(el, figure, engine, {
            lost: () => {
              blind = true;
              const phase = engine.state.phase;
              pausedByLoss = phase === 'running' || phase === 'countdown';
              if (pausedByLoss) engine.pause();
            },
            restored: () => {
              blind = false;
              last = 0;
              // the same run goes on from where it stopped, after the 3-2-1 of AC-6.2
              if (pausedByLoss && engine.state.phase === 'paused') engine.resume();
              pausedByLoss = false;
            },
            failed: () => {
              broken = true;
              cancelAnimationFrame(raf);
              raf = 0;
              cb.current.onFailed('contextLost');
            },
          });
        } catch (err) {
          console.error('S23: the 3D run could not be built', err);
          cb.current.onFailed('init');
          return;
        }
        // perf plan 6: the shaders compiled before the first frame (≤ 1,5 s; a failure is compiled by that frame)
        const h = handle;
        void h.warm(1500).then(() => {
          if (!gone && !broken && handle === h) raf = requestAnimationFrame(loop);
        });
      })
      .catch(() => {
        // the chunk, after its retries (P3-2)
        if (!gone) cb.current.onFailed('chunk');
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
