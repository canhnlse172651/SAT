import { type DrawableFigure, type StoreItemDto, describeFigure } from '@sat/shared';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import { ItemArt } from '../chibi/ItemArt';
import type { BoothHandle, BoothLayout, Rect } from './booth-scene';
import { ShelfList } from './ShelfList';

interface BoothProps {
  items: readonly StoreItemDto[];
  selected: string | null;
  /** The saved figure trying on the chosen item (AC-19.1, AC-19.3). */
  figure: DrawableFigure;
  onPick: (id: string) => void;
  /** AC-21.3: the 3D booth cannot be shown (chunk, context or frame failure). */
  onFail: () => void;
}

const relative = (r: DOMRect, to: DOMRect): Rect => ({
  x: r.left - to.left,
  y: r.top - to.top,
  w: r.width,
  h: r.height,
});

/** The picture of an item as standalone SVG markup with the design tokens resolved (an image has no CSS variables). */
function artMarkup(svg: SVGElement, css: CSSStyleDeclaration): string {
  // a resolved font stack comes back with double quotes, which would end the attribute it sits in
  return new XMLSerializer()
    .serializeToString(svg)
    .replace(
      /var\((--[\w-]+)\)/g,
      (_, name: string) => css.getPropertyValue(name).trim().replaceAll('"', "'") || 'gray',
    );
}

/**
 * The 3D shop booth of S24 (017 AC-18.1, AC-18.4, AC-18.5, AC-19.1, AC-21.2, AC-21.4, AC-21.5): the DOM lays out the
 * stage and the shelf cells (the buttons are the shelf list of AC-21.1, prices float above each item's spot); the lazily
 * loaded scene draws boards, items and the figure behind them at the measured rectangles. For QA the booth carries
 * `data-booth` (loading | ready), `data-shelf`, `data-highlight`, `data-tryon`, `data-animate`, `data-still` and `data-fps`.
 */
export function Booth({ items, selected, figure, onPick, onFail }: BoothProps) {
  const root = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const handle = useRef<BoothHandle | null>(null);
  const reduced = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const animate = !reduced && !slow;
  // what the lazily mounted scene starts with (read when the chunk has loaded)
  const first = useRef({ animate, figure, onFail });
  useEffect(() => {
    first.current = { animate, figure, onFail };
  }, [animate, figure, onFail]);

  const measure = useCallback(() => {
    const el = root.current;
    if (!el || !handle.current || !stage.current || !shelf.current) return;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const css = getComputedStyle(el);
    const spots = [...el.querySelectorAll<HTMLElement>('[data-spot]')].map((spot) => {
      const id = spot.dataset['spot'] ?? '';
      const svg = art.current?.querySelector<SVGElement>(`svg[data-item="${id}"]`);
      return {
        id,
        rect: relative(spot.getBoundingClientRect(), box),
        art: svg ? artMarkup(svg, css) : '',
      };
    });
    const layout: BoothLayout = {
      width: box.width,
      height: box.height,
      stage: relative(stage.current.getBoundingClientRect(), box),
      shelves: relative(shelf.current.getBoundingClientRect(), box),
      spots,
    };
    handle.current.setLayout(layout);
  }, []);

  useEffect(() => {
    const el = mount.current;
    const qa = root.current;
    if (!el || !qa) return;
    let gone = false;
    import('./booth-scene')
      .then((m) => {
        if (gone) return;
        handle.current = m.mountBooth(el, qa, {
          animate: first.current.animate,
          onReady: () => setReady(true),
          onSlow: () => setSlow(true),
          onFail: () => first.current.onFail(),
        });
        handle.current.setFigure(first.current.figure);
        measure();
      })
      .catch(() => {
        if (!gone) first.current.onFail();
      });
    const sizes = new ResizeObserver(() => measure());
    sizes.observe(qa);
    return () => {
      gone = true;
      sizes.disconnect();
      handle.current?.dispose();
      handle.current = null;
    };
  }, [measure]);

  // AC-18.5: the shelves of a new choice (the figure and the detail stay)
  useLayoutEffect(() => {
    measure();
  }, [items, measure]);

  useEffect(() => {
    handle.current?.setFigure(figure);
  }, [figure]);

  useEffect(() => {
    handle.current?.setHighlight(focused ?? selected);
  }, [focused, selected]);

  useEffect(() => {
    handle.current?.setAnimate(animate);
  }, [animate]);

  return (
    <div
      ref={root}
      className="booth"
      data-booth={ready ? 'ready' : 'loading'}
      data-shelf={items.map((i) => i.id).join(',')}
      data-highlight={focused ?? selected ?? ''}
      data-tryon={describeFigure(figure)}
      data-animate={String(animate)}
      data-still={reduced ? 'reduced' : slow ? 'slow' : ''}
    >
      <div ref={mount} className="booth__canvas" aria-hidden="true" />
      <div ref={stage} className="booth__stage" role="img" aria-label={describeFigure(figure)} />
      <div ref={shelf} className="booth__shelves">
        <ShelfList
          items={items}
          selected={selected}
          variant="3d"
          onPick={onPick}
          onFocusItem={setFocused}
        />
      </div>
      <div ref={art} className="booth__art" hidden>
        {items.map((i) => (
          <ItemArt key={i.id} itemId={i.id} size={48} />
        ))}
      </div>
    </div>
  );
}
