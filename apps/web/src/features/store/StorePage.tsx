import {
  GAME_MESSAGES,
  type ItemGender,
  STORE_GENDERS,
  STORE_TABS,
  type WearableSlot,
  drawableOf,
} from '@sat/shared';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, ErrorState, Icon, SegmentedControl, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { canWebGL } from '../chibi/webgl';
import { Booth } from './Booth';
import { ItemDetail } from './ItemDetail';
import { sharedImport } from '../../lib/load-with-retry';
import { leaveStore } from './store-opener';
import { STORE_TEXT, useStoreStore } from './store-store';
import { presetGender, shelfItems, tryOn } from './store-view';
import { MissionNotice } from '../missions/MissionNotice';
import { Scene3DError, type Scene3DFailure } from '../village/Scene3DError';
import { useMissionsStore } from '../missions/missions-store';
import './store.css';

/**
 * S24 "Cửa hàng" (017 REQ-17 – REQ-21), full window: the balance, the gender selector (preset from the saved figure,
 * AC-18.2) and the group selector ("Nón" first, AC-18.1); the shelf of the current choice (AC-18.3, AC-18.4) — the 3D
 * booth with the HV's figure trying on the chosen item; the chosen item's detail stays open across selector changes
 * (AC-18.5). A load error hides prices and buying until it loads (AC-9.5). Without 3D the page is the 3D error screen
 * under its bar (V26-96).
 */
export function StorePage() {
  useDocumentTitle('Cửa hàng');
  // AC-17.2: full window — no tab bar, sidebar or HV header; the page draws its own bar
  useShellFocus(true);
  const status = useStoreStore((s) => s.status);
  const catalogue = useStoreStore((s) => s.catalogue);
  const load = useStoreStore((s) => s.load);
  const [gender, setGender] = useState<ItemGender | null>(null);
  const [slot, setSlot] = useState<WearableSlot>(STORE_TABS[0]?.slot ?? 'hat');
  const [selected, setSelected] = useState<string | null>(null);
  // V26-99 P3: why the 3D booth cannot run (null while it can)
  const [fail3d, setFail3d] = useState<Scene3DFailure | null>(() =>
    canWebGL() ? null : 'noWebGL',
  );
  const has3d = fail3d === null;
  const saved = useMemo(() => drawableOf(catalogue?.figure ?? null), [catalogue?.figure]);
  const tried = useMemo(() => tryOn(saved, selected), [saved, selected]);
  // 023 §7 #3: each item chosen counts once a day for "Mặc thử 3 món ở Cửa hàng" (shelf or list)
  const pick = (id: string | null) => {
    setSelected(id);
    if (id) void useMissionsStore.getState().report({ kind: 'tryOn', itemId: id });
  };

  useEffect(() => {
    void load();
  }, [load]);
  // V26-99 P2-3: the 3D booth's chunk downloads while the catalogue loads (the booth finds it in the module cache)
  useEffect(() => {
    sharedImport('booth-scene', () => import('./booth-scene')).catch(() => undefined);
  }, []);

  if (!has3d)
    return (
      <StoreFrame balance={null}>
        <Scene3DError className="store__error" screen="S24" reason={fail3d ?? 'init'} />
      </StoreFrame>
    );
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

  const shownGender = gender ?? presetGender(saved);
  const items = shelfItems(catalogue.items, shownGender, slot);
  return (
    <StoreFrame balance={catalogue.balance}>
      <div className="store-pick">
        <SegmentedControl
          aria-label="Giới tính"
          value={shownGender}
          onChange={setGender}
          options={STORE_GENDERS.map((g) => ({ value: g.id, label: g.label }))}
        />
        <SegmentedControl
          aria-label="Nhóm"
          className="store-pick__groups"
          value={slot}
          onChange={setSlot}
          options={STORE_TABS.map((t) => ({ value: t.slot, label: t.label }))}
        />
      </div>
      <div className={selected ? 'store-main store-main--detail' : 'store-main'}>
        <Booth
          items={items}
          selected={selected}
          figure={tried}
          saved={saved}
          onPick={pick}
          onFail={(reason) => setFail3d((r) => r ?? reason)}
        />
        {selected && <ItemDetail key={selected} itemId={selected} />}
      </div>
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
      {/* 023 REQ-12 */}
      <MissionNotice />
      {/* V26-42: the shop room around the booth — awning, lamps, plants; decoration only */}
      <div className="store-room" aria-hidden="true">
        <span className="store-room__awning" />
        <span className="store-room__lamp store-room__lamp--left" />
        <span className="store-room__lamp store-room__lamp--right" />
        <span className="store-room__plant store-room__plant--left" />
        <span className="store-room__plant store-room__plant--right" />
      </div>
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
