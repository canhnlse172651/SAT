import { type MissionDef, type MissionPlace, missionPlaceAt } from '@sat/shared';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCityStore } from '../city/city-store';
import type { VillageHandle } from '../village/city-scene';
import { DailyBox } from './DailyBox';
import { MissionNotice } from './MissionNotice';
import { MissionsButton } from './MissionsButton';
import { MissionsPanel } from './MissionsPanel';
import { useMissionsStore } from './missions-store';
import './missions.css';

/** How often the chibi's position is checked for the bridge / gazebo missions (§7 #1, #2). */
const PLACE_POLL_MS = 300;
/** 020's "Quy tắc trò chuyện" box comes first: wait this long for the city to say whether it is needed (AC-5.5). */
const RULES_WAIT_MS = 4000;

/** The height of S26's top bar (019 sets it on `.village`), for a button lifted out of the map. */
function barBottom(): string {
  const village = document.querySelector<HTMLElement>('.village');
  return village ? village.style.getPropertyValue('--village-bar-bottom') : '';
}

/**
 * 023 on S26 (REQ-4 – REQ-7, REQ-12, REQ-13): the "Nhiệm vụ" button with its badge, the daily box (after 020's boxes),
 * the panel (never open with "Chỉ đường", "Lịch sử xu", the player list or a chat panel), the completion notice, the
 * bridge / gazebo arrivals on the 3D map and "Đi tới".
 */
export function MissionsLayer({
  scene,
  historyOpen,
  active,
  onBoxes,
}: {
  /** The 3D scene once mounted (null until then). */
  scene: VillageHandle | null;
  historyOpen: boolean;
  /** False while a game's loading screen is up. */
  active: boolean;
  /** 019 AC-17.3 (V26-105): whether 020's "Quy tắc trò chuyện" or the daily box is open or may still open. */
  onBoxes?: (pending: boolean) => void;
}) {
  const today = useMissionsStore((s) => s.today);
  const status = useMissionsStore((s) => s.status);
  const open = useMissionsStore((s) => s.open);
  const setOpen = useMissionsStore((s) => s.setOpen);
  const rules = useCityStore((s) => s.rules);
  const invited = useCityStore((s) => s.incoming !== null);
  const cityPanel = useCityStore((s) => s.channelOpen || s.chatOpen || s.listOpen);
  const listOpen = useCityStore((s) => s.listOpen);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement | null>(null);
  const [box, setBox] = useState<'wait' | 'shown' | 'done'>('wait');
  const [firstDay, setFirstDay] = useState<string | null>(null);
  const [rulesWaited, setRulesWaited] = useState(false);
  const reported = useRef(new Set<MissionPlace>());

  // AC-4.4: fresh missions every time S26 shows
  useEffect(() => {
    void useMissionsStore.getState().load();
    return () => useMissionsStore.getState().setOpen(false);
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => setRulesWaited(true), RULES_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, []);
  // the box belongs to the day of this S26 opening — it never pops up by itself at 00:00 (§8)
  if (today && firstDay === null) setFirstDay(today.day);

  // AC-5.1, AC-5.5, AC-5.6: once per day and account, after 020's rules box / an invitation / "Lịch sử xu"
  const blocked =
    !active ||
    historyOpen ||
    invited ||
    rules === 'needed' ||
    (rules === 'unknown' && !rulesWaited);
  const wantBox =
    box === 'wait' &&
    today !== null &&
    today.day === firstDay &&
    !today.boxSeen &&
    !today.panelSeen &&
    !open;
  if (wantBox && !blocked) setBox('shown');
  if (box === 'wait' && today && (today.boxSeen || today.panelSeen)) setBox('done');

  // 019 AC-17.3: the walk to the Store waits for the rules box and for the daily box (shown, or due once it may show);
  // a failed missions load never shows the box, so it never holds the walk
  const rulesPending = rules === 'needed' || (rules === 'unknown' && !rulesWaited);
  const boxPending =
    box === 'shown' || (box === 'wait' && status !== 'error' && (today === null || wantBox));
  const boxesPending = rulesPending || boxPending;
  useEffect(() => {
    onBoxes?.(boxesPending);
  }, [boxesPending, onBoxes]);

  const closeBox = (view: boolean) => {
    setBox('done');
    useMissionsStore.getState().seen('box');
    if (view) setOpen(true);
    else requestAnimationFrame(() => button.current?.focus());
  };

  // REQ-7: the panel and 020's panels / "Lịch sử xu" never show together
  useEffect(() => {
    if ((cityPanel || historyOpen) && useMissionsStore.getState().open) setOpen(false);
  }, [cityPanel, historyOpen, setOpen]);
  const openPanel = () => {
    const city = useCityStore.getState();
    city.setChannelOpen(false);
    city.setChatOpen(false);
    city.setListOpen(false);
    city.setCard(null);
    setOpen(true);
  };
  const closePanel = (refocus: boolean) => {
    setOpen(false);
    if (refocus) requestAnimationFrame(() => button.current?.focus());
  };

  // AC-7.3: 020's "Người chơi online" is a modal over the whole window (its scrim lies above everything of S26), yet
  // "Nhiệm vụ" must stay usable to close it and open the panel — while the list is open the button is lifted above that
  // scrim, at the same place (S26 fills the window, so the bar's height is all it needs)
  const lifted = listOpen ? barBottom() : null;

  // AC-7.2: a press outside closes the panel; on the map it sets no target and selects nothing
  useEffect(() => {
    if (!open) return;
    let swallowClick = false;
    const onPress = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || panel.current?.contains(t) || button.current?.contains(t)) return;
      setOpen(false);
      if (t.closest('.village-map') && !t.closest('.village-zoom')) {
        e.stopPropagation();
        swallowClick = true;
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      e.stopPropagation();
      e.preventDefault();
    };
    document.addEventListener('pointerdown', onPress, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('pointerdown', onPress, true);
      // the click of the press that closed the panel still comes: drop it once
      window.setTimeout(() => document.removeEventListener('click', onClick, true), 400);
    };
  }, [open, setOpen]);

  // §7 #1, #2 on the 3D map: the chibi on the bridge deck / near the gazebo, however it walked there
  const watched = (today?.missions ?? [])
    .filter((m) => m.state === 'doing' && (m.id === 'bridge' || m.id === 'gazebo'))
    .map((m) => m.id as MissionPlace)
    .join();
  useEffect(() => {
    if (!scene || !watched) return;
    const places = watched.split(',') as MissionPlace[];
    const timer = window.setInterval(() => {
      const p = scene.ownPosition();
      const place = missionPlaceAt(p.x, p.z);
      if (!place || !places.includes(place) || reported.current.has(place)) return;
      reported.current.add(place);
      void useMissionsStore.getState().report({ kind: 'place', place });
    }, PLACE_POLL_MS);
    return () => window.clearInterval(timer);
  }, [scene, watched]);

  // REQ-13: "Đi tới" walks there like "Chỉ đường"; nothing opens
  const goTo = (def: MissionDef) => {
    closePanel(false);
    if (!scene) return;
    if (def.goTo.kind === 'place') scene.guideTo(def.goTo.place);
    else if (def.goTo.item === 'store') scene.guideTo('store');
    else scene.guideToItem(def.goTo.item);
  };

  const missionsButton = (
    <MissionsButton
      open={open}
      buttonRef={button}
      onToggle={() => (open ? closePanel(true) : openPanel())}
    />
  );
  return (
    <>
      {lifted !== null
        ? createPortal(
            <div
              className="missions-lift"
              style={lifted ? ({ '--village-bar-bottom': lifted } as CSSProperties) : undefined}
            >
              {missionsButton}
            </div>,
            document.body,
          )
        : missionsButton}
      {open && <MissionsPanel panelRef={panel} onClose={closePanel} onGoTo={goTo} />}
      {box === 'shown' && status === 'ok' && (
        <DailyBox onView={() => closeBox(true)} onLater={() => closeBox(false)} />
      )}
      {!open && <MissionNotice />}
    </>
  );
}
