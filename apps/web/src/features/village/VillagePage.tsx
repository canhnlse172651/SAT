import { drawableOf, formatNumber } from '@sat/shared';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, Icon } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { homePath } from '../../lib/home-path';
import { useDocumentTitle } from '../../lib/use-document-title';
import { canWebGL } from '../chibi/webgl';
import { CityLayer, type CityBridge } from '../city/CityLayer';
import { useCityStore } from '../city/city-store';
import { CoinHistorySheet } from '../game/CoinHistorySheet';
import { useGameStore } from '../game/game-store';
import { useQuizStore } from '../quiz/quiz-store';
import { topicPath } from '../conversation/conversation-text';
import { useProgressStore } from '../conversation/progress-store';
import { RESTAURANT_PATH } from '../conversation/story-text';
import { useStoryStore } from '../conversation/story-store';
import { LUCKY_PATH } from '../lucky/lucky-text';
import { TEMPLE_PATH } from '../temple/temple-path';
import { MissionsLayer } from '../missions/MissionsLayer';
import { useMissionsStore } from '../missions/missions-store';
import { openStore } from '../store/store-opener';
import type { VillageHandle } from './city-scene';
import { LoadingOverlay } from './LoadingOverlay';
import { VILLAGE_TEXT, focusSoon, lobbyPath, type ItemId, type VillageItem } from './village-items';
import { useVillageStore } from './village-store';
import { VillageGrid } from './VillageGrid';
import { VillageMap } from './VillageMap';
import './village.css';

/** Room under the map's buttons at the bottom (px); the top room is the bar's measured height (AC-4.3, NFR-4). */
const BOTTOM_INSET = 76;
/** How long the "Sắp ra mắt" line stays at least (AC-7.5). */
const SOON_MS = 3000;
/** How long the default-figure line stays (AC-12.10). */
const FIGURE_NOTE_MS = 4000;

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
  const [halt, setHalt] = useState(0);
  // 020: an invitation box is a dialog over the map — the "Chỉ đường" panel closes for it (019 AC-14.6)
  const invited = useCityStore((s) => s.incoming !== null);
  // 023 AC-7.3: the missions panel closes "Chỉ đường" (and "Chỉ đường" closes the panel, AC-7.4)
  const missionsOpen = useMissionsStore((s) => s.open);
  // 020: the online city layer over the map (other HVs, chat) — it draws through the scene handle
  const [scene, setScene] = useState<VillageHandle | null>(null);
  const [citySlot, setCitySlot] = useState<HTMLElement | null>(null);
  const cityBridge = useRef<CityBridge>(null);
  const [figureNoteDone, setFigureNoteDone] = useState(false);
  const [soon, setSoon] = useState<{ id: ItemId; x: number; y: number; at: number } | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [barBottom, setBarBottom] = useState(64);
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const measure = () => setBarBottom(Math.ceil(el.getBoundingClientRect().bottom) + 4);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);
  // 020 V26-49: the chat panels float over the map (glass) — opening or folding one never re-zooms the town (§7)
  const insets = useMemo(() => ({ top: barBottom, bottom: BOTTOM_INSET }), [barBottom]);
  // AC-12.10: the walking chibi is the HV's figure, or the default one when it cannot be loaded
  const figureKnown = home !== null || status === 'error';
  const figure = useMemo(
    () => (figureKnown ? drawableOf(home?.figure ?? null) : null),
    [figureKnown, home],
  );
  const figureFailed = status === 'error' && home === null;
  // the note shows for FIGURE_NOTE_MS once the figure has failed to load
  const figureNote = figureFailed && !figureNoteDone;
  useEffect(() => {
    if (!figureFailed) return;
    const timer = window.setTimeout(() => setFigureNoteDone(true), FIGURE_NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [figureFailed]);

  // AC-6.3: a fresh balance and "Đang chơi dở" each time S26 shows
  useEffect(() => {
    void load();
    void loadPlaying();
    // 022 AC-2.2, AC-2.5: the newest "{x}/3" of every topic building
    void useProgressStore.getState().load({ quiet: true });
    // V26-55 AC-14.1: the restaurant's story label
    void useStoryStore.getState().loadProgress();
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

  const onSelect = (
    item: VillageItem,
    el: HTMLElement | null,
    via: 'walk' | 'list' | 'card' = 'walk',
  ) => {
    if (useVillageStore.getState().loading) return; // AC-7.3
    if (item.kind === 'store') {
      setLastItem('store');
      openStore(navigate, 'village'); // AC-7.4
      return;
    }
    if (item.kind === 'topic' && item.topic) {
      setLastItem(item.id);
      // 022 AC-2.3, AC-2.4: S29 at once — S31 for Nhà hàng (V26-55); V26-57 NFR-10: how it was reached
      const source =
        via === 'card'
          ? 'card'
          : via === 'list'
            ? 'list'
            : item.id === 'airport' || item.id === 'station'
              ? item.id
              : 'map';
      void navigate(item.topic === 'nha-hang' ? RESTAURANT_PATH : topicPath(item.topic), {
        state: { fromMap: true, source },
      });
      return;
    }
    if (item.kind === 'temple') {
      setLastItem('temple');
      // 024 AC-2.3, AC-2.4: S32 at once (no loading screen or lobby); NFR-10: how it was reached
      void navigate(TEMPLE_PATH, {
        state: { fromMap: true, source: via === 'walk' ? 'map' : via },
      });
      return;
    }
    if (item.kind === 'lucky') {
      setLastItem('lucky');
      void navigate(LUCKY_PATH, { state: { fromMap: true } }); // 021 AC-2.2, AC-2.3: S28 at once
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
    <div
      className="village"
      data-screen="S26"
      // 020 NFR-9: an open chat panel starts just under the bar
      style={{ '--village-bar-bottom': `${barBottom}px` } as CSSProperties}
    >
      {has3d ? (
        <VillageMap
          playing={playing === true}
          busy={loading !== null}
          focusItem={focusItem}
          figure={figure}
          halt={halt}
          dialogOpen={history || invited || missionsOpen}
          insets={insets}
          onSelect={onSelect}
          onFail={() => setHas3d(false)}
          onScene={() => undefined}
          onHandle={setScene}
          onWalk={(to) => cityBridge.current?.walk?.(to)}
          onOthers={(view) => cityBridge.current?.others?.(view)}
          onOtherTap={(id) => cityBridge.current?.otherTap?.(id)}
          onGuideOpen={() => useMissionsStore.getState().setOpen(false)}
        />
      ) : null}
      <header ref={bar} className="village-bar">
        <Button variant="ghost" className="village-bar__back" onClick={back}>
          <Icon name="back" />
          {VILLAGE_TEXT.back}
        </Button>
        <h1 ref={title} tabIndex={-1} className="village-bar__title">
          {VILLAGE_TEXT.title}
        </h1>
        <div className="village-bar__coins">
          <div ref={setCitySlot} className="village-bar__city" />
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setHalt((n) => n + 1); // AC-12.9
              setHistory(true);
            }}
          >
            {VILLAGE_TEXT.history}
          </Button>
        </div>
      </header>
      {/* 023: right after the bar — "Nhiệm vụ" is the next Tab stop after "Lịch sử xu" (AC-15.1) */}
      <MissionsLayer
        mode={has3d ? '3d' : '2d'}
        scene={has3d ? scene : null}
        historyOpen={history}
        active={loading === null}
      />
      {!has3d && (
        <VillageGrid
          playing={playing === true}
          focusItem={focusItem}
          busy={loading !== null}
          onSelect={onSelect}
        />
      )}
      {figureNote && has3d && (
        <p className="village-soon village-soon--figure" role="status">
          {VILLAGE_TEXT.figureFailed}
        </p>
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
      <CityLayer
        mode={has3d ? '3d' : '2d'}
        active={loading === null}
        start={focusItem}
        scene={has3d ? scene : null}
        barSlot={citySlot}
        ref={cityBridge}
      />
      <CoinHistorySheet open={history} onClose={() => setHistory(false)} />
    </div>
  );
}
