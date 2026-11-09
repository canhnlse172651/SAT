import { LUCKY_RULES } from '@sat/shared';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../../components';
import { NumberText } from './NumberText';
import { LUCKY_TEXT } from './lucky-text';

const ALL = Array.from({ length: LUCKY_RULES.size }, (_, i) => i + 1);

/**
 * "Chọn số may mắn" (021 REQ-4, REQ-5, AC-16.1): 100 cells from 1 to 100, `cols` per row (10 from 768 px, 5 below);
 * one Tab stop with roving focus — arrows move by the rows and columns shown, Home / End to the row's ends, Enter /
 * Space choose or unchoose. A chosen cell shows a check, a bought one a cart and a dashed edge (not colour alone).
 */
export function NumberGrid({
  cols,
  selected,
  bought,
  onToggle,
}: {
  cols: number;
  selected: readonly number[];
  bought: readonly number[];
  onToggle: (n: number) => void;
}) {
  const [focus, setFocus] = useState(1);
  const cells = useRef(new Map<number, HTMLDivElement>());
  const move = (n: number) => {
    const next = Math.min(LUCKY_RULES.size, Math.max(1, n));
    setFocus(next);
    cells.current.get(next)?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>, n: number) => {
    const col = (n - 1) % cols;
    const keys: Record<string, () => void> = {
      ArrowRight: () => move(n + 1),
      ArrowLeft: () => move(n - 1),
      ArrowDown: () => n + cols <= LUCKY_RULES.size && move(n + cols),
      ArrowUp: () => n - cols >= 1 && move(n - cols),
      Home: () => move(n - col),
      End: () => move(n - col + cols - 1),
      Enter: () => onToggle(n),
      ' ': () => onToggle(n),
    };
    const run = keys[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  };
  const rows: number[][] = [];
  for (let i = 0; i < ALL.length; i += cols) rows.push(ALL.slice(i, i + cols));

  return (
    <div
      role="grid"
      aria-label={LUCKY_TEXT.grid}
      className="lucky-grid"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {rows.map((row) => (
        <div role="row" key={row[0]} className="lucky-grid__row">
          {row.map((n) => {
            const isBought = bought.includes(n);
            const isChosen = selected.includes(n);
            const state = isBought
              ? LUCKY_TEXT.stateBought
              : isChosen
                ? LUCKY_TEXT.stateChosen
                : null;
            return (
              <div
                key={n}
                ref={(el) => {
                  if (el) cells.current.set(n, el);
                  else cells.current.delete(n);
                }}
                role="gridcell"
                data-n={n}
                data-state={isBought ? 'bought' : isChosen ? 'chosen' : 'free'}
                aria-selected={isChosen}
                aria-disabled={isBought || undefined}
                tabIndex={n === focus ? 0 : -1}
                className="lucky-cell"
                onClick={() => {
                  setFocus(n);
                  onToggle(n);
                }}
                onKeyDown={(e) => onKey(e, n)}
              >
                <NumberText n={n} state={state} />
                {isChosen && (
                  <span className="lucky-cell__mark" aria-hidden="true">
                    <Icon name="check" size={12} />
                  </span>
                )}
                {isBought && (
                  <span className="lucky-cell__mark lucky-cell__mark--bought" aria-hidden="true">
                    <Icon name="cart" size={12} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
