import { describeFigure, drawableOf } from '@sat/shared';
import { type ReactNode, useEffect, useMemo, useRef } from 'react';
import { sharedImport } from '../../lib/load-with-retry';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import type { ChibiMood } from '../chibi/figure';
import { MC_FIGURE } from './mc-figure';
import type { StudioHandle } from './studio-scene';
import type { Scene3DFailure } from '../village/Scene3DError';

export type SceneState = 'loading' | '3d' | 'still';

/**
 * Top 60 % of S25 (018 REQ-6, REQ-14): the 3D studio with the HV's own figure and the MC seated together; `onFail` when
 * the 3D cannot run (its chunk did not load, it threw or lost its context — the page shows its 3D error screen, V26-96);
 * the MC's speech bubble is text (`role="status"`, read by screen readers — AC-14.2) and never names
 * the answer before grading (AC-6.4, its lines come from the store). `children` = overlay controls of the page.
 */
export function Studio({
  figure,
  mood,
  mc,
  onScene,
  onFail,
  fpsRef,
  qualityRef,
  children,
}: {
  figure: string | null;
  /** The HV's reaction to the last grading (happy / sad), neutral otherwise. */
  mood: ChibiMood;
  mc: string;
  onScene: (state: SceneState) => void;
  /** V26-99 P3: the chunk after its retries, a throw while building or drawing, a context not restored within 3 s. */
  onFail: (reason: Scene3DFailure) => void;
  fpsRef: { current: () => number };
  /** The adaptive quality step for QA (V26-99 P2-6: 0 = best). */
  qualityRef: { current: () => number };
  children?: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<StudioHandle | null>(null);
  const reduced = usePrefersReducedMotion();
  const player = useMemo(() => drawableOf(figure), [figure]);
  // AC-14.4: still only under reduced motion — a slow device lowers its quality instead (V26-99 P2-6)
  const still = reduced;
  // read by the lazily mounted scene; kept current by the effect below
  const moodRef = useRef(mood);
  const fail = useRef(onFail);
  useEffect(() => {
    fail.current = onFail;
  }, [onFail]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    onScene('loading');
    sharedImport('studio-scene', () => import('./studio-scene'))
      .then((m) => {
        if (gone) return;
        try {
          handle.current = m.mountStudio(
            el,
            { player, host: MC_FIGURE },
            {
              moving: !still,
              onError: (reason) => fail.current(reason),
            },
          );
          handle.current.setMood(moodRef.current);
        } catch (err) {
          console.error('S25: the 3D studio could not be built', err);
          handle.current?.dispose();
          handle.current = null;
          fail.current('init');
          return;
        }
        fpsRef.current = () => handle.current?.fps() ?? 0;
        qualityRef.current = () => handle.current?.quality() ?? 0;
        onScene(still ? 'still' : '3d');
      })
      .catch(() => {
        // the chunk, after its retries (P3-2)
        if (!gone) fail.current('chunk');
      });
    return () => {
      gone = true;
      handle.current?.dispose();
      handle.current = null;
      fpsRef.current = () => 0;
      qualityRef.current = () => 0;
    };
    // the scene is rebuilt only when the figure changes; motion is switched below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player]);

  useEffect(() => {
    moodRef.current = mood;
    handle.current?.setMood(mood);
  }, [mood]);

  useEffect(() => {
    handle.current?.setMoving(!still);
    if (handle.current) onScene(still ? 'still' : '3d');
  }, [still, onScene]);

  return (
    <section
      className="quiz-studio"
      aria-label="Trường quay"
      data-hv-figure={describeFigure(player)}
      data-mc-figure={describeFigure(MC_FIGURE)}
      data-mood={mood}
    >
      <div ref={host} className="quiz-studio__canvas" aria-hidden="true" />
      <p className="quiz-bubble" role="status" aria-label="Lời MC">
        {mc}
      </p>
      {children}
    </section>
  );
}
