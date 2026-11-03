import { type StoreItemDto, itemName } from '@sat/shared';
import type { ButtonHTMLAttributes } from 'react';
import { ItemArt } from '../chibi/ItemArt';
import { STORE_TEXT } from './store-store';
import { priceText, shelfLabel } from './store-view';

/**
 * A tile of the 2D Store (017 AC-21.3): picture, name, "{p} xu" or "Đã sở hữu", the "Cao cấp" label; named like a shelf
 * item (AC-21.1).
 */
export function ItemTile({
  item,
  onOpen,
  ...rest
}: { item: StoreItemDto; onOpen: () => void } & Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onClick'
>) {
  const premium = item.tier === 'premium';
  return (
    <button
      type="button"
      {...rest}
      className="store-tile"
      onClick={onOpen}
      data-item={item.id}
      aria-label={shelfLabel(item)}
    >
      {premium && (
        <span className="store-tile__premium" aria-hidden="true">
          {STORE_TEXT.premium}
        </span>
      )}
      <ItemArt itemId={item.id} size={64} />
      <span className="store-tile__name">{itemName(item.id)}</span>
      <span className={item.owned ? 'store-tile__owned' : 'store-tile__price'}>
        {priceText(item)}
      </span>
    </button>
  );
}
