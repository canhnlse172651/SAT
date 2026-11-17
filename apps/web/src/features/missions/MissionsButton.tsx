import { MISSION_TEXT, missionBadge } from '@sat/shared';
import type { RefObject } from 'react';
import { Icon } from '../../components';
import { useMissionsStore } from './missions-store';

/**
 * 023 REQ-4: the round "Nhiệm vụ" button on S26, at the map's right edge under the balance and "Lịch sử xu" — a water
 * drop like 019's map buttons on the 3D map, opaque next to the balance on the 2D page (AC-4.2) — with its badge: rewards
 * waiting (1 – 4), a dot while missions are open, nothing once all is claimed or when the day could not be loaded.
 */
export function MissionsButton({
  mode,
  open,
  onToggle,
  buttonRef,
}: {
  mode: '3d' | '2d';
  open: boolean;
  onToggle: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
}) {
  const today = useMissionsStore((s) => s.today);
  const status = useMissionsStore((s) => s.status);
  const badge = today && status !== 'error' ? missionBadge(today) : null;
  const label = !badge
    ? MISSION_TEXT.button
    : badge.kind === 'count'
      ? MISSION_TEXT.buttonCount(badge.n)
      : badge.kind === 'dot'
        ? MISSION_TEXT.buttonOpen(badge.open)
        : MISSION_TEXT.buttonNone;
  return (
    <button
      ref={buttonRef}
      type="button"
      className={`missions-button missions-button--${mode} ${mode === '3d' ? 'village-zoom__btn' : ''}`}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onToggle}
    >
      <Icon name="list" size={22} />
      <span className="missions-button__tip" aria-hidden="true">
        {MISSION_TEXT.button}
      </span>
      {badge && badge.kind !== 'none' && (
        <span
          className={`missions-button__badge missions-button__badge--${badge.kind}`}
          data-badge={badge.kind === 'count' ? String(badge.n) : 'dot'}
          aria-hidden="true"
        >
          {badge.kind === 'count' ? badge.n : ''}
        </span>
      )}
    </button>
  );
}
