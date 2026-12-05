import { MISSION_TEXT, MISSION_TIER_LABEL, luckyDayLabel } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Icon } from '../../components';
import { missionRows, useMissionsStore } from './missions-store';
import { SLOT_ICON, trapTab, useDayChange } from './missions-ui';

/**
 * 023 REQ-5: "Nhiệm vụ hôm nay" — shown once per day and account at the first S26 opening (the page decides when),
 * focus on its title; "Xem nhiệm vụ" opens the panel, "Để sau" / Esc closes it. Closing is recorded for the account and
 * the day (AC-5.4). V26-89: the dark chat-style frame and the "Chỉ đường"-style rows of the panel.
 */
export function DailyBox({ onView, onLater }: { onView: () => void; onLater: () => void }) {
  const today = useMissionsStore((s) => s.today);
  const line = useMissionsStore((s) => s.line);
  const box = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useDayChange(true);
  useEffect(() => {
    title.current?.focus();
  }, []);
  if (!today) return null;
  return (
    <div className="missions-box__backdrop">
      <div
        ref={box}
        className="missions-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="missions-box-title"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            onLater();
          }
          trapTab(e, box.current);
        }}
      >
        <h2 id="missions-box-title" ref={title} tabIndex={-1} className="missions-box__title">
          {MISSION_TEXT.boxTitle}
        </h2>
        <p className="missions-box__date">{MISSION_TEXT.today(luckyDayLabel(today.day))}</p>
        {line && <p className="missions-panel__line missions-panel__line--ok">{line.text}</p>}
        <p className="missions-box__line">{MISSION_TEXT.boxLine}</p>
        <ul className="missions-list">
          {missionRows(today).map((m) => (
            <li key={m.slot} className="mission-row" data-mission={m.id} data-state={m.state}>
              <span className={`mission-row__icon mission-row__icon--${m.slot}`} aria-hidden="true">
                <Icon name={SLOT_ICON[m.slot]} size={22} />
              </span>
              <div className="mission-row__body">
                <div className="mission-row__top">
                  <span className="mission-row__tier">{MISSION_TIER_LABEL[m.slot]}</span>
                  <span className="mission-row__xu">+{m.xu} xu</span>
                </div>
                <p className="mission-row__name">{m.def.name}</p>
                <span className="mission-row__count">
                  {m.state === 'claimed'
                    ? MISSION_TEXT.claimed
                    : m.state === 'done'
                      ? MISSION_TEXT.done
                      : `${m.progress}/${m.target}`}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="missions-box__bonus">{MISSION_TEXT.boxBonus}</p>
        <div className="missions-box__actions">
          <button type="button" className="missions-btn" onClick={onLater}>
            {MISSION_TEXT.later}
          </button>
          <button type="button" className="missions-btn missions-btn--primary" onClick={onView}>
            {MISSION_TEXT.view}
          </button>
        </div>
      </div>
    </div>
  );
}
