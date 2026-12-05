import { drawableOf, formatNumber } from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { Button, ErrorState, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { ChibiStage } from '../chibi/ChibiStage';
import { canWebGL } from '../chibi/webgl';
import { useGameStore } from '../game/game-store';
import { QuizLobby } from './QuizLobby';
import { RunnerLobby } from './RunnerLobby';
import { Scene3DError, type Scene3DFailure } from './Scene3DError';
import { VILLAGE_PATH, VILLAGE_TEXT, focusSoon, gameOf, type VillageItem } from './village-items';
import { useVillageStore } from './village-store';
import './village.css';

/**
 * S27 "Sảnh chờ" (019 REQ-8 – REQ-10): one lobby screen for every game of the map. A slug that is not a game of §7
 * (unknown, "Sắp ra mắt", the Store) is A05 (AC-2.4). Without 3D (no WebGL, or the figure's stage did not start) it is
 * the 3D error screen (V26-96).
 */
export function LobbyPage() {
  const { game } = useParams();
  const item = gameOf(game);
  if (!item) return <NotFoundPage />;
  return <Lobby key={item.id} item={item} />;
}

function Lobby({ item }: { item: VillageItem }) {
  useDocumentTitle(item.name);
  useShellFocus(true); // AC-8.1: full window, no cart icon
  const navigate = useNavigate();
  const { state } = useLocation();
  const fromMap = (state as { fromMap?: boolean } | null)?.fromMap === true;
  const status = useGameStore((s) => s.status);
  const home = useGameStore((s) => s.home);
  const load = useGameStore((s) => s.load);
  const title = useRef<HTMLHeadingElement>(null);
  // V26-99 P3: why the lobby figure cannot run (null while it can)
  const [fail3d, setFail3d] = useState<Scene3DFailure | null>(() =>
    canWebGL() ? null : 'noWebGL',
  );
  const has3d = fail3d === null;

  // the loading screen fetched it already; a direct link or a refresh loads it here
  useEffect(() => {
    if (!fromMap || useGameStore.getState().status !== 'ok') void load();
  }, [fromMap, load]);

  useEffect(() => {
    focusSoon(() => title.current); // NFR-6
  }, []);

  // AC-8.5: back to the map, focus on this game's building
  const backToMap = () => {
    useVillageStore.getState().setLastItem(item.id);
    if (fromMap) void navigate(-1);
    else void navigate(VILLAGE_PATH, { replace: true });
  };
  // the browser's back from a lobby opened on the map lands on the map: focus this building there too
  useEffect(() => {
    const onPop = () => useVillageStore.getState().setLastItem(item.id);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [item.id]);

  const ok = status === 'ok' && home !== null;
  const figure = drawableOf(home?.figure ?? null);

  if (!has3d)
    return (
      <div className="lobby lobby--error" data-screen="S27" data-game={item.slug}>
        <Scene3DError screen="S27" reason={fail3d ?? 'init'} />
      </div>
    );

  return (
    <div className="lobby" data-screen="S27" data-game={item.slug}>
      <section className="lobby__stage" aria-label="Nhân vật">
        {home && (
          <ChibiStage
            figure={figure}
            height={320}
            className="lobby__chibi"
            onFail={(reason) => setFail3d((r) => r ?? reason)}
          />
        )}
      </section>
      <section className="lobby__panel">
        <h1 ref={title} tabIndex={-1} className="lobby__title">
          {item.name}
        </h1>
        <p className="lobby__desc">{item.description}</p>
        {status === 'error' ? (
          <ErrorState title={VILLAGE_TEXT.lobbyFailed} message="" onRetry={() => void load()} />
        ) : !ok ? (
          <Skeleton height={40} />
        ) : (
          <p className="lobby__balance">{formatNumber(home.wallet.balance)} xu</p>
        )}
        {item.id === 'runner' ? <RunnerLobby ready={ok} /> : <QuizLobby ready={ok} />}
        <Button variant="outline" className="lobby__back" onClick={backToMap}>
          {VILLAGE_TEXT.backToMap}
        </Button>
      </section>
    </div>
  );
}
