import {
  CHIBI_COLORS,
  CHIBI_SLOTS,
  type DrawableFigure,
  PROFILE_MESSAGES as M,
  describeFigure,
} from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { Button, Icon } from '../../components';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import type { PreviewHandle } from '../chibi/preview-scene';
import { canWebGL } from '../chibi/webgl';

const label = (slot: keyof typeof CHIBI_SLOTS, id: string) =>
  CHIBI_SLOTS[slot].options.find((o) => o.id === id)?.label ?? id;
const color = (id: string) => CHIBI_COLORS.find((c) => c.id === id)?.label ?? id;

/** AC-17.9: what is chosen, in words, when the device cannot draw 3D. */
function ChoiceList({ figure }: { figure: DrawableFigure }) {
  return (
    <dl className="fg-list">
      <div>
        <dt>Nhân vật gốc</dt>
        <dd>{figure.base === 'neutral' ? 'Mặc định' : label('base', figure.base)}</dd>
      </div>
      <div>
        <dt>Tóc</dt>
        <dd>
          {label('hair', figure.hair)} · {color(figure.hairColor)}
        </dd>
      </div>
      <div>
        <dt>Nón</dt>
        <dd>{label('hat', figure.hat)}</dd>
      </div>
      <div>
        <dt>Áo</dt>
        <dd>
          {label('top', figure.top)} · {color(figure.topColor)}
        </dd>
      </div>
      <div>
        <dt>Quần / Váy</dt>
        <dd>
          {label('bottom', figure.bottom)} · {color(figure.bottomColor)}
        </dd>
      </div>
      <div>
        <dt>Phụ kiện</dt>
        <dd>{label('accessory', figure.accessory)}</dd>
      </div>
      <div>
        <dt>Giày dép</dt>
        <dd>{label('shoes', figure.shoes)}</dd>
      </div>
    </dl>
  );
}

/**
 * The 3D preview of "Nhân vật của tôi" (AC-16.1, AC-16.4, AC-16.6): three.js is loaded only here. The wrapper is an image
 * whose text alternative lists the figure (NFR-10); without WebGL the choices are listed instead (AC-17.9).
 */
export function FigurePreview({ figure }: { figure: DrawableFigure }) {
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
    import('../chibi/preview-scene')
      .then((m) => {
        if (!gone) handle.current = m.mountPreview(el, first.current, { animate: !still });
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
    </div>
  );
}
