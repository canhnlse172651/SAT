import { MISSION_TEXT, type MissionDef, type MissionPlace, missionPlaceAt } from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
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
/** How long "Bạn đã tới …" stays (AC-13.6). */
const ARRIVED_MS = 4000;
/** 020's "Quy tắc trò chuyện" box comes first: wait this long for the city to say whether it is needed (AC-5.5). */
const RULES_WAIT_MS = 4000;

/** The 2D card "Đi tới" focuses (AC-13.5): Phố giao tiếp → "Khách sạn", the first topic counted. */
const cardOf = (def: MissionDef): string | null =>
  def.goTo.kind === 'item' ? def.goTo.item : def.goTo.place === 'talk' ? 'conv2' : null;

/**
 * 023 on S26 (REQ-4 – REQ-7, REQ-12, REQ-13): the "Nhiệm vụ" button with its badge, the daily box (after 020's boxes),
 * the panel (never open with "Chỉ đường", "Lịch sử xu", the player list or a chat panel), the completion notice, the
 * bridge / gazebo arrivals on the 3D map and "Đi tới".
 */
export function MissionsLayer({
  mode,
  scene,
  historyOpen,
  active,
}: {
  mode: '3d' | '2d';
  /** The 3D scene once mounted (null on the 2D page). */
  scene: VillageHandle | null;
  historyOpen: boolean;
  /** False while a game's loading screen is up. */
  active: boolean;
}) {
  const today = useMissionsStore((s) => s.today);
  const status = useMissionsStore((s) => s.status);
  const open = useMissionsStore((s) => s.open);
  const setOpen = useMissionsStore((s) => s.setOpen);
  const rules = useCityStore((s) => s.rules);
  const invited = useCityStore((s) => s.incoming !== null);
  const cityPanel = useCityStore((s) => s.channelOpen || s.chatOpen || s.listOpen);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement | null>(null);
  const [box, setBox] = useState<'wait' | 'shown' | 'done'>('wait');
  const [firstDay, setFirstDay] = useState<string | null>(null);
  const [rulesWaited, setRulesWaited] = useState(false);
  const [arrived, setArrived] = useState<string | null>(null);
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

  useEffect(() => {
    if (!arrived) return;
    const timer = window.setTimeout(() => setArrived(null), ARRIVED_MS);
    return () => window.clearTimeout(timer);
  }, [arrived]);

  // REQ-13: "Đi tới" walks there like "Chỉ đường" (3D) or focuses the card / records the place (2D); nothing opens
  const goTo = (def: MissionDef) => {
    closePanel(false);
    if (mode === '3d' && scene) {
      if (def.goTo.kind === 'place') scene.guideTo(def.goTo.place);
      else if (def.goTo.item === 'store') scene.guideTo('store');
      else scene.guideToItem(def.goTo.item);
      return;
    }
    if (def.goTo.kind === 'place' && def.goTo.place !== 'talk') {
      const place = def.goTo.place;
      setArrived(MISSION_TEXT.arrived(place));
      void useMissionsStore.getState().report({ kind: 'place', place });
      return;
    }
    const id = cardOf(def);
    const card = id ? document.querySelector<HTMLElement>(`[data-item="${id}"]`) : null;
    card?.scrollIntoView({ block: 'center' });
    card?.focus();
  };

  return (
    <>
      <MissionsButton
        mode={mode}
        open={open}
        buttonRef={button}
        onToggle={() => (open ? closePanel(true) : openPanel())}
      />
      {open && <MissionsPanel panelRef={panel} onClose={closePanel} onGoTo={goTo} />}
      {box === 'shown' && status === 'ok' && (
        <DailyBox onView={() => closeBox(true)} onLater={() => closeBox(false)} />
      )}
      {arrived && (
        <p className="village-soon village-soon--figure" role="status">
          {arrived}
        </p>
      )}
      {!open && <MissionNotice />}
    </>
  );
}
