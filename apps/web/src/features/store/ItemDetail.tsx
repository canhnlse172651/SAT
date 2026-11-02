import {
  STORE_TABS,
  type StoreItemDto,
  WARDROBE_PATH,
  drawableOf,
  formatNumber,
  itemName,
  storeItem,
  wear,
} from '@sat/shared';
import { useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { BottomSheet, Button, Dialog } from '../../components';
import { useMediaQuery } from '../../lib/use-media-query';
import { ChibiStage } from '../chibi/ChibiStage';
import { STORE_TEXT } from './store-store';

/**
 * AC-9.3, AC-9.4, AC-9.6, AC-10.3: an item's detail — the HV's own figure trying it on (never saved), name, group, price,
 * the "Cao cấp" label, and "Mua · {p} xu", or "Đã sở hữu" with "Mặc trong Nhân vật của tôi". A bottom sheet on phones,
 * a dialog from 1024 px. `actions` (buying) is filled in by the purchase flow.
 */
export function ItemDetail({
  item,
  figureCode,
  onClose,
  onBuy,
  actions,
}: {
  item: StoreItemDto | null;
  figureCode: string | null;
  onClose: () => void;
  onBuy: (item: StoreItemDto) => void;
  /** Extra content under the price (refusals, "Cần thêm … xu"). */
  actions?: ReactNode;
}) {
  const wide = useMediaQuery('(min-width: 1024px)');
  const navigate = useNavigate();
  const tried = useMemo(() => {
    const base = drawableOf(figureCode);
    const def = item ? storeItem(item.id) : null;
    // AC-9.3: the item replaces what is worn in its group (an outfit replaces top and bottom)
    return def ? wear(base, def.slot, def.option) : base;
  }, [figureCode, item]);
  if (!item) return null;

  const name = itemName(item.id);
  const group = STORE_TABS.find((t) => t.slot === item.slot)?.label ?? '';
  const body = (
    <div className="store-detail">
      <ChibiStage figure={tried} height={240} />
      {item.tier === 'premium' && (
        <span className="store-detail__premium">{STORE_TEXT.premium}</span>
      )}
      <dl className="store-detail__facts">
        <div>
          <dt>Nhóm</dt>
          <dd>{group}</dd>
        </div>
        <div>
          <dt>Giá</dt>
          <dd>{formatNumber(item.price)} xu</dd>
        </div>
      </dl>
      {item.owned ? (
        <>
          <p className="store-detail__owned">{STORE_TEXT.owned}</p>
          <Button variant="outline" onClick={() => void navigate(WARDROBE_PATH)}>
            Mặc trong Nhân vật của tôi
          </Button>
        </>
      ) : (
        <Button onClick={() => onBuy(item)}>Mua · {formatNumber(item.price)} xu</Button>
      )}
      {actions}
    </div>
  );
  return wide ? (
    <Dialog open onClose={onClose} title={name}>
      {body}
    </Dialog>
  ) : (
    <BottomSheet open onClose={onClose} title={name}>
      {body}
    </BottomSheet>
  );
}
