import {
  DEFAULT_FIGURE,
  type DrawableFigure,
  QUIZ_MESSAGES,
  QUIZ_NAME_ZH,
  describeFigure,
  drawableOf,
} from '@sat/shared';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import { canWebGL } from '../chibi/webgl';
import type { ChibiMood } from '../chibi/figure';
import type { StudioHandle } from './studio-scene';

/** §7 "MC": the same fixed figure for every HV and workspace, built from 011 parts; nobody can change it (AC-6.2). */
export const MC_FIGURE: DrawableFigure = {
  ...DEFAULT_FIGURE,
  base: 'male',
  skin: 'light',
  hair: 'side',
  hairColor: 'black',
  hat: 'none',
  top: 'vest',
  bottom: 'pants',
  outfit: 'none',
  accessory: 'tie',
  shoes: 'leather',
};

export type SceneState = 'loading' | '3d' | '2d' | 'still';

/** Mouth of a flat figure: smile, open laugh or frown. */
const FLAT_MOUTH: Record<ChibiMood, string> = {
  neutral: 'M-7 86 Q0 92 7 86',
  happy: 'M-8 85 Q0 97 8 85Z',
  sad: 'M-7 91 Q0 85 7 91',
};

/** Flat drawing of the pair at the desk: the no-3D / failed-3D studio (AC-14.3); the HV (left) shows `mood`. */
function FlatStudio({ mood }: { mood: ChibiMood }) {
  return (
    <svg className="quiz-studio__flat" viewBox="0 0 320 180" aria-hidden="true">
      <rect x="95" y="10" width="130" height="44" rx="4" className="quiz-flat__frame" />
      <rect x="100" y="15" width="120" height="34" rx="2" className="quiz-flat__board" />
      <text x="160" y="38" textAnchor="middle" lang="zh-Hans" className="quiz-flat__title">
        {QUIZ_NAME_ZH}
      </text>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${160 + side * 62} 0)`}>
          <rect x="-16" y="96" width="32" height="44" rx="12" className="quiz-flat__body" />
          <circle cx="0" cy="80" r="22" className="quiz-flat__head" />
          <path d="M-22 76 Q0 46 22 76 Q12 64 0 64 Q-12 64 -22 76Z" className="quiz-flat__hair" />
          <circle cx="-8" cy="78" r="2.5" className="quiz-flat__eye" />
          <circle cx="8" cy="78" r="2.5" className="quiz-flat__eye" />
          <path
            d={FLAT_MOUTH[side < 0 ? mood : 'neutral']}
            className={side < 0 && mood === 'happy' ? 'quiz-flat__laugh' : 'quiz-flat__mouth'}
          />
        </g>
      ))}
      <rect x="40" y="128" width="240" height="40" rx="8" className="quiz-flat__desk" />
      <rect x="40" y="136" width="240" height="8" className="quiz-flat__band" />
    </svg>
  );
}

/**
 * Top 60 % of S25 (018 REQ-6, REQ-14): the 3D studio with the HV's own figure and the MC seated together, or a still 2D
 * studio without 3D; the MC's speech bubble is text (`role="status"`, read by screen readers — AC-14.2) and never names
 * the answer before grading (AC-6.4, its lines come from the store). `children` = overlay controls of the page.
 */
export function Studio({
  figure,
  mood,
  mc,
  onScene,
  fpsRef,
  children,
}: {
  figure: string | null;
  /** The HV's reaction to the last grading (happy / sad), neutral otherwise. */
  mood: ChibiMood;
  mc: string;
  onScene: (state: SceneState) => void;
  fpsRef: { current: () => number };
  children?: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<StudioHandle | null>(null);
  const reduced = usePrefersReducedMotion();
  const [failed, setFailed] = useState(!canWebGL());
  const [slow, setSlow] = useState(false);
  const player = useMemo(() => drawableOf(figure), [figure]);
  const still = reduced || slow;

  useEffect(() => {
    const el = host.current;
    if (!el || failed) {
      onScene('2d');
      return;
    }
    let gone = false;
    onScene('loading');
    import('./studio-scene')
      .then((m) => {
        if (gone) return;
        handle.current = m.mountStudio(
          el,
          { player, host: MC_FIGURE },
          {
            moving: !still,
            onStall: () => setSlow(true),
            onError: () => setFailed(true),
          },
        );
        handle.current.setMood(moodRef.current);
        fpsRef.current = () => handle.current?.fps() ?? 0;
        onScene(still ? 'still' : '3d');
      })
      .catch(() => {
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
      handle.current?.dispose();
      handle.current = null;
      fpsRef.current = () => 0;
    };
    // the scene is rebuilt only when the figure or 3D availability changes; motion is switched below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player, failed]);

  const moodRef = useRef(mood);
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
      {failed ? (
        <>
          <FlatStudio mood={mood} />
          <p className="quiz-studio__note small">{QUIZ_MESSAGES.no3d}</p>
        </>
      ) : (
        <div ref={host} className="quiz-studio__canvas" aria-hidden="true" />
      )}
      <p className="quiz-bubble" role="status" aria-label="Lời MC">
        {mc}
      </p>
      {children}
    </section>
  );
}
