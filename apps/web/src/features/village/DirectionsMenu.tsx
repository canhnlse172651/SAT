import type { DestinationId } from '@sat/shared';
import {
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { DESTINATIONS, VILLAGE_TEXT, type Destination } from './village-items';

/** The menu's id (the "Chỉ đường" button controls it). */
export const GUIDE_MENU_ID = 'village-guide-menu';

/**
 * The "Chỉ đường" menu of S26 (019 REQ-14, V26-49, V26-50): a vertical list attached to the round "Chỉ đường" button,
 * like an iPhone menu — no title, no "Đóng", no descriptions; one row per destination of §7 in order, nothing but its 3D
 * icon (a same-size placeholder until the scene has drawn it, AC-14.8) and its short name — no lock, no label (AC-14.2).
 * Menu keyboard (AC-14.4): focus on the first row, arrows wrap, Home / End, Enter / Space choose, Escape closes back to
 * the button, Tab / Shift + Tab close and move on from the button. A window too low for every row scrolls the list
 * without a scrollbar (AC-14.9): swipe (native), wheel (native), keys (the focused row is scrolled into view), and a
 * mouse / pen drag here; a drag over 10 px only scrolls — the click that ends it chooses nothing.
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
  const list = useRef<HTMLUListElement>(null);
  const rows = () => [
    ...(list.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []),
  ];

  useEffect(() => {
    rows()[0]?.focus();
  }, []);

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

  const onKeyDown = (e: KeyboardEvent) => {
    const all = rows();
    const now = all.indexOf(document.activeElement as HTMLButtonElement);
    const go = (i: number) => {
      e.preventDefault();
      all[(i + all.length) % all.length]?.focus();
    };
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        onClose(true);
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
    }
  };

  return (
    <div
      className="village-guide"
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
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerCancel={() => (drag.current = null)}
        onClickCapture={onClickCapture}
      >
        {DESTINATIONS.map((d) => {
          const src = icons[d.id];
          return (
            <li key={d.id} role="none">
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                className="village-guide__dest"
                data-dest={d.id}
                onClick={() => onChoose(d)}
              >
                {src ? (
                  <img
                    className="village-guide__icon"
                    src={src}
                    alt=""
                    width={44}
                    height={44}
                    draggable={false}
                  />
                ) : (
                  <span
                    className="village-guide__icon village-guide__icon--wait"
                    aria-hidden="true"
                  />
                )}
                <span className="village-guide__name">{d.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
