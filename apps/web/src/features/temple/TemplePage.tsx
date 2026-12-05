import {
  CUSHIONS,
  type RoomPoint,
  TEMPLE_POINTS,
  type TempleArea,
  cushionApproach,
  drawableOf,
} from '@sat/shared';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, Icon, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { createDomWriter } from '../chibi/scene-perf';
import { canWebGL } from '../chibi/webgl';
import { useGameStore } from '../game/game-store';
import { focusSoon } from '../village/village-items';
import { useVillageStore } from '../village/village-store';
import { MyPrayers } from './MyPrayers';
import { OfferingDialog } from './OfferingDialog';
import { PrayerDialog } from './PrayerDialog';
import { type TempleConnection, connectTemple, useTempleLive } from './temple-live';
import type { Anchors, OtherView, TempleSceneHandle, TempleTap } from './temple-scene';
import { MissionNotice } from '../missions/MissionNotice';
import { importWithRetry } from '../../lib/load-with-retry';
import { Scene3DError, type Scene3DFailure } from '../village/Scene3DError';
import { useTempleStore } from './temple-store';
import { TEMPLE_TEXT } from './temple-text';
import './temple.css';

const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

type Box = 'pray' | 'offer' | 'mine' | null;
type Act = 'bow' | 'pray' | 'offer' | 'standUp' | 'enter' | 'sit' | 'sitOff' | 'exit';

/** The buttons of the bottom panel, in the order of REQ-4 – REQ-6 ("Ngồi vào bồ đoàn" off while every cushion is taken). */
function PanelActions({
  acts,
  labels,
  bowing,
  onAct,
}: {
  acts: readonly Act[];
  labels: Readonly<Record<Act, string>>;
  bowing: boolean;
  onAct: (a: Act, el: HTMLElement) => void;
}) {
  return (
    <div className="temple-panel__buttons">
      {acts.map((a) => (
        <Button
          key={a}
          disabled={a === 'sitOff' || (a === 'bow' && bowing)}
          onClick={(e) => onAct(a, e.currentTarget)}
        >
          {labels[a]}
        </Button>
      ))}
    </div>
  );
}

/** The free cushion nearest the HV (AC-6.1 "Ngồi vào bồ đoàn"), or null. */
function nearestFree(
  at: RoomPoint,
  taken: readonly (string | null)[],
  me: string | null,
): number | null {
  let best: number | null = null;
  let bestD = Infinity;
  for (const c of CUSHIONS) {
    const who = taken[c.id];
    if (who && who !== me) continue;
    const d = Math.hypot(c.x - at.x, c.z - at.z);
    if (d < bestD) {
      bestD = d;
      best = c.id;
    }
  }
  return best;
}

/**
 * S32 "Chùa" (024): full window without the HV shell (AC-1.1) — top bar ("Quay lại", "Chùa · 寺庙 sìmiào", the area,
 * "Lời cầu nguyện của tôi"), the 3D temple (or, when 3D cannot run, the error screen — V26-96) with the names of the other HVs present
 * (REQ-11), and the bottom panel whose line and buttons follow where the HV is: the court, the hall standing, kneeling
 * on a cushion, or standing because every cushion is taken (REQ-4 – REQ-6). Boxes: "Cầu nguyện", "Cúng dường",
 * "Lời cầu nguyện của tôi".
 */
export function TemplePage() {
  useDocumentTitle(TEMPLE_TEXT.name);
  useShellFocus(true);
  const navigate = useNavigate();
  const location = useLocation();
  const status = useTempleStore((s) => s.status);
  const load = useTempleStore((s) => s.load);
  const reset = useTempleStore((s) => s.reset);
  const balance = useTempleStore((s) => s.data?.balance ?? 0);
  const home = useGameStore((s) => s.home);
  const homeStatus = useGameStore((s) => s.status);
  const loadHome = useGameStore((s) => s.load);
  const liveStatus = useTempleLive((s) => s.status);
  const players = useTempleLive((s) => s.players);
  const seats = useTempleLive((s) => s.seats);
  const me = useTempleLive((s) => s.me);
  const bows = useTempleLive((s) => s.bows);

  // V26-99 P3: why the 3D temple cannot run (null while it can)
  const [fail3d, setFail3d] = useState<Scene3DFailure | null>(() =>
    canWebGL() ? null : 'noWebGL',
  );
  const has3d = fail3d === null;
  const fail = useCallback((reason: Scene3DFailure) => setFail3d((r) => r ?? reason), []);
  // reduced motion (the HV's own setting) only — a slow device lowers the scene's quality instead (V26-99 P2-6)
  const [still] = useState(reducedMotion);
  // V26-99 P2-2: the 3D chunk downloads while the temple's data loads (the mount below finds it in the module cache)
  useEffect(() => {
    if (has3d) void import('./temple-scene').catch(() => undefined);
  }, [has3d]);
  const [area, setArea] = useState<TempleArea>('court');
  const [seat, setSeat] = useState<number | null>(null);
  const [bowing, setBowing] = useState(false);
  const [box, setBox] = useState<Box>(null);
  const [message, setMessage] = useState<{ text: string; at: number } | null>(null);
  const [announce, setAnnounce] = useState('');

  const stageHost = useRef<HTMLDivElement>(null);
  const names = useRef(new Map<string, HTMLElement>());
  const scene = useRef<TempleSceneHandle | null>(null);
  const conn = useRef<TempleConnection | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const openers = useRef<Partial<Record<Exclude<Box, null>, HTMLElement | null>>>({});
  const source = (location.state as { source?: string } | null)?.source ?? 'link';

  const say = useCallback((text: string) => {
    setMessage({ text, at: Date.now() });
    setAnnounce('');
    window.setTimeout(() => setAnnounce(text), 30);
  }, []);
  const tell = useCallback((text: string) => {
    setAnnounce('');
    window.setTimeout(() => setAnnounce(text), 30);
  }, []);

  // a fresh state each opening (AC-1.5: nothing typed or chosen survives leaving)
  useEffect(() => {
    // V26-96: without 3D nothing is opened — the page is the error screen
    if (!canWebGL()) return;
    reset();
    void load({ source });
    return () => reset();
    // the source only (NFR-10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, reset]);
  useEffect(() => {
    if (homeStatus === 'idle') void loadHome();
  }, [homeStatus, loadHome]);
  useEffect(() => {
    if (status === 'ok') focusSoon(() => title.current);
  }, [status]);

  // REQ-11: the live hall while S32 is open in 3D
  useEffect(() => {
    if (!has3d || status !== 'ok') return;
    const c = connectTemple();
    conn.current = c;
    return () => {
      c.stop(true);
      conn.current = null;
    };
  }, [has3d, status]);

  /* ---------- the 3D scene ---------- */
  const figure = useMemo(() => drawableOf(home?.figure ?? null), [home?.figure]);
  // V26-99 P0-6: the names follow the scene's anchors, writing a style only when it changes
  const dom = useRef(createDomWriter()).current;
  const lastAnchors = useRef<Anchors | null>(null);
  const layout = useCallback(
    (a: Anchors) => {
      lastAnchors.current = a;
      for (const [id, el] of names.current) {
        const an = a[id];
        if (!an || !an.on) {
          dom.style(el, 'visibility', 'hidden');
          continue;
        }
        dom.style(el, 'visibility', 'visible');
        dom.style(el, 'transform', `translate(${an.x}px, ${an.head - 4}px) translate(-50%, -100%)`);
      }
    },
    [dom],
  );
  // a name that mounts while the scene is still is placed at once (the scene draws no frame for it)
  useEffect(() => {
    if (lastAnchors.current) layout(lastAnchors.current);
  }, [players, layout]);
  const tapRef = useRef<(t: TempleTap) => void>(() => undefined);
  const ready = status === 'ok' && (!!home || homeStatus === 'error' || homeStatus === 'ok');
  useEffect(() => {
    if (!has3d || !ready) return;
    const host = stageHost.current;
    if (!host) return;
    let gone = false;
    let h: TempleSceneHandle | null = null;
    void importWithRetry(() => import('./temple-scene'))
      .then(({ mountTemple }) => {
        if (gone) return;
        try {
          h = mountTemple(host, {
            figure,
            still,
            onFrame: layout,
            onTap: (t) => tapRef.current(t),
            onError: () => fail('contextLost'),
          });
        } catch (err) {
          console.error('S32: the 3D temple could not be built', err);
          fail('init');
          return;
        }
        scene.current = h;
      })
      .catch(() => {
        // the chunk, after its retries (P3-2)
        if (!gone) fail('chunk');
      });
    return () => {
      gone = true;
      scene.current = null;
      h?.dispose();
    };
    // the figure and motion of the first mount; later changes go through the handle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [has3d, ready, layout, fail]);
  useEffect(() => {
    scene.current?.setStill(still);
  }, [still]);

  // the others: their chibis and walks (AC-11.1)
  const othersList: OtherView[] = useMemo(
    () =>
      Object.values(players).map((p) => ({
        id: p.id,
        figure: p.figure,
        area: p.area,
        from: p.from,
        to: p.to,
        at: p.at,
        seat: p.seat,
      })),
    [players],
  );
  useEffect(() => {
    scene.current?.setOthers(othersList);
  }, [othersList]);
  const bowSeen = useRef(0);
  useEffect(() => {
    for (const b of bows)
      if (b.at > bowSeen.current) {
        bowSeen.current = b.at;
        scene.current?.otherBow(b.id, b.times);
      }
  }, [bows]);

  /* ---------- actions ---------- */
  const takenByOthers = (id: number) => {
    const who = seats[id];
    return !!who && who !== me;
  };
  const full = seat === null && CUSHIONS.every((c) => takenByOthers(c.id));

  const standIfSeated = () => {
    if (seat === null) return;
    scene.current?.standUp();
    conn.current?.stand();
    setSeat(null);
  };

  const walk = (to: RoomPoint, then?: () => void) => {
    const s = scene.current;
    if (!s) return;
    standIfSeated();
    const from = s.position();
    const end = s.walkTo(to, () => then?.());
    conn.current?.move(s.area(), from, end);
  };

  const enterHall = () => {
    const s = scene.current;
    if (!s) return;
    walk(TEMPLE_POINTS.hallOut, () => {
      s.changeArea(TEMPLE_POINTS.hallIn, () => {
        setArea('hall');
        tell(TEMPLE_TEXT.inArea(TEMPLE_TEXT.hall));
      });
      const p = { x: TEMPLE_POINTS.hallIn.x, z: TEMPLE_POINTS.hallIn.z };
      conn.current?.move('hall', p, p);
    });
  };
  const exitHall = () => {
    const s = scene.current;
    if (!s) return;
    walk({ x: TEMPLE_POINTS.hallIn.x, z: TEMPLE_POINTS.hallIn.z }, () => {
      const out = { ...TEMPLE_POINTS.hallOut, heading: 0 };
      s.changeArea(out, () => {
        setArea('court');
        tell(TEMPLE_TEXT.inArea(TEMPLE_TEXT.court));
      });
      const p = { x: out.x, z: out.z };
      conn.current?.move('court', p, p);
    });
  };
  const sitOn = (id: number) => {
    if (takenByOthers(id)) {
      say(TEMPLE_TEXT.seatTaken);
      return;
    }
    walk(cushionApproach(id), () => {
      void (async () => {
        const ok = (await conn.current?.sit(id)) ?? true;
        if (!ok) {
          say(TEMPLE_TEXT.seatTaken);
          return;
        }
        scene.current?.kneel(id);
        setSeat(id);
        tell(TEMPLE_TEXT.seated);
      })();
    });
  };
  const sitNearest = () => {
    const s = scene.current;
    if (!s) return;
    const id = nearestFree(s.position(), seats, me);
    if (id !== null) sitOn(id);
  };
  const bow = () => {
    if (bowing) return;
    if (still || !scene.current) {
      say(TEMPLE_TEXT.bowed);
      conn.current?.bow(3);
      return;
    }
    setBowing(true);
    conn.current?.bow(3);
    scene.current.bow(3, () => {
      setBowing(false);
      tell(TEMPLE_TEXT.bowed);
    });
  };
  const bowOnce = () => {
    conn.current?.bow(1);
    scene.current?.bow(1, () => undefined);
  };

  const onTap = (t: TempleTap) => {
    if (box || liveStatus === 'replaced') return;
    if (t.kind === 'hallDoor') enterHall();
    else if (t.kind === 'exitDoor') exitHall();
    else if (t.kind === 'cushion') sitOn(t.id);
    else walk(t.p);
  };
  // the scene calls the latest handler (refs are written after render, never during it)
  useEffect(() => {
    tapRef.current = onTap;
  });

  const open = (b: Exclude<Box, null>, el: HTMLElement | null) => {
    openers.current[b] = el;
    setBox(b);
  };
  const closeBox = () => {
    const b = box;
    setBox(null);
    if (b) {
      const el = openers.current[b];
      window.setTimeout(() => el?.focus(), 0);
    }
  };

  const back = () => {
    // 024 AC-2.5: S26 puts the chibi at the temple's door, back to it, and focuses the building (or its list item)
    useVillageStore.getState().setLastItem('temple');
    conn.current?.stop(true);
    const fromMap = (location.state as { fromMap?: boolean } | null)?.fromMap === true;
    if (fromMap && location.key !== 'default') void navigate(-1);
    else void navigate('/giai-tri', { replace: true });
  };

  // the message line fades after a while (it stays in the live region)
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [message]);

  /* ---------- render ---------- */
  const areaName = area === 'hall' ? TEMPLE_TEXT.hall : TEMPLE_TEXT.court;
  const topBar = (
    <header className="temple-bar">
      <Button variant="ghost" className="temple-bar__back" onClick={back}>
        <Icon name="back" />
        {TEMPLE_TEXT.back}
      </Button>
      <div className="temple-bar__mid">
        <h1 ref={title} tabIndex={-1} className="temple-bar__title">
          {TEMPLE_TEXT.title}
        </h1>
        {has3d && status === 'ok' && <p className="temple-bar__area">{areaName}</p>}
      </div>
      {has3d && status === 'ok' ? (
        <Button
          variant="outline"
          size="sm"
          className="temple-bar__mine"
          onClick={(e) => open('mine', e.currentTarget)}
        >
          {TEMPLE_TEXT.mine}
        </Button>
      ) : (
        <span />
      )}
    </header>
  );

  if (!has3d)
    return (
      <div className="temple" data-screen="S32" data-view="none">
        {topBar}
        <Scene3DError className="temple__error" screen="S32" reason={fail3d ?? 'init'} />
      </div>
    );
  if (status === 'error')
    return (
      <div className="temple" data-screen="S32">
        {topBar}
        <div className="temple-load-error" role="alert">
          <p>{TEMPLE_TEXT.loadFailed}</p>
          <div className="temple-load-error__actions">
            <Button onClick={() => void load({ source })}>{TEMPLE_TEXT.retry}</Button>
            <Button variant="outline" onClick={back}>
              {TEMPLE_TEXT.back}
            </Button>
          </div>
        </div>
      </div>
    );
  if (status !== 'ok')
    return (
      <div className="temple" data-screen="S32">
        {topBar}
        <div className="temple-loading">
          <Skeleton height={240} />
        </div>
      </div>
    );

  const practice: Act[] = ['bow', 'pray', 'offer'];
  let line: string | null = null;
  let acts: Act[];
  if (area === 'court') {
    line = TEMPLE_TEXT.courtLine;
    acts = ['enter'];
  } else if (seat !== null) {
    acts = [...practice, 'standUp'];
  } else if (full) {
    line = TEMPLE_TEXT.full;
    acts = [...practice, 'sitOff', 'exit'];
  } else {
    line = TEMPLE_TEXT.hallLine;
    acts = ['sit', 'exit'];
  }
  const LABEL: Record<Act, string> = {
    bow: TEMPLE_TEXT.bow,
    pray: TEMPLE_TEXT.pray,
    offer: TEMPLE_TEXT.offer,
    standUp: TEMPLE_TEXT.standUp,
    enter: TEMPLE_TEXT.enter,
    sit: TEMPLE_TEXT.sit,
    sitOff: TEMPLE_TEXT.sit,
    exit: TEMPLE_TEXT.exit,
  };
  const run = (a: Act, el: HTMLElement) => {
    if (a === 'bow') bow();
    else if (a === 'pray') open('pray', el);
    else if (a === 'offer') open('offer', el);
    else if (a === 'standUp') standIfSeated();
    else if (a === 'enter') enterHall();
    else if (a === 'sit') sitNearest();
    else if (a === 'exit') exitHall();
  };
  return (
    <div className="temple" data-screen="S32" data-view="3d" data-area={area}>
      {topBar}
      <MissionNotice />
      <div className="temple-stage">
        <div
          ref={stageHost}
          className="temple-stage__host"
          aria-label={TEMPLE_TEXT.sceneLabel(areaName)}
          role="img"
        >
          {Object.values(players).map((p) => (
            <span
              key={p.id}
              className="temple-name"
              ref={(el) => {
                if (el) names.current.set(p.id, el);
                else names.current.delete(p.id);
              }}
            >
              {p.name}
            </span>
          ))}
        </div>
        {liveStatus === 'replaced' && (
          <div className="temple-elsewhere" role="alert">
            <p>{TEMPLE_TEXT.elsewhere}</p>
            <Button onClick={() => conn.current?.takeover()}>{TEMPLE_TEXT.useHere}</Button>
          </div>
        )}
      </div>
      <section className="temple-panel" aria-label={areaName}>
        {message && (
          <p className="temple-panel__message" key={message.at}>
            {message.text}
          </p>
        )}
        <div className="temple-panel__head">
          {line && <p className="temple-panel__line">{line}</p>}
          <p className="temple-panel__balance">{TEMPLE_TEXT.balance(balance)}</p>
        </div>
        <PanelActions acts={acts} labels={LABEL} bowing={bowing} onAct={run} />
      </section>
      <p className="sr-only" aria-live="polite" role="status">
        {announce}
      </p>
      {box === 'pray' && (
        <PrayerDialog
          onClose={closeBox}
          onSent={() => {
            closeBox();
            say(TEMPLE_TEXT.sent);
            bowOnce();
          }}
        />
      )}
      {box === 'offer' && (
        <OfferingDialog
          onClose={closeBox}
          onDone={(a) => {
            closeBox();
            say(TEMPLE_TEXT.thanks(a));
            bowOnce();
          }}
        />
      )}
      {box === 'mine' && <MyPrayers onClose={closeBox} />}
    </div>
  );
}
