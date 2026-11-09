import type { LuckyResult } from '@sat/shared';
import { Button, Dialog } from '../../components';
import { NumberList } from './NumberText';
import { LUCKY_TEXT } from './lucky-text';
import { useTitleFocus } from './use-title-focus';

/** "Kết quả quay số 20:00 · …", shown once per draw the HV had tickets in (021 AC-12.4). */
export function ResultDialog({ result, onClose }: { result: LuckyResult; onClose: () => void }) {
  const ref = useTitleFocus<HTMLDivElement>();
  const k = result.wins.length;
  return (
    <Dialog
      open
      title={LUCKY_TEXT.resultTitle(result.day)}
      onClose={onClose}
      closeButton={false}
      className="lucky-dialog"
      footer={<Button onClick={onClose}>{LUCKY_TEXT.close}</Button>}
    >
      <div ref={ref} className="lucky-result">
        <h3 className="lucky-card__label">{LUCKY_TEXT.winners}</h3>
        <NumberList numbers={result.winners} label={LUCKY_TEXT.winners} />
        <h3 className="lucky-card__label">{LUCKY_TEXT.yours}</h3>
        <NumberList numbers={result.numbers} wins={result.wins} label={LUCKY_TEXT.yours} />
        {k > 0 ? (
          <>
            <p className="lucky-result__big">{LUCKY_TEXT.congrats(k)}</p>
            <p className="lucky-card__won">{LUCKY_TEXT.credited(k)}</p>
          </>
        ) : (
          <p className="lucky-result__big">{LUCKY_TEXT.nextTime}</p>
        )}
      </div>
    </Dialog>
  );
}
