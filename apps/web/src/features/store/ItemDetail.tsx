import {
  GAME_MESSAGES,
  STORE_TABS,
  type StoreItemDto,
  WARDROBE_PATH,
  formatNumber,
  genderLabel,
  itemName,
} from '@sat/shared';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, ConfirmDialog } from '../../components';
import { SCREENS } from '../../app/screens';
import { ItemArt } from '../chibi/ItemArt';
import { STORE_TEXT, useStoreStore } from './store-store';
import { genderOf } from './store-view';

const GAME_PATH = SCREENS.find((s) => s.id === 'S22')?.path ?? '/tu-hoc/tro-choi';
const xu = (n: number) => `${formatNumber(n)} xu`;

/**
 * The chosen item's detail on S24 (017 AC-19.2, AC-9.4, AC-10.1 – AC-10.9): name, group, gender, price, "Cao cấp"; buying
 * through "Mua {tên món}?" (one requestId per confirmation, reused on a retry); "Đã mua {tên món}." + "Mặc ngay"; "Cần
 * thêm {p − n} xu" while the balance is short. An inline panel — the booth's figure shows the try-on (never saved); in the
 * 2D Store (`picture`) the item's picture stands in for it (AC-21.3). The parent keys it by item, so a new choice starts
 * fresh.
 */
export function ItemDetail({ itemId, picture }: { itemId: string; picture: boolean }) {
  const navigate = useNavigate();
  const catalogue = useStoreStore((s) => s.catalogue);
  const purchase = useStoreStore((s) => s.purchase);
  const item: StoreItemDto | null = catalogue?.items.find((i) => i.id === itemId) ?? null;
  const [confirm, setConfirm] = useState<string | null>(null); // the requestId of the open confirmation
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [bought, setBought] = useState<string | null>(null);
  if (!item || !catalogue) return null;

  const name = itemName(item.id);
  const group = STORE_TABS.find((t) => t.slot === item.slot)?.label ?? '';
  const short = item.price - catalogue.balance;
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

  return (
    <section className="store-detail" aria-labelledby="store-detail-name" data-detail={item.id}>
      {picture && (
        <div className="store-detail__art">
          <ItemArt itemId={item.id} size={96} />
        </div>
      )}
      <div className="store-detail__head">
        <h2 id="store-detail-name" className="store-detail__name">
          {name}
        </h2>
        {item.tier === 'premium' && (
          <span className="store-detail__premium">{STORE_TEXT.premium}</span>
        )}
      </div>
      <dl className="store-detail__facts">
        <div>
          <dt>Nhóm</dt>
          <dd>{group}</dd>
        </div>
        <div>
          <dt>Giới tính</dt>
          <dd>{genderLabel(genderOf(item.id))}</dd>
        </div>
        <div>
          <dt>Giá</dt>
          <dd>{xu(item.price)}</dd>
        </div>
      </dl>
      <div className="store-detail__actions">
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
      </div>
      {message && (
        <p className="err-msg" role="alert">
          {message}
        </p>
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
    </section>
  );
}
