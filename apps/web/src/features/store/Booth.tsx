import { type DrawableFigure, type StoreItemDto, describeFigure } from '@sat/shared';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sharedImport } from '../../lib/load-with-retry';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import { ItemArt } from '../chibi/ItemArt';
import type { Scene3DFailure } from '../village/Scene3DError';
import type { BoothHandle, BoothLayout, Rect } from './booth-scene';
import { ShelfList } from './ShelfList';
import { tryOn } from './store-view';

interface BoothProps {
  items: readonly StoreItemDto[];
  selected: string | null;
  /** The saved figure trying on the chosen item (AC-19.1, AC-19.3). */
  figure: DrawableFigure;
  /** The saved figure (the try-ons of the shelf are built ahead from it, V26-99 P2-3). */
  saved: DrawableFigure;
  onPick: (id: string) => void;
  /**
   * The 3D booth cannot be shown (chunk after its retries, a throw, a context not restored within 3 s): the page shows
   * its 3D error screen (V26-96, V26-99 P3).
   */
  onFail: (reason: Scene3DFailure) => void;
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
 * The 3D shop booth of S24 (017 AC-18.1, AC-18.4, AC-18.5, AC-19.1, AC-21.2, AC-21.4, V26-99 P2-6): the DOM lays out the
 * stage and the shelf cells (the buttons are the shelf list of AC-21.1, prices float above each item's spot); the lazily
 * loaded scene draws boards, items and the figure behind them at the measured rectangles. For QA the booth carries
 * `data-booth` (loading | ready), `data-shelf`, `data-highlight`, `data-tryon`, `data-animate`, `data-still` (`reduced` or
 * empty — a slow device no longer stops the motion) and, from the scene, `data-fps` and `data-quality`.
 */
export function Booth({ items, selected, figure, saved, onPick, onFail }: BoothProps) {
  const root = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const handle = useRef<BoothHandle | null>(null);
  const reduced = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  // AC-21.4: still only when the HV asks for less motion (a slow device lowers its quality instead, V26-99 P2-6)
  const animate = !reduced;
  // what the lazily mounted scene starts with (read when the chunk has loaded)
  const first = useRef({ animate, figure, onFail });
  useEffect(() => {
    first.current = { animate, figure, onFail };
  }, [animate, figure, onFail]);

  // V26-99 round 2: an item's picture is serialised once (every new group / try-on serialised all of them again)
  const markup = useRef(new Map<string, string>());
  const measure = useCallback(() => {
    const el = root.current;
    if (!el || !handle.current || !stage.current || !shelf.current) return;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    let css: CSSStyleDeclaration | null = null;
    const spots = [...el.querySelectorAll<HTMLElement>('[data-spot]')].map((spot) => {
      const id = spot.dataset['spot'] ?? '';
      let pic = markup.current.get(id);
      if (pic === undefined) {
        const svg = art.current?.querySelector<SVGElement>(`svg[data-item="${id}"]`);
        css ??= getComputedStyle(el);
        pic = svg ? artMarkup(svg, css) : '';
        if (pic) markup.current.set(id, pic);
      }
      return { id, rect: relative(spot.getBoundingClientRect(), box), art: pic };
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
    sharedImport('booth-scene', () => import('./booth-scene'))
      .then((m) => {
        if (gone) return;
        try {
          handle.current = m.mountBooth(el, qa, {
            animate: first.current.animate,
            onReady: () => setReady(true),
            onFail: (reason) => first.current.onFail(reason),
          });
          handle.current.setFigure(first.current.figure);
          measure();
        } catch (err) {
          console.error('S24: the 3D booth could not be built', err);
          handle.current?.dispose();
          handle.current = null;
          first.current.onFail('init');
        }
      })
      .catch(() => {
        // the chunk, after its retries (P3-2)
        if (!gone) first.current.onFail('chunk');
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

  // AC-18.5: the shelves of a new choice (the figure and the detail stay) — measured when the items change, not on every
  // render of the page (a try-on re-rendered it with an equal list)
  const shelfKey = JSON.stringify(items);
  useLayoutEffect(() => {
    measure();
  }, [shelfKey, measure]);

  useEffect(() => {
    handle.current?.setFigure(figure);
  }, [figure]);

  // the try-ons of this shelf, built ahead once the booth is drawn (P2-3)
  useEffect(() => {
    if (ready) handle.current?.prefetch(items.map((i) => tryOn(saved, i.id)));
  }, [ready, items, saved]);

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
      data-still={reduced ? 'reduced' : ''}
    >
      <div ref={mount} className="booth__canvas" aria-hidden="true" />
      <div ref={stage} className="booth__stage" role="img" aria-label={describeFigure(figure)} />
      <div ref={shelf} className="booth__shelves">
        <ShelfList items={items} selected={selected} onPick={onPick} onFocusItem={setFocused} />
      </div>
      <div ref={art} className="booth__art" hidden>
        {items.map((i) => (
          <ItemArt key={i.id} itemId={i.id} size={48} />
        ))}
      </div>
    </div>
  );
}
