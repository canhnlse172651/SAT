import { type DrawableFigure, describeFigure } from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { importWithRetry } from '../../lib/load-with-retry';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import type { Scene3DFailure } from '../village/Scene3DError';
import type { PreviewHandle } from './preview-scene';
import { canWebGL } from './webgl';
import './ChibiStage.css';

/**
 * The small 3D stage of the HV's figure on the S27 lobby (019). A lazy host of the shared `preview-scene` — display-only,
 * still under reduced motion, hidden without WebGL; `onFail` tells the page that the stage could not start or lost its
 * context for more than 3 s (V26-96, V26-99 P3: the page shows its 3D error screen). 011 keeps its own `FigurePreview`; the few duplicated lines keep the two build orders independent (F10).
 */
export function ChibiStage({
  figure,
  height = 220,
  className,
  onFail,
}: {
  figure: DrawableFigure;
  height?: number;
  className?: string;
  onFail?: (reason: Scene3DFailure) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<PreviewHandle | null>(null);
  const still = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const first = useRef(figure);
  const stage = canWebGL() && !failed;
  const fail = useRef(onFail);
  useEffect(() => {
    fail.current = onFail;
  }, [onFail]);

  useEffect(() => {
    const el = host.current;
    if (!el || !stage) return;
    let gone = false;
    const failWith = (reason: Scene3DFailure) => {
      if (gone) return;
      setFailed(true);
      fail.current?.(reason);
    };
    importWithRetry(() => import('./preview-scene'))
      .then((m) => {
        if (gone) return;
        try {
          handle.current = m.mountPreview(el, first.current, {
            animate: !still,
            interactive: false,
            onContextFail: () => failWith('contextLost'),
          });
        } catch (err) {
          console.error('S27: the 3D figure could not be built', err);
          failWith('init');
        }
      })
      // the chunk, after its retries (P3-2)
      .catch(() => failWith('chunk'));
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
