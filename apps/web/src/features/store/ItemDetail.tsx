import {
  GAME_MESSAGES,
  STORE_TABS,
  type StoreItemDto,
  WARDROBE_PATH,
  drawableOf,
  formatNumber,
  itemName,
  storeItem,
  wear,
} from '@sat/shared';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { BottomSheet, Button, ConfirmDialog, Dialog } from '../../components';
import { SCREENS } from '../../app/screens';
import { useMediaQuery } from '../../lib/use-media-query';
import { ChibiStage } from '../chibi/ChibiStage';
import { STORE_TEXT, useStoreStore } from './store-store';

const GAME_PATH = SCREENS.find((s) => s.id === 'S22')?.path ?? '/tu-hoc/tro-choi';
const xu = (n: number) => `${formatNumber(n)} xu`;

/**
 * An item's detail on S24 (017 AC-9.3, AC-9.4, AC-9.6, AC-10.1 – AC-10.9): the HV's own figure trying it on (never
 * saved), name, group, price, "Cao cấp"; buying through "Mua {tên món}?" (one requestId per confirmation, reused on a
 * retry); "Đã mua {tên món}." + "Mặc ngay"; "Cần thêm {p − n} xu" while the balance is short. A bottom sheet on phones,
 * a dialog from 1024 px.
 */
export function ItemDetail({ itemId, onClose }: { itemId: string | null; onClose: () => void }) {
  const wide = useMediaQuery('(min-width: 1024px)');
  const navigate = useNavigate();
  const catalogue = useStoreStore((s) => s.catalogue);
  const purchase = useStoreStore((s) => s.purchase);
  const item: StoreItemDto | null = catalogue?.items.find((i) => i.id === itemId) ?? null;
  const [confirm, setConfirm] = useState<string | null>(null); // the requestId of the open confirmation
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [bought, setBought] = useState<string | null>(null);
  const tried = useMemo(() => {
    const base = drawableOf(catalogue?.figure ?? null);
    const def = itemId ? storeItem(itemId) : null;
    // AC-9.3: the item replaces what is worn in its group (an outfit replaces top and bottom)
    return def ? wear(base, def.slot, def.option) : base;
  }, [catalogue?.figure, itemId]);
  if (!item || !catalogue) return null;

  const name = itemName(item.id);
  const group = STORE_TABS.find((t) => t.slot === item.slot)?.label ?? '';
  const short = item.price - catalogue.balance;
  const close = () => {
    setConfirm(null);
    setMessage(null);
    setBought(null);
    onClose();
  };
  const buy = async () => {
    if (!confirm) return;
    setBusy(true);
    const r = await purchase(item.id, item.price, confirm);
    setBusy(false);
    if (r.ok) {
      setConfirm(null);
      setMessage(null);
      setBought(name);
      return;
    }
    setMessage(r.message);
    // a refusal ends this confirmation; a lost connection keeps it (and its requestId) for "Mua" again (AC-10.8, AC-10.9)
    if (!r.retry) setConfirm(null);
  };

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
          <dd>{xu(item.price)}</dd>
        </div>
      </dl>
      {bought ? (
        <div className="store-detail__done" role="status">
          <p>{GAME_MESSAGES.purchased(bought)}</p>
          <p className="small">{GAME_MESSAGES.balance(catalogue.balance)}</p>
          <Button onClick={() => void navigate(WARDROBE_PATH)}>Mặc ngay</Button>
        </div>
      ) : item.owned ? (
        <>
          <p className="store-detail__owned">{STORE_TEXT.owned}</p>
          <Button variant="outline" onClick={() => void navigate(WARDROBE_PATH)}>
            Mặc trong Nhân vật của tôi
          </Button>
        </>
      ) : short > 0 ? (
        <>
          <Button disabled>Cần thêm {xu(short)}</Button>
          <p className="small">{STORE_TEXT.earnMore}</p>
          <Button variant="outline" onClick={() => void navigate(GAME_PATH)}>
            Chơi ngay
          </Button>
        </>
      ) : (
        <Button
          onClick={() => {
            setMessage(null);
            setConfirm(crypto.randomUUID());
          }}
        >
          Mua · {xu(item.price)}
        </Button>
      )}
      {message && (
        <p className="err-msg" role="alert">
          {message}
        </p>
      )}
    </div>
  );

  return (
    <>
      {wide ? (
        <Dialog open onClose={close} title={name}>
          {body}
        </Dialog>
      ) : (
        <BottomSheet open onClose={close} title={name}>
          {body}
        </BottomSheet>
      )}
      <ConfirmDialog
        open={confirm !== null}
        title={`Mua ${name}?`}
        message={`Giá: ${xu(item.price)} · Số xu còn lại sau khi mua: ${xu(catalogue.balance - item.price)}.`}
        confirmLabel="Mua"
        cancelLabel="Hủy"
        loading={busy}
        onConfirm={() => void buy()}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
