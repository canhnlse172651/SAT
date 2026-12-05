import { type StoreItemDto, itemName } from '@sat/shared';
import { type KeyboardEvent, useRef } from 'react';
import { STORE_TEXT } from './store-store';
import { priceText, shelfLabel } from './store-view';

export const EMPTY_SHELF = 'Chưa có món nào trong mục này.';

interface ShelfListProps {
  items: readonly StoreItemDto[];
  selected: string | null;
  onPick: (id: string) => void;
  /** AC-21.2: the item with keyboard focus (null when the focus leaves the shelf). */
  onFocusItem?: (id: string | null) => void;
}

/**
 * The shelf of the 3D booth as a list (017 AC-18.4, AC-21.1) — cells where the price floats above an empty spot the
 * scene draws the item in: one button per item in shelf order, named "{tên}, {p} xu | Đã sở hữu,
 * {giới tính}[, Cao cấp]", `aria-pressed` on the chosen one. One Tab stop (the chosen or first item); the arrow keys,
 * Home and End move along the shelf; Enter / Space choose like a tap. Empty selection → AC-18.6.
 */
export function ShelfList({ items, selected, onPick, onFocusItem }: ShelfListProps) {
  const list = useRef<HTMLUListElement>(null);
  if (items.length === 0)
    return (
      <p className="shelf-empty" role="status">
        {EMPTY_SHELF}
      </p>
    );
  const stop = items.some((i) => i.id === selected) ? selected : (items[0]?.id ?? null);

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const buttons = [
      ...(list.current?.querySelectorAll<HTMLButtonElement>('button[data-item]') ?? []),
    ];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const to =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? Math.min(at + 1, buttons.length - 1)
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? Math.max(at - 1, 0)
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? buttons.length - 1
              : null;
    if (to === null) return;
    e.preventDefault();
    buttons[to]?.focus();
  };

  return (
    <ul
      ref={list}
      className="shelf shelf--3d"
      aria-label="Kệ trưng bày"
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onFocusItem?.(null);
      }}
    >
      {items.map((item) => (
        <li key={item.id} className="shelf__cell">
          <button
            type="button"
            className="shelf-item"
            data-item={item.id}
            aria-label={shelfLabel(item)}
            aria-pressed={item.id === selected}
            tabIndex={item.id === stop ? 0 : -1}
            title={itemName(item.id)}
            onFocus={() => onFocusItem?.(item.id)}
            onClick={() => onPick(item.id)}
          >
            <span className="shelf-item__tag" aria-hidden="true">
              <span className={item.owned ? 'shelf-item__owned' : 'shelf-item__price'}>
                {priceText(item)}
              </span>
              {item.tier === 'premium' && (
                <span className="shelf-item__premium">{STORE_TEXT.premium}</span>
              )}
            </span>
            <span className="shelf-item__spot" data-spot={item.id} />
            <span className="shelf-item__name" aria-hidden="true">
              {itemName(item.id)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
