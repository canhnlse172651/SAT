import { luckyHanzi, luckyPinyin } from '@sat/shared';
import { HanziText, PinyinText } from '../../components';
import { LUCKY_TEXT } from './lucky-text';

/**
 * One lucky number as shown on S28 (021 REQ-3): the Hanzi with its tone-marked pinyin under it — never its digits
 * (AC-3.3). The readable name starts with "Số {n}" for screen readers only, then the Chinese parts (marked as Chinese)
 * and the state of the number at that place (AC-3.4).
 */
export function NumberText({ n, state }: { n: number; state?: string | null }) {
  return (
    <span className="lucky-num">
      <span className="sr-only">{`Số ${n}, `}</span>
      <HanziText serif={false} className="lucky-num__han">
        {luckyHanzi(n)}
      </HanziText>
      <span className="sr-only">, </span>
      <PinyinText className="lucky-num__py">{luckyPinyin(n)}</PinyinText>
      {state ? <span className="sr-only">{`, ${state}`}</span> : null}
    </span>
  );
}

/** Numbers as chips, in ascending order (AC-3.5); with `wins`, each carries a visible "Trúng" / "Trượt" (AC-12.1). */
export function NumberList({
  numbers,
  wins,
  label,
}: {
  numbers: readonly number[];
  wins?: readonly number[];
  label: string;
}) {
  const list = [...numbers].sort((a, b) => a - b);
  return (
    <ul className="lucky-list" aria-label={label}>
      {list.map((n) => {
        const won = wins?.includes(n);
        return (
          <li
            key={n}
            className={
              wins
                ? won
                  ? 'lucky-chip lucky-chip--win'
                  : 'lucky-chip lucky-chip--lose'
                : 'lucky-chip'
            }
          >
            <NumberText n={n} />
            {wins && (
              <span className="lucky-chip__tag">
                <span className="sr-only">, </span>
                {won ? LUCKY_TEXT.win : LUCKY_TEXT.lose}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
