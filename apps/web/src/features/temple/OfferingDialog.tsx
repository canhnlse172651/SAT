import { TEMPLE_RULES, parseOfferAmount } from '@sat/shared';
import { useState } from 'react';
import { Button, Dialog, TextField } from '../../components';
import { useTitleFocus } from '../lucky/use-title-focus';
import { useTempleStore } from './temple-store';
import { TEMPLE_TEXT } from './temple-text';

type Choice = { kind: 'quick'; amount: number } | { kind: 'other'; raw: string } | null;

/** "Xác nhận cúng dường" (AC-9.4): title focused (AC-15.3); Esc / "Hủy" closes it and keeps the amount. */
function ConfirmOffering({
  amount,
  busy,
  onCancel,
  onConfirm,
}: {
  amount: number;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useTitleFocus<HTMLDivElement>();
  return (
    <Dialog
      open
      onClose={onCancel}
      title={TEMPLE_TEXT.confirmTitle}
      description={TEMPLE_TEXT.confirmLine(amount)}
      role="alertdialog"
      size="sm"
      layout="confirm"
      footer={
        <>
          <Button variant="outline" onClick={onCancel}>
            {TEMPLE_TEXT.cancel}
          </Button>
          <Button loading={busy} onClick={onConfirm}>
            {TEMPLE_TEXT.confirm}
          </Button>
        </>
      }
    >
      <div ref={ref} />
    </Dialog>
  );
}

/**
 * The "Cúng dường" panel (024 REQ-9, REQ-10): balance, the HV's own total, quick amounts 10 / 50 / 100 / 500 (those above
 * the balance off), "Số xu khác" (a whole number 10 – 100.000), the no-refund line, "Đóng" and "Cúng dường {a} xu"; then the
 * confirmation. A refusal keeps the panel with its message and the amount chosen.
 */
export function OfferingDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (amount: number) => void;
}) {
  const ref = useTitleFocus<HTMLDivElement>();
  const balance = useTempleStore((s) => s.data?.balance ?? 0);
  const offered = useTempleStore((s) => s.data?.offered ?? 0);
  const busy = useTempleStore((s) => s.offering);
  const offer = useTempleStore((s) => s.offer);
  const [choice, setChoice] = useState<Choice>(null);
  const [confirming, setConfirming] = useState(false);
  // AC-15.3: the panel opens again when the confirmation closes — the focus goes back to "Cúng dường {a} xu" that opened it
  const [back, setBack] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const poor = balance < TEMPLE_RULES.offerMin;
  const raw = choice?.kind === 'other' ? choice.raw : '';
  const amount =
    choice?.kind === 'quick'
      ? choice.amount
      : choice?.kind === 'other'
        ? parseOfferAmount(raw)
        : null;
  const badAmount = choice?.kind === 'other' && raw.trim() !== '' && amount === null;
  // AC-9.6: a number above the balance (typed or chosen)
  const typedNumber = /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : null;
  const over =
    (amount !== null && amount > balance) ||
    (choice?.kind === 'other' && !badAmount && typedNumber !== null && typedNumber > balance);
  const canOffer = !poor && amount !== null && !over && !busy;

  const confirm = async () => {
    if (amount === null) return;
    const out = await offer(amount);
    setConfirming(false);
    setBack(true);
    if (out.ok) onDone(out.amount);
    else if (out.message) setError(out.message);
  };

  return (
    <>
      <Dialog
        open={!confirming}
        onClose={onClose}
        title={TEMPLE_TEXT.offerTitle}
        size="md"
        className="temple-dialog"
        footer={
          <>
            <Button variant="outline" onClick={onClose}>
              {TEMPLE_TEXT.close}
            </Button>
            <Button
              disabled={!canOffer}
              data-autofocus={back && canOffer ? '' : undefined}
              onClick={() => setConfirming(true)}
            >
              {TEMPLE_TEXT.offerButton(canOffer ? amount : null)}
            </Button>
          </>
        }
      >
        <div ref={ref} className="temple-offer">
          <p className="temple-offer__balance">{TEMPLE_TEXT.balance(balance)}</p>
          <p className="temple-offer__total">{TEMPLE_TEXT.offered(offered)}</p>
          {poor && <p className="temple-offer__line">{TEMPLE_TEXT.tooPoor}</p>}
          <div className="temple-offer__quick" role="group" aria-label={TEMPLE_TEXT.offerTitle}>
            {TEMPLE_RULES.quick.map((a) => (
              <Button
                key={a}
                variant={choice?.kind === 'quick' && choice.amount === a ? 'primary' : 'outline'}
                aria-pressed={choice?.kind === 'quick' && choice.amount === a}
                disabled={poor || a > balance}
                onClick={() => {
                  setChoice({ kind: 'quick', amount: a });
                  setError(null);
                }}
              >
                {TEMPLE_TEXT.quick(a)}
              </Button>
            ))}
          </div>
          <TextField
            label={TEMPLE_TEXT.other}
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            disabled={poor}
            value={raw}
            error={badAmount ? TEMPLE_TEXT.amountRule : undefined}
            onChange={(e) => {
              setChoice({ kind: 'other', raw: e.target.value });
              setError(null);
            }}
          />
          {over && !badAmount && (
            <p className="temple-offer__line" role="status">
              {TEMPLE_TEXT.notEnough(balance)}
            </p>
          )}
          <p className="temple-offer__note">{TEMPLE_TEXT.noRefund}</p>
          {error && (
            <p className="temple-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </Dialog>
      {confirming && amount !== null && (
        <ConfirmOffering
          amount={amount}
          busy={busy}
          onCancel={() => {
            setConfirming(false);
            setBack(true);
          }}
          onConfirm={() => void confirm()}
        />
      )}
    </>
  );
}
