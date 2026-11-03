import { GAME_MESSAGES, GAME_RULES, type RunOutcome } from '@sat/shared';
import { Button } from '../../components';
import { type ReviewItem, WordReview } from './WordReview';

/**
 * "Kết thúc lượt" (017 AC-6.4, AC-6.5, AC-7.1, AC-7.3, AC-7.6, AC-7.7, AC-8.2): distance, coins, the correct-answer
 * bonus, what was credited (capped line), the new balance and "Kỷ lục mới!" once the server answered; "Chưa lưu được
 * kết quả. Đang thử lại…" + "Thử lại" while it waits; the AC-7.6 message when it was refused. Chế độ đơn giản passes
 * `distance` and `coins` as null: no distance, "Xu nhặt được" or record (AC-12.4).
 */
export function ResultPanel({
  distance,
  coins,
  correct,
  asked,
  review,
  submit,
  outcome,
  error,
  busy,
  onRetry,
  onAgain,
  onHome,
  onStore,
}: {
  distance: number | null;
  coins: number | null;
  correct: number;
  asked: number;
  /** The words asked in the run with how they were answered (AC-6.6). */
  review: readonly ReviewItem[];
  submit: 'idle' | 'sending' | 'ok' | 'pending' | 'refused';
  outcome: RunOutcome | null;
  /** AC-7.10 when "Chơi lại" was refused (the panel stays). */
  error: string | null;
  busy: boolean;
  onRetry: () => void;
  onAgain: () => void;
  onHome: () => void;
  onStore: () => void;
}) {
  const bonus = correct * GAME_RULES.xuPerCorrect;
  return (
    <div
      className="run-panel run-result"
      role="dialog"
      aria-modal="true"
      aria-labelledby="run-result-title"
    >
      <h2 id="run-result-title" className="run-panel__title">
        Kết thúc lượt
      </h2>
      {distance !== null && <p className="run-result__distance">{distance} m</p>}
      {outcome?.newRecord && <p className="run-result__record">Kỷ lục mới!</p>}
      <dl className="run-result__rows">
        {coins !== null && (
          <div>
            <dt>Xu nhặt được</dt>
            <dd>{coins}</dd>
          </div>
        )}
        <div>
          <dt>Thưởng câu đúng</dt>
          <dd>
            {bonus} ({correct} câu)
          </dd>
        </div>
        <div>
          <dt>Câu đúng</dt>
          <dd>
            {correct}/{asked}
          </dd>
        </div>
      </dl>
      <div aria-live="polite">
        {submit === 'ok' && outcome && (
          <>
            <p className="run-result__credited">
              {outcome.capped
                ? GAME_MESSAGES.creditedCapped(outcome.credited, outcome.wallet.dailyCap)
                : GAME_MESSAGES.credited(outcome.credited)}
            </p>
            <p className="run-result__balance">{GAME_MESSAGES.balance(outcome.wallet.balance)}</p>
          </>
        )}
        {(submit === 'sending' || submit === 'idle') && (
          <p className="small muted">Đang lưu kết quả…</p>
        )}
        {submit === 'pending' && (
          <>
            <p>{GAME_MESSAGES.saveFailed}</p>
            <Button variant="outline" onClick={onRetry}>
              Thử lại
            </Button>
          </>
        )}
        {submit === 'refused' && <p className="err-msg">{GAME_MESSAGES.notRecorded}</p>}
      </div>
      {error && (
        <p className="err-msg" role="alert">
          {error}
        </p>
      )}
      <WordReview items={review} />
      <Button onClick={onAgain} loading={busy} data-autofocus>
        Chơi lại
      </Button>
      <Button variant="outline" onClick={onHome}>
        Về Trò chơi
      </Button>
      <Button variant="ghost" onClick={onStore} data-store-opener="result">
        Cửa hàng
      </Button>
    </div>
  );
}
