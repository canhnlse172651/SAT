import {
  MISSION_BONUS_XU,
  MISSION_TEXT,
  MISSION_TIER_LABEL,
  type MissionDef,
  type MissionSlot,
  luckyDayLabel,
  nextVnMidnight,
  refreshText,
} from '@sat/shared';
import { useEffect, useRef, type RefObject } from 'react';
import { Icon } from '../../components';
import { missionRows, useMissionsStore } from './missions-store';
import { SLOT_ICON, stateText, trapTab, useDayChange, useServerNow } from './missions-ui';

/**
 * 023 REQ-6, REQ-7, REQ-15: the panel "Nhiệm vụ hằng ngày" under the "Nhiệm vụ" button — the day's 3 missions, the bonus
 * row, the countdown and the notes; "Nhận thưởng" credits the wallet, "Đi tới" walks there (S26 decides how).
 * V26-89: styled like 020's chat panel (dark smoky, ≈ 70 % with a light blur over the 3D map, a round "Đóng") with rows
 * like the "Chỉ đường" menu (an icon tile, thin separators) and a bright green "Nhận thưởng".
 */
export function MissionsPanel({
  onClose,
  onGoTo,
  panelRef,
}: {
  /** `refocus`: give the focus back to the "Nhiệm vụ" button (not after "Đi tới"). */
  onClose: (refocus: boolean) => void;
  onGoTo: (def: MissionDef) => void;
  panelRef?: RefObject<HTMLElement | null>;
}) {
  const status = useMissionsStore((s) => s.status);
  const today = useMissionsStore((s) => s.today);
  const offset = useMissionsStore((s) => s.offset);
  const line = useMissionsStore((s) => s.line);
  const announce = useMissionsStore((s) => s.announce);
  const claiming = useMissionsStore((s) => s.claiming);
  const claim = useMissionsStore((s) => s.claim);
  const load = useMissionsStore((s) => s.load);
  const title = useRef<HTMLHeadingElement>(null);
  const own = useRef<HTMLElement>(null);
  const box = panelRef ?? own;
  const now = useServerNow(offset);
  useDayChange(true);

  useEffect(() => {
    title.current?.focus();
  }, []);

  // AC-15.1, AC-15.2: the pressed "Nhận thưởng" disappears with the claim — keep the focus in the panel on the control that
  // now stands in its place (the next "Đi tới" / "Nhận thưởng"), else on the title, so Tab and Esc keep working
  const claimFrom = async (slot: MissionSlot, pressed: HTMLButtonElement) => {
    const buttons = () =>
      Array.from(box.current?.querySelectorAll<HTMLButtonElement>('button') ?? []);
    const at = buttons().indexOf(pressed);
    await claim(slot);
    requestAnimationFrame(() => {
      const root = box.current;
      if (!root) return;
      const active = document.activeElement;
      if (active && active !== pressed && root.contains(active)) return;
      if (pressed.isConnected && !pressed.disabled) {
        pressed.focus();
        return;
      }
      const next =
        at < 0
          ? undefined
          : buttons()
              .slice(at)
              .find((b) => !b.disabled);
      (next ?? title.current)?.focus();
    });
  };

  const left = today ? nextVnMidnight(now) - now : 0;
  const failed = status === 'error' && !today;

  return (
    <section
      ref={box}
      className="missions-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby="missions-panel-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose(true);
        }
        trapTab(e, box.current);
      }}
    >
      <header className="missions-panel__head">
        <div className="missions-panel__heading">
          <h2 id="missions-panel-title" ref={title} tabIndex={-1} className="missions-panel__title">
            {MISSION_TEXT.panelTitle}
          </h2>
          {today && (
            <p className="missions-panel__date">{MISSION_TEXT.today(luckyDayLabel(today.day))}</p>
          )}
        </div>
        <button
          type="button"
          className="missions-tool"
          aria-label={MISSION_TEXT.close}
          onClick={() => onClose(true)}
        >
          <Icon name="close" size={20} />
        </button>
      </header>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {failed ? (
        <div className="missions-panel__error" role="alert">
          <p>{MISSION_TEXT.loadFailed}</p>
          <button type="button" className="missions-btn" onClick={() => void load()}>
            {MISSION_TEXT.retry}
          </button>
        </div>
      ) : !today ? (
        <p className="missions-panel__loading">Đang tải…</p>
      ) : (
        <>
          {line && (
            <p className={`missions-panel__line missions-panel__line--${line.kind}`}>{line.text}</p>
          )}
          <ul className="missions-list">
            {missionRows(today).map((m) => (
              <li
                key={m.slot}
                className="mission-row"
                data-mission={m.id}
                data-state={m.state}
                aria-label={MISSION_TEXT.rowName(
                  m.slot,
                  m.def.name,
                  m.progress,
                  m.target,
                  m.xu,
                  stateText(m),
                )}
              >
                <span
                  className={`mission-row__icon mission-row__icon--${m.slot}`}
                  aria-hidden="true"
                >
                  <Icon name={SLOT_ICON[m.slot]} size={22} />
                </span>
                <div className="mission-row__body">
                  <div className="mission-row__top">
                    <span className="mission-row__tier">{MISSION_TIER_LABEL[m.slot]}</span>
                    <span className="mission-row__xu">+{m.xu} xu</span>
                  </div>
                  <p className="mission-row__name">{m.def.name}</p>
                  <p className="mission-row__desc">{m.def.description}</p>
                  <div className="mission-row__foot">
                    <span className="mission-row__bar" aria-hidden="true">
                      <span style={{ width: `${(100 * m.progress) / m.target}%` }} />
                    </span>
                    <span className="mission-row__count">
                      {m.progress}/{m.target}
                    </span>
                    <span className={`mission-row__state mission-row__state--${m.state}`}>
                      {stateText(m)}
                    </span>
                    {m.state === 'doing' && (
                      <button type="button" className="missions-btn" onClick={() => onGoTo(m.def)}>
                        {MISSION_TEXT.goTo}
                      </button>
                    )}
                    {m.state === 'done' && (
                      <button
                        type="button"
                        className="missions-btn missions-btn--primary"
                        disabled={claiming !== null}
                        onClick={(e) => void claimFrom(m.slot, e.currentTarget)}
                      >
                        {MISSION_TEXT.claim}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
            <li
              className="mission-row mission-row--bonus"
              data-mission="bonus"
              data-state={today.bonus.state}
              aria-label={`${MISSION_TEXT.bonusName}, ${today.bonus.done} trên 3, cộng ${MISSION_BONUS_XU} xu, ${
                today.bonus.state === 'claimed'
                  ? MISSION_TEXT.claimed
                  : today.bonus.state === 'done'
                    ? MISSION_TEXT.done
                    : MISSION_TEXT.doing
              }`}
            >
              <span className="mission-row__icon mission-row__icon--bonus" aria-hidden="true">
                <Icon name="trophy" size={22} />
              </span>
              <div className="mission-row__body">
                <div className="mission-row__top">
                  <p className="mission-row__name">{MISSION_TEXT.bonusName}</p>
                  <span className="mission-row__xu">+{MISSION_BONUS_XU} xu</span>
                </div>
                <div className="mission-row__foot">
                  <span className="mission-row__bar" aria-hidden="true">
                    <span style={{ width: `${(100 * today.bonus.done) / 3}%` }} />
                  </span>
                  <span className="mission-row__count">{today.bonus.done}/3</span>
                  {today.bonus.state === 'done' && (
                    <>
                      <span className="mission-row__state mission-row__state--done">
                        {MISSION_TEXT.done}
                      </span>
                      <button
                        type="button"
                        className="missions-btn missions-btn--primary"
                        disabled={claiming !== null}
                        onClick={(e) => void claimFrom('bonus', e.currentTarget)}
                      >
                        {MISSION_TEXT.claim}
                      </button>
                    </>
                  )}
                  {today.bonus.state === 'claimed' && (
                    <span className="mission-row__state mission-row__state--claimed">
                      {MISSION_TEXT.claimed}
                    </span>
                  )}
                </div>
              </div>
            </li>
          </ul>
          <p className="missions-panel__refresh">
            {refreshText(left)}
            <br />
            {MISSION_TEXT.lossNote}
          </p>
          <p className="missions-panel__note">{MISSION_TEXT.capNote}</p>
        </>
      )}
    </section>
  );
}
