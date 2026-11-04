import {
  HSK_BANDS,
  type HskBand,
  QUIZ_MESSAGES,
  QUIZ_RULES,
  hskLabel,
  parseBetInput,
} from '@sat/shared';
import type { ReactNode } from 'react';
import { Button, ConfirmDialog, ErrorState, Select, Skeleton, TextField } from '../../components';
import { useQuizStore } from './quiz-store';
import { usePanelFocus } from './use-panel-focus';

/**
 * "Đặt cược" (018 REQ-3, REQ-4): balance, HSK level (≥ 20 published words), amount with its exact refusals, and the
 * "Xác nhận đặt cược" dialog; the xu are taken only by the system on "Xác nhận cược".
 */
export function BetPanel({
  onExit,
  onHome,
  tools,
}: {
  onExit: () => void;
  onHome: () => void;
  tools: ReactNode;
}) {
  const status = useQuizStore((s) => s.status);
  const lobby = useQuizStore((s) => s.lobby);
  const level = useQuizStore((s) => s.level);
  const betText = useQuizStore((s) => s.betText);
  const betError = useQuizStore((s) => s.betError);
  const betNotice = useQuizStore((s) => s.betNotice);
  const confirmOpen = useQuizStore((s) => s.confirmOpen);
  const betting = useQuizStore((s) => s.betting);
  const load = useQuizStore((s) => s.load);
  const setLevel = useQuizStore((s) => s.setLevel);
  const setBetText = useQuizStore((s) => s.setBetText);
  const askConfirm = useQuizStore((s) => s.askConfirm);
  const cancelConfirm = useQuizStore((s) => s.cancelConfirm);
  const confirmBet = useQuizStore((s) => s.confirmBet);
  const reviewRules = useQuizStore((s) => s.reviewRules);
  const heading = usePanelFocus<HTMLHeadingElement>('bet');

  const ok = status !== 'error' && lobby !== null;
  const balance = lobby?.balance ?? 0;
  const anyPlayable = lobby?.levels.some((l) => l.playable) ?? false;
  const poor = ok && balance < QUIZ_RULES.minBet;
  const blocked = !ok || poor || !anyPlayable;
  const bet = parseBetInput(betText) ?? 0;

  return (
    <div className="quiz-panel quiz-bet">
      <div className="quiz-panel__body">
        <div className="quiz-panel__top">
          <h2 ref={heading} tabIndex={-1} className="quiz-panel__title">
            Đặt cược
          </h2>
          {tools}
        </div>
        {status === 'error' ? (
          // AC-3.8: no 0 in place of the balance, "Đặt cược" off until it loads
          <ErrorState
            title={QUIZ_MESSAGES.loadFailed}
            message=""
            onRetry={() => void load(false)}
          />
        ) : !lobby ? (
          <Skeleton height={96} />
        ) : (
          <>
            <p className="quiz-bet__balance">{QUIZ_MESSAGES.balance(balance)}</p>
            <div className="quiz-bet__fields">
              <Select
                label="Cấp HSK"
                value={String(level)}
                onChange={(e) => {
                  const band = HSK_BANDS.find((b) => String(b) === e.target.value);
                  if (band !== undefined) setLevel(band as HskBand);
                }}
                options={lobby.levels.map((l) => ({
                  value: String(l.level),
                  label: l.playable ? hskLabel(l.level) : `${hskLabel(l.level)} — Chưa đủ từ`,
                  disabled: !l.playable,
                }))}
              />
              <TextField
                label="Số xu cược"
                inputMode="numeric"
                autoComplete="off"
                value={betText}
                onChange={(e) => setBetText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || blocked) return;
                  // the same Enter must not also press the dialog's focused "Hủy"
                  e.preventDefault();
                  askConfirm();
                }}
                hint={QUIZ_MESSAGES.betRange(balance)}
                error={betError ?? undefined}
                disabled={blocked}
                size="lg"
              />
            </div>
            {poor && <p className="quiz-note">{QUIZ_MESSAGES.noCoins}</p>}
            {!poor && !anyPlayable && <p className="quiz-note">{QUIZ_MESSAGES.noWords}</p>}
            {betNotice && (
              <p className="err-msg" role="alert">
                {betNotice}
              </p>
            )}
          </>
        )}
      </div>
      <div className="quiz-panel__foot">
        <Button variant="ghost" onClick={onExit}>
          Thoát
        </Button>
        <Button variant="outline" onClick={reviewRules}>
          Xem lại thể lệ
        </Button>
        <span className="quiz-panel__gap" />
        {poor && (
          <Button variant="outline" onClick={onHome}>
            Về Trò chơi
          </Button>
        )}
        <Button onClick={askConfirm} disabled={blocked}>
          Đặt cược
        </Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title={QUIZ_MESSAGES.confirmTitle}
        message={
          <span className="quiz-confirm">
            {QUIZ_MESSAGES.confirmLines(bet, hskLabel(level)).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        }
        confirmLabel="Xác nhận cược"
        cancelLabel="Hủy"
        loading={betting}
        onConfirm={() => void confirmBet()}
        onCancel={cancelConfirm}
      />
    </div>
  );
}
