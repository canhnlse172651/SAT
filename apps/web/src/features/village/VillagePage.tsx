import { formatNumber } from '@sat/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, Icon } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { homePath } from '../../lib/home-path';
import { useDocumentTitle } from '../../lib/use-document-title';
import { canWebGL } from '../chibi/webgl';
import { CoinHistorySheet } from '../game/CoinHistorySheet';
import { useGameStore } from '../game/game-store';
import { useQuizStore } from '../quiz/quiz-store';
import { openStore } from '../store/store-opener';
import { LoadingOverlay } from './LoadingOverlay';
import { VILLAGE_TEXT, focusSoon, lobbyPath, type ItemId, type VillageItem } from './village-items';
import { useVillageStore } from './village-store';
import { VillageGrid } from './VillageGrid';
import { VillageMap } from './VillageMap';
import './village.css';

/** Room of the bars over the map (px): the fitted village sits between them (AC-4.3). */
const INSETS = { top: 64, bottom: 76 };
/** How long the "Sắp ra mắt" line stays at least (AC-7.5). */
const SOON_MS = 3000;

/**
 * S26 "Giải trí" (019 REQ-1, REQ-4 – REQ-7, REQ-11): full window, no HV shell or cart icon (AC-1.2) — "Quay lại" and the
 * title on the left, the balance and "Lịch sử xu" on the right (REQ-6), the 3D village map or its 2D grid (AC-11.3).
 * Choosing a game shows the loading screen, then its lobby S27 (REQ-7); "Cửa hàng" opens S24 at once (AC-7.4); a
 * "Sắp ra mắt" building only says so (AC-7.5).
 */
export function VillagePage() {
  useDocumentTitle(VILLAGE_TEXT.title);
  useShellFocus(true);
  const navigate = useNavigate();
  const { key } = useLocation();
  const status = useGameStore((s) => s.status);
  const home = useGameStore((s) => s.home);
  const load = useGameStore((s) => s.load);
  const playing = useQuizStore((s) => s.playing);
  const loadPlaying = useQuizStore((s) => s.loadPlaying);
  const loading = useVillageStore((s) => s.loading);
  const prepare = useVillageStore((s) => s.prepare);
  const cancel = useVillageStore((s) => s.cancel);
  const setLastItem = useVillageStore((s) => s.setLastItem);
  // the building to focus on return (back from S27 / S24): read once
  const [focusItem] = useState<ItemId | null>(() => useVillageStore.getState().lastItem);
  const [has3d, setHas3d] = useState(canWebGL);
  const [history, setHistory] = useState(false);
  const [soon, setSoon] = useState<{ id: ItemId; x: number; y: number; at: number } | null>(null);
  const title = useRef<HTMLHeadingElement>(null);

  // AC-6.3: a fresh balance and "Đang chơi dở" each time S26 shows
  useEffect(() => {
    void load();
    void loadPlaying();
    useVillageStore.setState({ loading: null });
  }, [load, loadPlaying]);

  // NFR-6: the title gets the focus, unless the HV came back to a building
  useEffect(() => {
    if (!focusItem) focusSoon(() => title.current);
    useVillageStore.getState().setLastItem(null);
  }, [focusItem]);

  // AC-7.5: the "Sắp ra mắt" line stays 3 s, or until the next action of the HV
  useEffect(() => {
    if (!soon) return;
    const timer = window.setTimeout(() => setSoon(null), SOON_MS);
    const next = () => {
      if (Date.now() - soon.at > 150) setSoon(null);
    };
    window.addEventListener('pointerdown', next);
    window.addEventListener('keydown', next);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', next);
      window.removeEventListener('keydown', next);
    };
  }, [soon]);

  const back = () => {
    // AC-1.3: back where S26 was opened from, or S01 when it was opened directly
    if (key === 'default') void navigate(homePath('HV'), { replace: true });
    else void navigate(-1);
  };

  const openGame = useCallback(
    async (item: VillageItem) => {
      if (!item.slug) return;
      if (!(await prepare(item))) return;
      // the loading screen ends with the lobby; a stale one must not come back with the map (it would take the focus)
      useVillageStore.setState({ loading: null });
      void navigate(lobbyPath(item.slug), { state: { fromMap: true } });
    },
    [prepare, navigate],
  );

  const onSelect = (item: VillageItem, el: HTMLElement | null) => {
    if (useVillageStore.getState().loading) return; // AC-7.3
    if (item.kind === 'store') {
      setLastItem('store');
      openStore(navigate, 'village'); // AC-7.4
      return;
    }
    if (item.kind === 'soon') {
      const box = el?.getBoundingClientRect();
      setSoon({
        id: item.id,
        x: box ? box.left + box.width / 2 : 0,
        y: box ? box.bottom : 0,
        at: Date.now(),
      });
      return;
    }
    void openGame(item);
  };

  const backToMap = () => {
    const id = loading?.item.id ?? null;
    cancel();
    if (id)
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>(`[data-item="${id}"]`)?.focus(),
      );
  };

  return (
    <div className="village" data-screen="S26">
      {has3d ? (
        <VillageMap
          playing={playing === true}
          busy={loading !== null}
          focusItem={focusItem}
          insets={INSETS}
          onSelect={onSelect}
          onFail={() => setHas3d(false)}
          onScene={() => undefined}
        />
      ) : null}
      <header className="village-bar">
        <Button variant="ghost" className="village-bar__back" onClick={back}>
          <Icon name="back" />
          {VILLAGE_TEXT.back}
        </Button>
        <h1 ref={title} tabIndex={-1} className="village-bar__title">
          {VILLAGE_TEXT.title}
        </h1>
        <div className="village-bar__coins">
          {status === 'error' ? (
            <p className="village-bar__error" role="alert">
              {VILLAGE_TEXT.balanceFailed}{' '}
              <Button size="sm" variant="outline" onClick={() => void load()}>
                {VILLAGE_TEXT.retry}
              </Button>
            </p>
          ) : (
            home && (
              <p className="village-bar__balance" aria-live="polite">
                {formatNumber(home.wallet.balance)} xu
              </p>
            )
          )}
          <Button variant="outline" size="sm" onClick={() => setHistory(true)}>
            {VILLAGE_TEXT.history}
          </Button>
        </div>
      </header>
      {!has3d && (
        <VillageGrid
          playing={playing === true}
          focusItem={focusItem}
          busy={loading !== null}
          onSelect={onSelect}
        />
      )}
      {soon && (
        <p
          className="village-soon"
          role="status"
          style={{ left: Math.max(16, Math.min(soon.x, window.innerWidth - 16)), top: soon.y + 8 }}
        >
          {VILLAGE_TEXT.soonNote}
        </p>
      )}
      {loading && (
        <LoadingOverlay
          name={loading.item.name}
          failed={loading.failed}
          onRetry={() => void openGame(loading.item)}
          onBack={backToMap}
        />
      )}
      <CoinHistorySheet open={history} onClose={() => setHistory(false)} />
    </div>
  );
}
