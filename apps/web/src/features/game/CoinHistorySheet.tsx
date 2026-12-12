import {
  type CoinTransactionDto,
  QUIZ_MESSAGES,
  formatNumber,
  formatVnDate,
  formatVnTime,
  itemName,
  LUCKY_RULES,
  MISSION_TEXT,
  missionDef,
} from '@sat/shared';
import { useEffect } from 'react';
import { BottomSheet, ErrorState, Skeleton } from '../../components';
import { HISTORY_TEXT, useGameStore } from './game-store';

/**
 * AC-8.4: "Lượt chơi", "Chế độ đơn giản" or "Mua {tên món}"; 018 AC-12.1, AC-12.6: "Cược / Thắng {current game name}"
 * — the row stores only its kind, so a renamed game relabels past rows; 021 AC-13.1: "Mua số may mắn ({n} số)",
 * "Trúng số may mắn ({k} số)"; 024 AC-10.4: "Cúng dường ở chùa".
 */
function labelOf(t: CoinTransactionDto): string {
  if (t.kind === 'run3d') return 'Lượt chơi';
  // a run of the old "Chế độ đơn giản" (gone since V26-96): older rows keep their label
  if (t.kind === 'simple') return 'Chế độ đơn giản';
  if (t.kind === 'quizBet' || t.kind === 'quizWin') return QUIZ_MESSAGES.historyLabel(t.kind);
  // 021 AC-13.1: the count is the amount over the price (100 xu) or the payout (1.000 xu) of one number
  if (t.kind === 'luckyBuy') return `Mua số may mắn (${Math.abs(t.amount) / LUCKY_RULES.price} số)`;
  if (t.kind === 'luckyWin') return `Trúng số may mắn (${t.amount / LUCKY_RULES.payout} số)`;
  // 023 AC-11.1: "Nhiệm vụ hằng ngày: {tên nhiệm vụ}", "Thưởng hoàn thành 3 nhiệm vụ"
  if (t.kind === 'mission')
    return MISSION_TEXT.historyMission(missionDef(t.itemId ?? '')?.name ?? '');
  if (t.kind === 'missionBonus') return MISSION_TEXT.historyBonus;
  // 024 AC-10.4
  if (t.kind === 'offering') return 'Cúng dường ở chùa';
  return `Mua ${t.itemId ? itemName(t.itemId) : ''}`.trim();
}

/** "+{c} xu" or "−{p} xu" with U+2212 (AC-8.4). */
const amountOf = (n: number): string =>
  n < 0 ? `−${formatNumber(-n)} xu` : `+${formatNumber(n)} xu`;

/** "dd/MM/yyyy HH:mm", Vietnam time (AC-8.4). */
const whenOf = (iso: string): string => {
  const d = new Date(iso);
  return `${formatVnDate(d)} ${formatVnTime(d)}`;
};

/**
 * S22 "Lịch sử xu" (017 AC-8.4, AC-8.5): the HV's 100 newest transactions, fetched fresh on every open, newest first,
 * each with time, label, signed amount and the balance after it; the AC-8.5 line when there is none.
 */
export function CoinHistorySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const status = useGameStore((s) => s.historyStatus);
  const items = useGameStore((s) => s.history);
  const load = useGameStore((s) => s.loadHistory);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  return (
    <BottomSheet open={open} onClose={onClose} title="Lịch sử xu">
      {status === 'error' ? (
        <ErrorState title={HISTORY_TEXT.loadError} message="" onRetry={() => void load()} />
      ) : status !== 'ok' ? (
        <Skeleton height={120} />
      ) : items.length === 0 ? (
        <p className="coin-history__empty">{HISTORY_TEXT.empty}</p>
      ) : (
        <ul className="coin-history">
          {items.map((t, i) => (
            <li key={`${t.at}-${i}`} className="coin-history__row">
              <span className="coin-history__label">{labelOf(t)}</span>
              <span
                className={
                  t.amount < 0
                    ? 'coin-history__amount coin-history__amount--out'
                    : 'coin-history__amount'
                }
              >
                {amountOf(t.amount)}
              </span>
              <span className="coin-history__when small">{whenOf(t.at)}</span>
              <span className="coin-history__balance small">
                Số dư {formatNumber(t.balanceAfter)} xu
              </span>
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}
