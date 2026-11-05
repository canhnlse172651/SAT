import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { Button, Icon } from '../../components';
import { DESTINATIONS, VILLAGE_TEXT, destinationChip, type Destination } from './village-items';

/**
 * The "Chỉ đường" panel of S26 (019 REQ-14, V26-48): the destinations of §7 "Điểm đến chỉ đường" in order, each with its
 * name, short description and the building's chip. A bottom sheet on phones (≤ 430 px), a popover beside the button on
 * wider windows (CSS). Focus starts on the first destination; arrows and Tab move through the destinations and "Đóng"
 * (focus stays in the panel), Enter / Space choose, Escape closes (AC-14.4).
 */
export function DirectionsPanel({
  playing,
  at,
  onChoose,
  onClose,
}: {
  /** An AI là triệu phú round is open: its destination carries "Đang chơi dở". */
  playing: boolean;
  /** Distance (px) of the popover from the map's right and bottom edges: beside the map buttons (AC-14.3). */
  at: { right: number; bottom: number };
  onChoose: (d: Destination) => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    root.current?.querySelector<HTMLButtonElement>('.village-guide__dest')?.focus();
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    const step =
      e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowUp'
          ? -1
          : e.key === 'Tab'
            ? e.shiftKey
              ? -1
              : 1
            : 0;
    if (!step) return;
    const el = root.current;
    if (!el) return;
    // the destinations in order, then "Đóng"
    const order = [
      ...el.querySelectorAll<HTMLElement>('.village-guide__dest'),
      ...el.querySelectorAll<HTMLElement>('.village-guide__close'),
    ];
    const at = order.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    order[(at + step + order.length) % order.length]?.focus();
  };

  return (
    <div
      ref={root}
      className="village-guide"
      role="dialog"
      aria-labelledby="village-guide-title"
      style={
        { '--guide-right': `${at.right}px`, '--guide-bottom': `${at.bottom}px` } as CSSProperties
      }
      onKeyDown={onKeyDown}
    >
      <div className="village-guide__head">
        <h2 id="village-guide-title" className="village-guide__title">
          {VILLAGE_TEXT.directions}
        </h2>
        <Button variant="ghost" size="sm" className="village-guide__close" onClick={onClose}>
          {VILLAGE_TEXT.close}
        </Button>
      </div>
      <ul className="village-guide__list">
        {DESTINATIONS.map((d) => {
          // a "Sắp ra mắt" building is named "Sắp ra mắt": its lock and name are the chip (as on the map)
          const chip = destinationChip(d, playing);
          const shown = chip === d.name ? null : chip;
          return (
            <li key={d.id}>
              <button
                type="button"
                className="village-guide__dest"
                data-dest={d.id}
                aria-label={`${d.name}. ${d.description}${shown ? ` ${shown}` : ''}`}
                onClick={() => onChoose(d)}
              >
                <span className="village-guide__name">
                  {d.item?.kind === 'soon' && <Icon name="lock" size={14} />}
                  {d.name}
                  {shown && <span className="village-guide__chip">{shown}</span>}
                </span>
                <span className="village-guide__desc">{d.description}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
