import { MISSION_TEXT } from '@sat/shared';
import { useMissionsStore } from './missions-store';
import './missions.css';

/**
 * 023 REQ-12: "Hoàn thành nhiệm vụ …" at the top edge of the activity screen (S23, S24, S25, S26, S30, S31) for 6 s, with
 * "Đóng"; it never takes the focus, pauses nothing, and is read once by screen readers (`role=status`).
 */
export function MissionNotice() {
  const notice = useMissionsStore((s) => s.notice);
  const dismiss = useMissionsStore((s) => s.dismissNotice);
  return (
    <div className="mission-notice-slot" role="status" aria-live="polite">
      {notice && (
        <div className="mission-notice" key={notice.key}>
          <p className="mission-notice__text">{notice.text}</p>
          <button
            type="button"
            className="mission-notice__close"
            tabIndex={-1}
            onClick={dismiss}
            aria-label={MISSION_TEXT.close}
          >
            {MISSION_TEXT.close}
          </button>
        </div>
      )}
    </div>
  );
}
