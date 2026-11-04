import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../../components';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import {
  VILLAGE_ITEMS,
  VILLAGE_TEXT,
  focusSoon,
  itemLabel,
  type ItemId,
  type VillageItem,
} from './village-items';
import type { Anchor, VillageHandle, VillageViewState } from './village-scene';

/** A press that moved more than this is a drag, never a tap (AC-5.4, AC-5.5). */
const TAP_PX = 10;

export type MapScene = 'loading' | '3d' | 'still';

/**
 * The 3D village of S26 (019 REQ-4, REQ-5, AC-11.1, AC-11.2, AC-11.5, AC-11.6): the lazily loaded scene draws the map; the
 * DOM draws each building's floating name as a button at the building's projected top — these buttons, in §7 order, are
 * the equivalent list (Tab, arrows, Enter, Space). Drag pans, wheel / pinch / the two buttons zoom; a press that moved
 * more than 10 px never selects. `[data-village]` carries the view for QA.
 */
export function VillageMap({
  playing,
  busy,
  focusItem,
  insets,
  onSelect,
  onFail,
  onScene,
}: {
  playing: boolean;
  /** The loading screen is up: selections are ignored (AC-7.3). */
  busy: boolean;
  /** Building that gets the focus when the map opens (back from S27 / S24 — AC-8.5, NFR-6). */
  focusItem: ItemId | null;
  insets: { top: number; bottom: number };
  onSelect: (item: VillageItem, el: HTMLElement | null) => void;
  onFail: () => void;
  onScene: (scene: MapScene) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<VillageHandle | null>(null);
  const labels = useRef(new Map<ItemId, HTMLButtonElement>());
  const reduced = usePrefersReducedMotion();
  const [slow, setSlow] = useState(false);
  const [view, setView] = useState<VillageViewState | null>(null);
  const [ready, setReady] = useState(false);
  const [highlight, setHighlight] = useState<ItemId | null>(null);
  const still = reduced || slow;
  const gesture = useRef({ moved: false, x: 0, y: 0, lastX: 0, lastY: 0, pinch: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const live = useRef({ onSelect, busy, onFail, onScene, still, insets });
  useEffect(() => {
    live.current = { onSelect, busy, onFail, onScene, still, insets };
  });

  // QA state on the root (AC-4.*, AC-5.*): written without re-rendering
  const qa = useRef({
    scene: 'loading' as MapScene,
    view: null as VillageViewState | null,
    highlight: null as ItemId | null,
  });
  const writeQa = () => {
    root.current?.setAttribute(
      'data-village',
      JSON.stringify({
        scene: qa.current.scene,
        ...(qa.current.view ?? {}),
        highlight: qa.current.highlight,
        fps: handle.current?.fps() ?? 0,
      }),
    );
  };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    import('./village-scene')
      .then((m) => {
        if (gone) return;
        try {
          handle.current = m.mountVillage(el, {
            items: VILLAGE_ITEMS,
            moving: !live.current.still,
            insets: live.current.insets,
            onView: (anchors: Record<ItemId, Anchor>, v: VillageViewState) => {
              for (const [id, a] of Object.entries(anchors) as [ItemId, Anchor][]) {
                const label = labels.current.get(id);
                if (label)
                  label.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, -100%)`;
              }
              qa.current.view = v;
              writeQa();
              setView((old) =>
                old &&
                old.zoom === v.zoom &&
                old.target[0] === v.target[0] &&
                old.target[1] === v.target[1]
                  ? old
                  : v,
              );
            },
            onStall: () => setSlow(true),
            onError: () => live.current.onFail(),
          });
        } catch {
          live.current.onFail();
          return;
        }
        setReady(true);
        qa.current.scene = live.current.still ? 'still' : '3d';
        writeQa();
        live.current.onScene(qa.current.scene);
      })
      .catch(() => {
        if (!gone) live.current.onFail();
      });
    const sizes = new ResizeObserver(() => handle.current?.resize());
    sizes.observe(el);
    const timer = window.setInterval(writeQa, 1000);
    return () => {
      gone = true;
      sizes.disconnect();
      window.clearInterval(timer);
      handle.current?.dispose();
      handle.current = null;
    };
    // mounted once; motion and highlight are switched below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handle.current?.setMoving(!still);
    if (!handle.current) return;
    qa.current.scene = still ? 'still' : '3d';
    writeQa();
    live.current.onScene(qa.current.scene);
  }, [still, ready]);

  useEffect(() => {
    handle.current?.setHighlight(highlight);
    qa.current.highlight = highlight;
    writeQa();
  }, [highlight, ready]);

  // focus the building we came back to, else nothing here (the page focuses its title)
  useEffect(() => {
    if (focusItem) focusSoon(() => labels.current.get(focusItem));
  }, [focusItem]);

  // wheel zoom needs a non-passive listener to keep the page from scrolling
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!handle.current) return;
      e.preventDefault();
      const box = el.getBoundingClientRect();
      handle.current.zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, {
        x: e.clientX - box.left,
        y: e.clientY - box.top,
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const point = (e: React.PointerEvent) => {
    const box = root.current?.getBoundingClientRect();
    return { x: e.clientX - (box?.left ?? 0), y: e.clientY - (box?.top ?? 0) };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.village-zoom')) return;
    const p = point(e);
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (pointers.current.size === 1) {
      g.moved = false;
      g.x = g.lastX = p.x;
      g.y = g.lastY = p.y;
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      g.pinch = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
      g.moved = true;
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const p = point(e);
    const g = gesture.current;
    if (!pointers.current.has(e.pointerId)) {
      // a mouse moving over the map: highlight the building under it (AC-4.5)
      if (e.pointerType === 'mouse' && handle.current) {
        const target = e.target as HTMLElement;
        if (!target.closest('.village-label')) setHighlight(handle.current.pick(p.x, p.y));
      }
      return;
    }
    pointers.current.set(e.pointerId, p);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      if (!a || !b || !handle.current) return;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (g.pinch > 0)
        handle.current.zoomBy(d / g.pinch, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      g.pinch = d;
      return;
    }
    if (!g.moved && Math.hypot(p.x - g.x, p.y - g.y) > TAP_PX) {
      g.moved = true;
      root.current?.setPointerCapture(e.pointerId);
    }
    if (g.moved) handle.current?.panBy(p.x - g.lastX, p.y - g.lastY);
    g.lastX = p.x;
    g.lastY = p.y;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const had = pointers.current.delete(e.pointerId);
    if (!had || pointers.current.size > 0) return;
    const g = gesture.current;
    const target = e.target as HTMLElement;
    // a tap on the building itself (its label handles its own click)
    if (
      !g.moved &&
      !target.closest('.village-label') &&
      !target.closest('.village-zoom') &&
      handle.current
    ) {
      const p = point(e);
      const id = handle.current.pick(p.x, p.y);
      const item = VILLAGE_ITEMS.find((i) => i.id === id);
      if (item) select(item, labels.current.get(item.id) ?? null);
    }
  };

  const select = (item: VillageItem, el: HTMLElement | null) => {
    if (live.current.busy) return;
    live.current.onSelect(item, el);
  };

  // AC-11.1: arrows move along the list in §7 order
  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    const step = keys[e.key];
    if (step === undefined) return;
    const order = VILLAGE_ITEMS.map((i) => labels.current.get(i.id));
    const at = order.findIndex((el) => el === document.activeElement);
    if (at < 0) return;
    e.preventDefault();
    order[(at + step + order.length) % order.length]?.focus();
  };

  const zoom = view?.zoom ?? 1;
  return (
    <div
      ref={root}
      className="village-map"
      data-village='{"scene":"loading"}'
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !pointers.current.size) setHighlight(null);
      }}
    >
      <div ref={host} className="village-map__canvas" aria-hidden="true" />
      <ul
        className={ready ? 'village-labels' : 'village-labels village-labels--waiting'}
        aria-label={VILLAGE_TEXT.listLabel}
        onKeyDown={onKeyDown}
      >
        {VILLAGE_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              ref={(el) => {
                if (el) labels.current.set(item.id, el);
                else labels.current.delete(item.id);
              }}
              className={`village-label village-label--${item.kind}`}
              data-item={item.id}
              data-store-opener={item.kind === 'store' ? 'village' : undefined}
              aria-label={itemLabel(item, playing)}
              onClick={(e) => {
                if (gesture.current.moved) return;
                select(item, e.currentTarget);
              }}
              onFocus={() => {
                setHighlight(item.id);
                handle.current?.reveal(item.id);
              }}
              onBlur={() => setHighlight(null)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setHighlight(item.id);
              }}
            >
              {item.kind === 'soon' && <Icon name="lock" size={14} />}
              <span className="village-label__name">{item.name}</span>
              {item.id === 'quiz' && playing && (
                <span className="village-label__chip">{VILLAGE_TEXT.playing}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <div className="village-zoom">
        <button
          type="button"
          className="village-zoom__btn"
          aria-label={VILLAGE_TEXT.zoomIn}
          title={VILLAGE_TEXT.zoomIn}
          disabled={!ready || zoom >= 2.99}
          onClick={() => handle.current?.zoomBy(1.4)}
        >
          <Icon name="plus" size={20} />
        </button>
        <button
          type="button"
          className="village-zoom__btn"
          aria-label={VILLAGE_TEXT.zoomOut}
          title={VILLAGE_TEXT.zoomOut}
          disabled={!ready || zoom <= 1.01}
          onClick={() => handle.current?.zoomBy(1 / 1.4)}
        >
          <span aria-hidden="true" className="village-zoom__minus" />
        </button>
      </div>
    </div>
  );
}
