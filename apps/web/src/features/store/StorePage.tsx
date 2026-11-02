import { GAME_MESSAGES, STORE_TABS, type StoreItemDto } from '@sat/shared';
import { useEffect, useState } from 'react';
import { ErrorState, Skeleton, Tabs } from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { ItemDetail } from './ItemDetail';
import { ItemTile } from './ItemTile';
import { STORE_TEXT, useStoreStore } from './store-store';
import './store.css';

/**
 * S24 "Cửa hàng" (017 REQ-9): the balance and the six tabs in a fixed order, "Nón" open first (AC-9.1); in each tab every
 * item of the group, regular items before "Cao cấp" ones, in catalogue order (AC-9.2, AC-9.6). A load error hides the
 * prices and buying until it loads (AC-9.5).
 */
export function StorePage() {
  useDocumentTitle('Cửa hàng');
  const status = useStoreStore((s) => s.status);
  const catalogue = useStoreStore((s) => s.catalogue);
  const load = useStoreStore((s) => s.load);
  const [tab, setTab] = useState<string>(STORE_TABS[0]?.slot ?? 'hat');
  const [open, setOpen] = useState<StoreItemDto | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === 'error')
    return (
      <div className="store">
        <ErrorState title={STORE_TEXT.loadFailed} message="" onRetry={() => void load()} />
      </div>
    );
  if (status !== 'ok' || !catalogue)
    return (
      <div className="store">
        <Skeleton height={280} />
      </div>
    );

  return (
    <div className="store" data-screen="S24">
      {/* the title "Cửa hàng" is the shell's header (AC-9.1) */}
      <p className="store__balance">{GAME_MESSAGES.balance(catalogue.balance)}</p>
      <Tabs
        aria-label="Nhóm trang bị"
        value={tab}
        onChange={setTab}
        items={STORE_TABS.map((t) => {
          const group = catalogue.items.filter((i) => i.slot === t.slot);
          const ordered = [
            ...group.filter((i) => i.tier !== 'premium'),
            ...group.filter((i) => i.tier === 'premium'),
          ];
          return {
            id: t.slot,
            label: t.label,
            content: (
              <ul className="store-grid">
                {ordered.map((item) => (
                  <li key={item.id}>
                    <ItemTile item={item} onOpen={() => setOpen(item)} />
                  </li>
                ))}
              </ul>
            ),
          };
        })}
      />
      <ItemDetail
        item={open}
        figureCode={catalogue.figure}
        onClose={() => setOpen(null)}
        onBuy={() => undefined}
      />
    </div>
  );
}
