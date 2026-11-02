import { type StoreItemDto, formatNumber, itemName } from '@sat/shared';
import { ItemArt } from '../chibi/ItemArt';
import { STORE_TEXT } from './store-store';

/** AC-9.2, AC-9.6: picture, name, "{p} xu" or "Đã sở hữu", and the "Cao cấp" label. */
export function ItemTile({ item, onOpen }: { item: StoreItemDto; onOpen: () => void }) {
  const name = itemName(item.id);
  const price = item.owned ? STORE_TEXT.owned : `${formatNumber(item.price)} xu`;
  const premium = item.tier === 'premium';
  return (
    <button
      type="button"
      className="store-tile"
      onClick={onOpen}
      data-item={item.id}
      aria-label={`${name}, ${price}${premium ? `, ${STORE_TEXT.premium}` : ''}`}
    >
      {premium && (
        <span className="store-tile__premium" aria-hidden="true">
          {STORE_TEXT.premium}
        </span>
      )}
      <ItemArt itemId={item.id} size={64} />
      <span className="store-tile__name">{name}</span>
      <span className={item.owned ? 'store-tile__owned' : 'store-tile__price'}>{price}</span>
    </button>
  );
}
