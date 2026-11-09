import { Button, Dialog } from '../../components';
import { NumberList } from './NumberText';
import { LUCKY_TEXT } from './lucky-text';
import { useTitleFocus } from './use-title-focus';

/** "Xác nhận mua số" (021 AC-7.1, AC-7.2). */
export function ConfirmBuyDialog({
  day,
  numbers,
  busy,
  onCancel,
  onConfirm,
}: {
  day: string;
  numbers: readonly number[];
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useTitleFocus<HTMLDivElement>();
  return (
    <Dialog
      open
      title={LUCKY_TEXT.confirmTitle}
      onClose={onCancel}
      closeButton={false}
      className="lucky-dialog"
      footer={
        <>
          <Button variant="outline" onClick={onCancel}>
            {LUCKY_TEXT.cancel}
          </Button>
          <Button onClick={onConfirm} loading={busy} disabled={busy}>
            {LUCKY_TEXT.confirm}
          </Button>
        </>
      }
    >
      <div ref={ref} className="lucky-confirm">
        <p>{LUCKY_TEXT.confirmDraw(day)}</p>
        <NumberList numbers={numbers} label={LUCKY_TEXT.confirmTitle} />
        <p className="lucky-confirm__sum">{LUCKY_TEXT.confirmSum(numbers.length)}</p>
        <p>{LUCKY_TEXT.confirmPrize}</p>
        <p className="lucky-confirm__note">{LUCKY_TEXT.confirmNoRefund}</p>
      </div>
    </Dialog>
  );
}
