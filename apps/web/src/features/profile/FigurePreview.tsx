import {
  CHIBI_SLOTS,
  type DrawableFigure,
  PROFILE_MESSAGES as M,
  WEARABLE_SLOTS,
  chibiOptionLabel,
  colorLabel,
  describeFigure,
  skinLabel,
} from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { Button, Icon } from '../../components';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import type { PreviewHandle } from '../chibi/preview-scene';
import { canWebGL } from '../chibi/webgl';

const COLOR_OF = { top: 'topColor', bottom: 'bottomColor', outfit: 'outfitColor' } as const;

/** AC-17.9: what the figure wears, in words, when the device cannot draw 3D. */
function ChoiceList({ figure }: { figure: DrawableFigure }) {
  const slots = WEARABLE_SLOTS.filter((s) =>
    figure.outfit === 'none' ? s !== 'outfit' : s !== 'top' && s !== 'bottom',
  );
  return (
    <dl className="fg-list">
      <div>
        <dt>{CHIBI_SLOTS.base.label}</dt>
        <dd>{figure.base === 'neutral' ? 'Mặc định' : chibiOptionLabel('base', figure.base)}</dd>
      </div>
      <div>
        <dt>Màu da</dt>
        <dd>{skinLabel(figure.skin)}</dd>
      </div>
      <div>
        <dt>{CHIBI_SLOTS.hair.label}</dt>
        <dd>
          {chibiOptionLabel('hair', figure.hair)} · {colorLabel(figure.hairColor)}
        </dd>
      </div>
      {slots.map((slot) => {
        const key =
          slot === 'top' || slot === 'bottom' || slot === 'outfit' ? COLOR_OF[slot] : null;
        return (
          <div key={slot}>
            <dt>{CHIBI_SLOTS[slot].label}</dt>
            <dd>
              {chibiOptionLabel(slot, figure[slot])}
              {key ? ` · ${colorLabel(figure[key])}` : ''}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

const mark = (name: string) => {
  if (typeof performance !== 'undefined' && typeof performance.mark === 'function')
    performance.mark(name);
};

/**
 * The 3D figure of "Nhân vật của tôi" (011 REQ-16): three.js is loaded only here. The stage is an image whose text
 * alternative lists the visible figure (NFR-10); without WebGL the choices are listed instead (AC-17.9). `interactive`
 * (the modal) adds dragging and "Xoay trái" / "Xoay phải" (AC-16.6); the S10 area is display-only (AC-16.1) and stops its
 * loop while `running` is false (the modal is open). Still under reduced motion (AC-16.16).
 */
export function FigurePreview({
  figure,
  interactive = false,
  running = true,
  readyMark,
}: {
  figure: DrawableFigure;
  interactive?: boolean;
  running?: boolean;
  /** Performance mark set once the figure is first drawn (NFR-9). */
  readyMark?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<PreviewHandle | null>(null);
  const still = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const first = useRef(figure);
  const runningRef = useRef(running);
  const markRef = useRef(readyMark);
  const stage = canWebGL() && !failed;

  useEffect(() => {
    const el = host.current;
    if (!el || !stage) return;
    let gone = false;
    import('../chibi/preview-scene')
      .then((m) => {
        if (gone) return;
        handle.current = m.mountPreview(el, first.current, { animate: !still, interactive });
        handle.current.setRunning(runningRef.current);
        if (markRef.current) mark(markRef.current);
      })
      .catch(() => {
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
      handle.current?.dispose();
      handle.current = null;
    };
  }, [still, stage, interactive]);

  useEffect(() => {
    first.current = figure;
    handle.current?.setFigure(figure);
  }, [figure]);

  useEffect(() => {
    runningRef.current = running;
    handle.current?.setRunning(running);
  }, [running]);

  if (!stage)
    return (
      <div className="fg-no3d">
        <p className="small">{M.no3d}</p>
        <ChoiceList figure={figure} />
      </div>
    );
  return (
    <div className="fg-preview">
      <div className="fg-stage" role="img" aria-label={describeFigure(figure)}>
        <div ref={host} className="fg-canvas" />
      </div>
      {interactive && (
        <div className="fg-turn">
          <Button variant="ghost" size="sm" onClick={() => handle.current?.rotateBy(-Math.PI / 4)}>
            <Icon name="back" size={16} />
            Xoay trái
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handle.current?.rotateBy(Math.PI / 4)}>
            Xoay phải
            <Icon name="fwd" size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}
