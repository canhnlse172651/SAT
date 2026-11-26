import type { DestinationId, DrawableFigure } from '@sat/shared';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../../components';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import type { Anchor, OthersView, VillageHandle, VillageViewState } from './city-scene';
import { useProgressStore } from '../conversation/progress-store';
import { useStoryStore } from '../conversation/story-store';
import { topicBadge } from '../conversation/topic-badge';
import { DirectionsMenu, GUIDE_MENU_ID } from './DirectionsMenu';
import { NAME_SIZE, raiseNames } from './labels';
import {
  DESTINATIONS,
  VILLAGE_ITEMS,
  VILLAGE_TEXT,
  focusSoon,
  itemLabel,
  type Destination,
  type ItemId,
  type VillageItem,
} from './village-items';

/** A press that moved more than this is a drag, never a tap (AC-5.4, AC-5.5, AC-12.3). */
const TAP_PX = 10;
/** The touch area of a floating name (NFR-4), larger than the compact pill drawn. */
const TOUCH_PX = 44;
/** The whole "Chỉ đường" menu (village.css: 6 px padding, 44 px rows, 2 px bands between them, a 1 px edge) — NFR-10; 022 V26-57: nine rows ≤ 70 % of 640 px. */
const GUIDE_HEIGHT = DESTINATIONS.length * 44 + (DESTINATIONS.length - 1) * 2 + 2 * 6 + 2;
/** The band under the bar where 023's round "Nhiệm vụ" button stands (48 px + 8 px gap): the menu keeps out of it. */
const MISSIONS_BAND = 56;

export type MapScene = 'loading' | '3d' | 'still';

/**
 * The 3D city of S26 (019 REQ-4, REQ-5, REQ-11 – REQ-13): the lazily loaded scene draws the town and the HV's walking
 * chibi; the DOM draws each building's floating name as a button at the building's projected top — these buttons, in §7
 * order, are the equivalent list (Tab, arrows, Enter, Space act at once, AC-11.1). A tap on the ground walks the chibi
 * there, a tap on a building or its name walks it to the door and then acts (AC-12.6); drag pans, wheel / pinch / the
 * buttons zoom, "Về nhân vật" centres the chibi, "Chỉ đường" lists the destinations and walks the chibi to the chosen
 * one without acting (REQ-14, REQ-15). `[data-village]` carries the view and the chibi for QA.
 */
export function VillageMap({
  playing,
  busy,
  focusItem,
  figure,
  halt,
  dialogOpen,
  insets,
  onSelect,
  onFail,
  onScene,
  onHandle,
  onWalk,
  onOthers,
  onOtherTap,
  onGuideOpen,
}: {
  playing: boolean;
  /** The loading screen is up: taps are ignored (AC-7.3). */
  busy: boolean;
  /** Building the HV came back from: its name gets the focus and the chibi stands at its door (AC-8.5, AC-12.2). */
  focusItem: ItemId | null;
  /** The HV's figure (011), or the default one; null until known. */
  figure: DrawableFigure | null;
  /** Changes when "Lịch sử xu" opens: a walk to open a building stops (AC-12.9). */
  halt: number;
  /** "Lịch sử xu" or another dialog (020's invitation) is open: the "Chỉ đường" panel closes (AC-14.6). */
  dialogOpen: boolean;
  insets: { top: number; bottom: number; left?: number };
  onSelect: (item: VillageItem, el: HTMLElement | null, via?: 'walk' | 'list' | 'card') => void;
  onFail: () => void;
  onScene: (scene: MapScene) => void;
  /** 020: the scene, once mounted (null when gone) — the online layer draws the other HVs through it. */
  onHandle?: (handle: VillageHandle | null) => void;
  onWalk?: (to: { x: number; z: number } | null) => void;
  onOthers?: (view: OthersView) => void;
  /** 020 AC-3.1: a tap on another HV opens their card (the own chibi does not walk). */
  onOtherTap?: (id: string) => void;
  /** 023 AC-7.4: "Chỉ đường" opening closes the missions panel. */
  onGuideOpen?: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<VillageHandle | null>(null);
  const labels = useRef(new Map<ItemId, HTMLButtonElement>());
  // 022 AC-2.2: the HV's own "{x}/3" of each topic building
  const best = useProgressStore((st) => st.best);
  const story = useStoryStore((st) => st.progress);
  const reduced = usePrefersReducedMotion();
  const [slow, setSlow] = useState(false);
  const [zoom, setZoom] = useState(0.5);
  const [ready, setReady] = useState(false);
  const [highlight, setHighlight] = useState<ItemId | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  // V26-49: the 3D icons of the "Chỉ đường" destinations, drawn by the scene after the map shows (AC-14.7, AC-14.8)
  const [icons, setIcons] = useState<Partial<Record<DestinationId, string>>>({});
  // where the popover sits: left of the map buttons, its bottom on the "Chỉ đường" button's (px from the map's edges)
  const [guideAt, setGuideAt] = useState({ right: 12, bottom: 240, maxHeight: 400 });
  const guideButton = useRef<HTMLButtonElement>(null);
  const guideOpenRef = useRef(false);
  const still = reduced || slow;
  // swallow: the press closed the "Chỉ đường" panel — it walks to nothing and selects nothing (AC-14.5)
  const gesture = useRef({
    moved: false,
    x: 0,
    y: 0,
    lastX: 0,
    lastY: 0,
    pinch: 0,
    swallow: false,
  });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  // the last mouse point over the map and the frame that will pick the building under it
  const hoverAt = useRef<{ p: { x: number; y: number } | null; raf: number }>({ p: null, raf: 0 });
  useEffect(() => () => cancelAnimationFrame(hoverAt.current.raf), []);
  const live = useRef({
    onSelect,
    busy,
    onFail,
    onScene,
    still,
    insets,
    focusItem,
    onHandle,
    onWalk,
    onOthers,
    onOtherTap,
  });
  useEffect(() => {
    live.current = {
      onSelect,
      busy,
      onFail,
      onScene,
      still,
      insets,
      focusItem,
      onHandle,
      onWalk,
      onOthers,
      onOtherTap,
    };
  });

  // QA state on the root: written without re-rendering
  const qa = useRef({ scene: 'loading' as MapScene, view: null as VillageViewState | null });
  const highlightRef = useRef<ItemId | null>(null);
  // the floating names' sizes (measured once, again when the "Đang chơi dở" chip changes) and how far each is raised
  const sizes = useRef(new Map<ItemId, { w: number; h: number }>());
  const lifts = useRef<Record<string, number>>({});
  // what each floating name was last given, so a frame writes only what changed
  const placed = useRef(new Map<ItemId, { transform: string; up: number; under: boolean }>());
  const nameSize = (id: ItemId): { w: number; h: number } => {
    const known = sizes.current.get(id);
    if (known) return known;
    const el = labels.current.get(id);
    const size = el && el.offsetWidth ? { w: el.offsetWidth, h: el.offsetHeight } : NAME_SIZE;
    if (el && el.offsetWidth) sizes.current.set(id, size);
    return size;
  };
  const writeQa = () => {
    const h = handle.current;
    const city = h?.qa();
    root.current?.setAttribute(
      'data-village',
      JSON.stringify({
        scene: qa.current.scene,
        ...(qa.current.view ?? {}),
        highlight:
          city?.pending ??
          (city?.guide && VILLAGE_ITEMS.some((i) => i.id === city.guide) ? city.guide : null) ??
          highlightRef.current,
        labels: lifts.current,
        fps: h?.fps() ?? 0,
        ...(city ?? {}),
      }),
    );
  };

  const select = (item: VillageItem, via: 'walk' | 'list' = 'walk') => {
    if (live.current.busy) return;
    live.current.onSelect(item, labels.current.get(item.id) ?? null, via);
  };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    import('./city-scene')
      .then((m) => {
        if (gone) return;
        try {
          handle.current = m.mountVillage(el, {
            items: VILLAGE_ITEMS,
            moving: !live.current.still,
            insets: () => live.current.insets,
            start: live.current.focusItem,
            onView: (anchors: Record<ItemId, Anchor>, v: VillageViewState) => {
              // AC-4.6: a name that would overlap an earlier one (§7 order) is raised, joined by a stem
              // the compact names keep a 44 px touch area (village.css ::before): raise by that area so two never overlap
              const lift = raiseNames(
                VILLAGE_ITEMS.map((item) => {
                  const a = anchors[item.id];
                  const size = nameSize(item.id);
                  const pad = Math.max(0, (TOUCH_PX - size.h) / 2);
                  return { id: item.id, x: a.x, y: a.y + pad, w: size.w, h: size.h + 2 * pad };
                }),
              );
              lifts.current = lift;
              // the bar's pills are see-through: a name that slides up into the bar's band is hidden there, as the
              // opaque bar used to cover it (it shows again below the bar; keyboard focus reveals the building)
              // (the bar's 8 px bottom padding is clear of its pills: a name may reach into it)
              const barBottom = live.current.insets.top - 8;
              // on whole device pixels (the blurred pills shimmer between pixels while the map is dragged) and only
              // what changed: this runs on every frame of a drag
              const dpr = window.devicePixelRatio || 1;
              const snap = (n: number) => Math.round(n * dpr) / dpr;
              for (const [id, a] of Object.entries(anchors) as [ItemId, Anchor][]) {
                const label = labels.current.get(id);
                if (!label) continue;
                const up = lift[id] ?? 0;
                const transform = `translate(${snap(a.x)}px, ${snap(a.y - up)}px) translate(-50%, -100%)`;
                const under = a.y - up - nameSize(id).h < barBottom;
                const was = placed.current.get(id);
                if (was?.transform !== transform) label.style.transform = transform;
                if (was?.up !== up) {
                  label.style.setProperty('--lift', `${up}px`);
                  label.style.zIndex = String(1000 - up);
                  label.toggleAttribute('data-raised', up > 0);
                }
                if (was?.under !== under) label.toggleAttribute('data-under-bar', under);
                placed.current.set(id, { transform, up, under });
              }
              qa.current.view = v;
              // while a drag goes on, the QA state is written by the timer and at the end of the drag
              if (!pointers.current.size || !gesture.current.moved) writeQa();
              setZoom(v.zoom);
            },
            onArrive: (id) => {
              const item = VILLAGE_ITEMS.find((i) => i.id === id);
              if (item) select(item);
            },
            onStall: () => setSlow(true),
            onError: () => live.current.onFail(),
            onWalk: (to) => live.current.onWalk?.(to),
            onOthers: (view) => live.current.onOthers?.(view),
            onIcons: (drawn) => setIcons(drawn),
          });
          live.current.onHandle?.(handle.current);
        } catch (err) {
          // the 2D page takes over (AC-11.3); the cause stays in the console for diagnosis
          console.error('S26: the 3D map could not be built', err);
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
    const timer = window.setInterval(writeQa, 150);
    return () => {
      gone = true;
      sizes.disconnect();
      window.clearInterval(timer);
      live.current.onHandle?.(null);
      handle.current?.dispose();
      handle.current = null;
    };
    // mounted once; motion, figure and highlight are switched below
  }, []);

  // the "Đang chơi dở" chip changes the size of a name: measure again and re-place the names (AC-4.4, AC-4.6)
  useEffect(() => {
    sizes.current.clear();
    handle.current?.resize();
  }, [playing, ready]);

  useEffect(() => {
    handle.current?.setMoving(!still);
    if (!handle.current) return;
    qa.current.scene = still ? 'still' : '3d';
    live.current.onScene(qa.current.scene);
  }, [still, ready]);

  useEffect(() => {
    highlightRef.current = highlight;
    handle.current?.setHighlight(highlight);
  }, [highlight, ready]);

  useEffect(() => {
    if (figure && ready) handle.current?.setFigure(figure);
  }, [figure, ready]);

  // the page's bar can wrap (narrow phones), a 020 panel can dock: measure the zoom range again (the level is kept)
  useEffect(() => {
    handle.current?.resize();
  }, [insets.top, insets.bottom, insets.left]);

  // AC-12.9: "Lịch sử xu" stops a walk to a building and forgets its action (other walks go on)
  useEffect(() => {
    if (halt) handle.current?.cancelPending();
  }, [halt]);

  /* ---------- "Chỉ đường" (REQ-14, REQ-15) ---------- */
  const closeGuide = (refocus: boolean) => {
    guideOpenRef.current = false;
    setGuideOpen(false);
    if (refocus) requestAnimationFrame(() => guideButton.current?.focus());
  };
  /**
   * AC-14.3 (V26-49, V26-50): the menu grows up from the round button, its right edge on the button's, when all its rows
   * fit there (NFR-10); otherwise it opens beside the button column, where there is more room — a window still too low
   * (a phone held sideways) scrolls it without a scrollbar (AC-14.9). Never under the bar, ≤ 70 % high.
   */
  const openGuide = () => {
    const box = root.current?.getBoundingClientRect();
    const btn = guideButton.current?.getBoundingClientRect();
    const group = guideButton.current?.parentElement?.getBoundingClientRect();
    if (box && btn && group) {
      // 023 AC-4.1 / NFR-8: the "Nhiệm vụ" button sits in the band right under the bar — the menu never covers it
      const topBase = box.top + live.current.insets.top + 8;
      // above the button the menu's right edge is under 023's "Nhiệm vụ" button: keep out of its band; beside the
      // column it is left of that button, so the whole height under the bar is usable (022 AC-24.4: ≥ 5 rows at 360 px)
      const top = topBase + MISSIONS_BAND;
      const cap = box.height * 0.7;
      const above = btn.top - 8 - top;
      if (above >= Math.min(GUIDE_HEIGHT, cap) || above >= group.bottom - topBase)
        setGuideAt({
          right: box.right - btn.right,
          bottom: box.bottom - btn.top + 8,
          maxHeight: Math.min(cap, above),
        });
      else
        setGuideAt({
          right: box.right - group.left + 8,
          bottom: box.bottom - group.bottom,
          maxHeight: Math.min(cap, group.bottom - topBase),
        });
    }
    guideOpenRef.current = true;
    setGuideOpen(true);
    onGuideOpen?.();
  };
  const choose = (d: Destination) => {
    closeGuide(true);
    if (live.current.busy) return;
    // a walk to the destination with the camera following; nothing happens when the chibi already stands there
    handle.current?.guideTo(d.id);
  };
  // AC-14.6: "Lịch sử xu" or a dialog of 020 closes the panel (never both at once)
  useEffect(() => {
    if (dialogOpen && guideOpenRef.current) closeGuide(false);
  }, [dialogOpen]);
  // AC-14.5: a press anywhere outside the panel closes it; a press on another button still acts
  useEffect(() => {
    if (!guideOpen) return;
    const onPress = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      // presses on the map and its buttons are handled by the map below; elsewhere (the bar, 020's panels) the pressed
      // control acts and keeps the focus
      if (!t || root.current?.contains(t)) return;
      closeGuide(false);
    };
    document.addEventListener('pointerdown', onPress, true);
    return () => document.removeEventListener('pointerdown', onPress, true);
  }, [guideOpen]);

  // focus the building we came back to, else nothing here (the page focuses its title)
  useEffect(() => {
    if (focusItem) focusSoon(() => labels.current.get(focusItem));
  }, [focusItem]);

  // wheel zoom needs a non-passive listener to keep the page from scrolling
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      // the wheel over the "Chỉ đường" menu scrolls the menu, never the map (AC-14.9, AC-16.4)
      if ((e.target as Element | null)?.closest?.('.village-guide')) return;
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
  const onControls = (t: EventTarget) =>
    (t as HTMLElement).closest('.village-zoom, .village-guide') !== null;

  const onPointerDown = (e: React.PointerEvent) => {
    const t = e.target as HTMLElement;
    // AC-14.5: a press outside the open "Chỉ đường" panel closes it — a map button still acts, a press on the map itself
    // sets no target and selects nothing (focus goes back to "Chỉ đường")
    const closing =
      guideOpenRef.current && !t.closest('.village-guide') && !guideButton.current?.contains(t);
    if (closing) closeGuide(false);
    if (onControls(t)) return;
    const p = point(e);
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (pointers.current.size === 1) {
      g.swallow = closing;
      if (closing) requestAnimationFrame(() => guideButton.current?.focus());
    }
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
      // a mouse moving over the map: highlight the building under it (AC-4.5) — one pick per frame at most
      if (e.pointerType === 'mouse' && handle.current) {
        const target = e.target as HTMLElement;
        if (target.closest('.village-label') || onControls(target)) return;
        hoverAt.current.p = p;
        if (!hoverAt.current.raf)
          hoverAt.current.raf = requestAnimationFrame(() => {
            hoverAt.current.raf = 0;
            const at = hoverAt.current.p;
            // a press started meanwhile: the drag owns the pointer
            if (at && handle.current && !pointers.current.size)
              setHighlight(handle.current.pick(at.x, at.y));
          });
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
    if (g.moved) writeQa();
    const target = e.target as HTMLElement;
    // a tap (not a drag) on the map itself; a floating name handles its own click
    if (
      g.moved ||
      g.swallow ||
      target.closest('.village-label') ||
      onControls(target) ||
      !handle.current
    )
      return;
    if (live.current.busy) return;
    const p = point(e);
    const other = live.current.onOtherTap ? handle.current.pickOther(p.x, p.y) : null;
    if (other) {
      live.current.onOtherTap?.(other);
      return;
    }
    const id = handle.current.pick(p.x, p.y);
    if (id) handle.current.walkToItem(id);
    else handle.current.walkToPoint(p.x, p.y);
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
        if (e.pointerType !== 'mouse' || pointers.current.size) return;
        cancelAnimationFrame(hoverAt.current.raf);
        hoverAt.current.raf = 0;
        setHighlight(null);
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
              aria-label={itemLabel(
                item,
                playing,
                item.topic ? topicBadge(item.topic, best, story) : undefined,
              )}
              onClick={(e) => {
                if (live.current.busy) return;
                // a press that ended a drag or closed "Chỉ đường" is not a click; a key press never is either
                if (e.detail !== 0 && (gesture.current.moved || gesture.current.swallow)) return;
                if (e.detail === 0 || !handle.current) {
                  // keyboard (Enter / Space): the list acts at once, the walk stops (AC-11.1, AC-12.9)
                  handle.current?.stop();
                  select(item, 'list');
                } else {
                  // a click or a tap on the floating name = on the building (AC-5.4, AC-12.6)
                  handle.current.walkToItem(item.id);
                }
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
              {item.kind === 'soon' && <Icon name="lock" size={12} />}
              <span className="village-label__name">{item.name}</span>
              {item.id === 'quiz' && playing && (
                <span className="village-label__chip">{VILLAGE_TEXT.playing}</span>
              )}
              {item.topic && (
                <span className="village-label__count">{topicBadge(item.topic, best, story)}</span>
              )}
              <span className="village-label__stem" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className="village-zoom">
        <button
          ref={guideButton}
          type="button"
          className="village-zoom__btn village-zoom__guide"
          aria-label={VILLAGE_TEXT.directions}
          aria-haspopup="menu"
          aria-expanded={guideOpen}
          aria-controls={guideOpen ? GUIDE_MENU_ID : undefined}
          disabled={!ready || busy}
          onClick={() => (guideOpen ? closeGuide(true) : openGuide())}
        >
          <Icon name="map" size={22} />
          {/* the tooltip on hover and keyboard focus (AC-14.1) */}
          <span className="village-zoom__tip" aria-hidden="true">
            {VILLAGE_TEXT.directions}
          </span>
        </button>
        <button
          type="button"
          className="village-zoom__btn"
          aria-label={VILLAGE_TEXT.zoomIn}
          title={VILLAGE_TEXT.zoomIn}
          disabled={!ready || zoom >= 0.995}
          onClick={() => handle.current?.zoomBy(1.4)}
        >
          <Icon name="plus" size={20} />
        </button>
        <button
          type="button"
          className="village-zoom__btn"
          aria-label={VILLAGE_TEXT.zoomOut}
          title={VILLAGE_TEXT.zoomOut}
          disabled={!ready || zoom <= 0.005}
          onClick={() => handle.current?.zoomBy(1 / 1.4)}
        >
          <span aria-hidden="true" className="village-zoom__minus" />
        </button>
        <button
          type="button"
          className="village-zoom__btn"
          aria-label={VILLAGE_TEXT.recenter}
          title={VILLAGE_TEXT.recenter}
          disabled={!ready}
          onClick={() => handle.current?.recenter()}
        >
          <Icon name="user" size={20} />
        </button>
      </div>
      {guideOpen && !dialogOpen && (
        <DirectionsMenu
          at={guideAt}
          icons={icons}
          button={guideButton}
          onChoose={choose}
          onClose={closeGuide}
        />
      )}
    </div>
  );
}
