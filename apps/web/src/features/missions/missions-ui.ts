import { MISSION_TEXT, type MissionTier, type MissionView, nextVnMidnight } from '@sat/shared';
import { useEffect, useState, type KeyboardEvent } from 'react';
import { useMissionsStore } from './missions-store';

/** V26-89: the icon tile of a slot (Chủ đề, Hoạt động, Trò chơi) in the panel and the daily box. */
export const SLOT_ICON: Record<MissionTier, 'chat' | 'map' | 'cards'> = {
  easy: 'chat',
  medium: 'map',
  hard: 'cards',
};

/** A minute is enough for "Làm mới sau {h} giờ {m} phút" (AC-6.4). */
const TICK_MS = 15_000;

export const stateText = (m: Pick<MissionView, 'state'>) =>
  m.state === 'claimed'
    ? MISSION_TEXT.claimed
    : m.state === 'done'
      ? MISSION_TEXT.done
      : MISSION_TEXT.doing;

/** Server time now (device clock ignored, AC-6.4, NFR-4), re-read every `TICK_MS`. */
export function useServerNow(offset: number): number {
  const [now, setNow] = useState(() => Date.now() + offset);
  useEffect(() => {
    const tick = () => setNow(Date.now() + offset);
    tick();
    const timer = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(timer);
  }, [offset]);
  return now;
}

/** AC-10.4: at 00:00 VN (server time) the open box / panel switches to the new day within 5 s. */
export function useDayChange(active: boolean) {
  const offset = useMissionsStore((s) => s.offset);
  const day = useMissionsStore((s) => s.today?.day);
  const dayChanged = useMissionsStore((s) => s.dayChanged);
  useEffect(() => {
    if (!active || !day) return;
    const at = Date.now() + offset;
    const wait = Math.max(0, nextVnMidnight(at) - at) + 1500;
    const timer = window.setTimeout(() => void dayChanged(), wait);
    return () => window.clearTimeout(timer);
  }, [active, day, offset, dayChanged]);
}

/** Tab stays inside the panel / box while it is open (AC-15.2). */
export function trapTab(e: KeyboardEvent, box: HTMLElement | null) {
  if (e.key !== 'Tab' || !box) return;
  const items = [
    ...box.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex="0"]'),
  ];
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !box.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}
