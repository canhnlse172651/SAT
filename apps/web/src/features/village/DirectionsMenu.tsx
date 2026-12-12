import type { DestinationId } from '@sat/shared';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { Icon } from '../../components';
import { DESTINATIONS, VILLAGE_TEXT, type Destination } from './village-items';

/** The menu's id (the "Chỉ đường" button controls it). */
export const GUIDE_MENU_ID = 'village-guide-menu';
/** V26-91: the submenu of an open group row ("Công viên", "Giao tiếp"). */
const SUBMENU_ID = 'village-guide-submenu';
/** Gap between the menu and its submenu, and the submenu's margin to the map's edges (px). */
const GAP = 8;
/** The least room left between a submenu beside the menu and the map's left edge (px). */
const EDGE = 4;
const BACK = 'Quay lại';
/** The menu and its submenu are never higher than this share of the map (019 AC-14.3, 022 AC-24.4). */
const MAX_SHARE = 0.7;

/** Where the submenu sits inside the map (px): beside the menu, or over it when there is no room (phones). */
interface FlyAt {
  right: number;
  top: number;
  maxHeight: number;
  over: boolean;
}

/**
 * The "Chỉ đường" menu of S26 (019 REQ-14, V26-49, V26-50): a vertical list attached to the round "Chỉ đường" button,
 * like an iPhone menu — no title, no "Đóng", no descriptions; one row per destination of §7 in order, nothing but its 3D
 * icon (a same-size placeholder until the scene has drawn it, AC-14.8) and its short name — no lock, no label (AC-14.2).
 * Menu keyboard (AC-14.4): focus on the first row, arrows wrap, Home / End, Enter / Space choose, Escape closes back to
 * the button, Tab / Shift + Tab close and move on from the button. A window too low for every row scrolls the list
 * without a scrollbar (AC-14.9): swipe (native), wheel (native), keys (the focused row is scrolled into view), and a
 * mouse / pen drag here; a drag over 10 px only scrolls — the click that ends it chooses nothing.
 * V26-69 / V26-90: the group rows "Công viên" and "Giao tiếp" choose nothing — they open their rows.
 * V26-91 (owner 2026-12-02: «Bấm vào các dropdown thì hiện submenu kế bên thay vì sổ xuống»): those rows open in a
 * submenu beside the menu (the same glass panel, level with the group row), so the menu never grows; where the map has no
 * room beside it (phones) the submenu covers the menu and starts with "Quay lại". → / Enter open it with the focus on its
 * first row; ← / Escape / "Quay lại" close it back to its group row.
 */
export function DirectionsMenu({
  at,
  icons,
  button,
  onChoose,
  onClose,
}: {
  /** Where the menu sits (px from the map's right and bottom edges) and how high it may grow (AC-14.3, NFR-10). */
  at: { right: number; bottom: number; maxHeight: number };
  icons: Partial<Record<DestinationId, string>>;
  button: RefObject<HTMLButtonElement | null>;
  onChoose: (d: Destination) => void;
  /** `refocus`: the focus goes back to "Chỉ đường" (not when Tab moves it on). */
  onClose: (refocus: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sub = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<DestinationId | null>(null);
  const [fly, setFly] = useState<FlyAt | null>(null);
  /** Focus the submenu's first row once it shows (keyboard / tap opening). */
  const focusSub = useRef(false);
  const rows = () => [
    ...(list.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []),
  ];
  const subRows = () => [
    ...(sub.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []),
  ];
  const groupRow = (id: DestinationId | null) =>
    id ? list.current?.querySelector<HTMLElement>(`[data-dest="${id}"]`) : null;

  useEffect(() => {
    rows()[0]?.focus();
  }, []);

  /** Place the submenu level with its group row, beside the menu, inside the map. */
  const place = () => {
    const menu = box.current;
    const row = groupRow(open);
    const map = menu?.offsetParent as HTMLElement | null;
    if (!open || !menu || !row || !map) return setFly(null);
    const m = map.getBoundingClientRect();
    const b = menu.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    const width = b.width;
    // beside the menu when it fits inside the map with a small margin (a 640 px phone held sideways has 4 px to spare)
    const beside = b.left - m.left - GAP - width >= EDGE;
    const h = sub.current?.offsetHeight ?? 0;
    const want = beside ? r.top - m.top - 6 : b.top - m.top;
    const top = Math.max(GAP, Math.min(want, m.height - GAP - h));
    setFly({
      right: beside ? m.right - b.left + GAP : m.right - b.right,
      top,
      maxHeight: Math.min(m.height * MAX_SHARE, m.height - top - GAP),
      over: !beside,
    });
  };
  useLayoutEffect(place, [open]);
  // once drawn, its own height may move it up so that it stays inside the map
  useLayoutEffect(() => {
    if (!fly || !sub.current) return;
    const map = box.current?.offsetParent as HTMLElement | null;
    if (!map) return;
    // its whole height (rows + edge), not the height it was squeezed to: a low submenu moves up to show every row
    const list = sub.current.querySelector<HTMLElement>('.village-guide__list');
    const cap = map.clientHeight * MAX_SHARE;
    const h = Math.min(
      cap,
      list
        ? list.scrollHeight + sub.current.offsetHeight - list.clientHeight
        : sub.current.offsetHeight,
    );
    const limit = Math.max(GAP, map.clientHeight - GAP - h);
    if (fly.top > limit)
      setFly({ ...fly, top: limit, maxHeight: Math.min(cap, map.clientHeight - limit - GAP) });
    if (focusSub.current) {
      focusSub.current = false;
      subRows()[fly.over ? 1 : 0]?.focus();
    }
  }, [fly]);

  const openGroup = (id: DestinationId, focus: boolean) => {
    focusSub.current = focus;
    setOpen(id);
  };
  /** The group row to focus once its submenu closed (on phones the menu shows again only then). */
  const refocus = useRef<DestinationId | null>(null);
  const closeGroup = () => {
    refocus.current = open;
    setOpen(null);
    setFly(null);
  };
  useLayoutEffect(() => {
    if (open || !refocus.current) return;
    groupRow(refocus.current)?.focus();
    refocus.current = null;
  });

  const drag = useRef<{ id: number; y: number; top: number; moved: boolean } | null>(null);
  const onPointerDown = (e: PointerEvent) => {
    drag.current = {
      id: e.pointerId,
      y: e.clientY,
      top: list.current?.scrollTop ?? 0,
      moved: false,
    };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    const el = list.current;
    if (!d || !el || d.id !== e.pointerId || (e.pointerType !== 'touch' && !e.buttons)) return;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dy) > 10) {
      d.moved = true;
      if (e.pointerType !== 'touch') el.setPointerCapture(e.pointerId);
    }
    // a touch swipe scrolls natively (touch-action: pan-y)
    if (d.moved && e.pointerType !== 'touch') el.scrollTop = d.top - dy;
  };
  const onClickCapture = (e: MouseEvent) => {
    if (drag.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
    drag.current = null;
  };

  const keys = (all: HTMLButtonElement[], e: KeyboardEvent, inSub: boolean) => {
    const now = all.indexOf(document.activeElement as HTMLButtonElement);
    const go = (i: number) => {
      e.preventDefault();
      all[(i + all.length) % all.length]?.focus();
    };
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        if (inSub) closeGroup();
        else onClose(true);
        return;
      case 'Tab':
        // the browser then moves the focus on from the button, past the menu's rows (tabindex −1)
        button.current?.focus();
        onClose(false);
        return;
      case 'ArrowDown':
        go(now + 1);
        return;
      case 'ArrowUp':
        go(now - 1);
        return;
      case 'Home':
        go(0);
        return;
      case 'End':
        go(all.length - 1);
        return;
      case 'ArrowRight': {
        if (inSub) return;
        const id = all[now]?.dataset['dest'] as DestinationId | undefined;
        if (id && DESTINATIONS.find((d) => d.id === id)?.group) {
          e.preventDefault();
          openGroup(id, true);
        }
        return;
      }
      case 'ArrowLeft':
        if (inSub) {
          e.preventDefault();
          closeGroup();
        }
        return;
    }
  };

  /** One row; `pos` / `size` = its place in its own menu, read by screen readers ("6 / 8" — 024 AC-2.4, NFR-6). */
  const row = (d: Destination, pos: number, size: number, sub = false) => {
    const src = icons[d.id];
    const expanded = d.group ? open === d.id : undefined;
    const image = src ? (
      <img
        className="village-guide__icon"
        src={src}
        alt=""
        width={44}
        height={44}
        draggable={false}
      />
    ) : (
      <span className="village-guide__icon village-guide__icon--wait" aria-hidden="true" />
    );
    return (
      <li key={d.id} role="none">
        <button
          type="button"
          role="menuitem"
          tabIndex={-1}
          className="village-guide__dest"
          data-dest={d.id}
          data-parent={sub ? d.parent : undefined}
          aria-posinset={pos}
          aria-setsize={size}
          aria-haspopup={d.group ? 'menu' : undefined}
          aria-expanded={expanded}
          aria-controls={expanded ? SUBMENU_ID : undefined}
          onClick={() =>
            d.group ? (expanded ? closeGroup() : openGroup(d.id, true)) : onChoose(d)
          }
        >
          {/* V26-92: a destination row — the name on the left, the 3D icon on the right; V26-100 (withdraws V26-94): a
              group row (a submenu) lines up with them — its chevron at the left edge (‹, towards the submenu beside the
              menu), then the name, the 3D icon at the right edge */}
          {d.group && (
            <span className="village-guide__chevron" data-open={expanded ? '' : undefined}>
              <Icon name="back" size={18} />
            </span>
          )}
          <span className="village-guide__name">{d.name}</span>
          {image}
        </button>
      </li>
    );
  };

  const group = open ? DESTINATIONS.find((d) => d.id === open) : undefined;
  const main = DESTINATIONS.filter((d) => !d.parent);
  const subs = DESTINATIONS.filter((d) => d.parent === open);
  // on phones the submenu starts with "Quay lại · {nhóm}"
  const back = fly?.over ? 1 : 0;
  return (
    <>
      <div
        ref={box}
        className="village-guide"
        data-sub-open={open && fly?.over ? '' : undefined}
        style={
          {
            '--guide-right': `${at.right}px`,
            '--guide-bottom': `${at.bottom}px`,
            '--guide-max': `${at.maxHeight}px`,
          } as CSSProperties
        }
      >
        <ul
          ref={list}
          id={GUIDE_MENU_ID}
          role="menu"
          aria-label={VILLAGE_TEXT.directions}
          className="village-guide__list"
          onKeyDown={(e) => keys(rows(), e, false)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerCancel={() => (drag.current = null)}
          onClickCapture={onClickCapture}
          onScroll={() => open && place()}
        >
          {main.map((d, i) => row(d, i + 1, main.length))}
        </ul>
      </div>
      {open && group && (
        <div
          ref={sub}
          className="village-guide village-guide--sub"
          data-over={fly?.over ? '' : undefined}
          style={{
            right: fly?.right ?? at.right,
            top: fly?.top ?? 0,
            bottom: 'auto',
            maxHeight: fly?.maxHeight,
            visibility: fly ? 'visible' : 'hidden',
          }}
        >
          <ul
            id={SUBMENU_ID}
            role="menu"
            aria-label={group.name}
            className="village-guide__list"
            onKeyDown={(e) => keys(subRows(), e, true)}
          >
            {fly?.over && (
              <li role="none">
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  className="village-guide__dest village-guide__back"
                  aria-posinset={1}
                  aria-setsize={subs.length + back}
                  onClick={closeGroup}
                >
                  <Icon name="back" size={18} />
                  <span className="village-guide__name">
                    {BACK} · {group.name}
                  </span>
                </button>
              </li>
            )}
            {subs.map((d, i) => row(d, i + 1 + back, subs.length + back, true))}
          </ul>
        </div>
      )}
    </>
  );
}
