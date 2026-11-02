import { type DrawableFigure, describeFigure } from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import type { PreviewHandle } from './preview-scene';
import { canWebGL } from './webgl';
import './ChibiStage.css';

/**
 * 017's small 3D stage of the HV's figure: S22 (idle, AC-2.1) and S24 (try-on, AC-9.3). A lazy host of the shared
 * `preview-scene` — display-only, still under reduced motion (AC-12.6), hidden without WebGL (AC-12.5: the page shows its
 * own note). 011 keeps its own `FigurePreview`; the few duplicated lines keep the two build orders independent (F10).
 */
export function ChibiStage({
  figure,
  height = 220,
  className,
}: {
  figure: DrawableFigure;
  height?: number;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<PreviewHandle | null>(null);
  const still = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const first = useRef(figure);
  const stage = canWebGL() && !failed;

  useEffect(() => {
    const el = host.current;
    if (!el || !stage) return;
    let gone = false;
    import('./preview-scene')
      .then((m) => {
        if (!gone)
          handle.current = m.mountPreview(el, first.current, {
            animate: !still,
            interactive: false,
          });
      })
      .catch(() => {
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
      handle.current?.dispose();
      handle.current = null;
    };
  }, [still, stage]);

  useEffect(() => {
    first.current = figure;
    handle.current?.setFigure(figure);
  }, [figure]);

  if (!stage) return null;
  return (
    <div
      className={['chibi-stage', className].filter(Boolean).join(' ')}
      role="img"
      aria-label={describeFigure(figure)}
      style={{ height }}
    >
      <div ref={host} className="chibi-stage__canvas" />
    </div>
  );
}
