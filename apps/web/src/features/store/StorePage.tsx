import { GAME_MESSAGES, STORE_TABS } from '@sat/shared';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, ErrorState, Icon, Skeleton, Tabs } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { leaveStore } from './store-opener';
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
  // AC-17.2: full window — no tab bar, sidebar or HV header; the page draws its own bar
  useShellFocus(true);
  const status = useStoreStore((s) => s.status);
  const catalogue = useStoreStore((s) => s.catalogue);
  const load = useStoreStore((s) => s.load);
  const [tab, setTab] = useState<string>(STORE_TABS[0]?.slot ?? 'hat');
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === 'error')
    return (
      <StoreFrame balance={null}>
        <ErrorState title={STORE_TEXT.loadFailed} message="" onRetry={() => void load()} />
      </StoreFrame>
    );
  if (status !== 'ok' || !catalogue)
    return (
      <StoreFrame balance={null}>
        <Skeleton height={280} />
      </StoreFrame>
    );

  return (
    <StoreFrame balance={catalogue.balance}>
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
                    <ItemTile item={item} onOpen={() => setOpen(item.id)} />
                  </li>
                ))}
              </ul>
            ),
          };
        })}
      />
      <ItemDetail itemId={open} onClose={() => setOpen(null)} />
    </StoreFrame>
  );
}

/**
 * The full-window bar of S24 (AC-17.2, AC-17.4, NFR-14): "Quay lại" top left back to the opener (or S22), the title
 * "Cửa hàng" focused when the Store opens, and the balance.
 */
function StoreFrame({ balance, children }: { balance: number | null; children: ReactNode }) {
  const navigate = useNavigate();
  const { key } = useLocation();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  return (
    <div className="store" data-screen="S24">
      <header className="store-bar">
        <Button
          variant="ghost"
          className="store-bar__back"
          onClick={() => leaveStore(navigate, key)}
        >
          <Icon name="back" />
          Quay lại
        </Button>
        <h1 ref={title} tabIndex={-1} className="store-bar__title">
          Cửa hàng
        </h1>
        {balance !== null && <p className="store-bar__balance">{GAME_MESSAGES.balance(balance)}</p>}
      </header>
      {children}
    </div>
  );
}
