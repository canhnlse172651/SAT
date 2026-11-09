import { Button, Dialog, Skeleton } from '../../components';
import { lateLine } from './lucky-format';
import { NumberList } from './NumberText';
import { useLuckyStore } from './lucky-store';
import { LUCKY_TEXT } from './lucky-text';
import { useTitleFocus } from './use-title-focus';

/** "Lịch sử quay số": the 7 latest finished draws of the workspace with the HV's tickets (021 AC-12.5, AC-12.6). */
export function HistoryDialog({ onClose }: { onClose: () => void }) {
  const ref = useTitleFocus<HTMLDivElement>();
  const status = useLuckyStore((s) => s.historyStatus);
  const draws = useLuckyStore((s) => s.history);
  const load = useLuckyStore((s) => s.loadHistory);
  return (
    <Dialog
      open
      size="lg"
      title={LUCKY_TEXT.history}
      onClose={onClose}
      closeButton={false}
      className="lucky-dialog"
      footer={<Button onClick={onClose}>{LUCKY_TEXT.close}</Button>}
    >
      <div ref={ref} className="lucky-history">
        {status === 'loading' || status === 'idle' ? (
          <Skeleton />
        ) : status === 'error' ? (
          <p role="alert">
            {LUCKY_TEXT.loadFailed}{' '}
            <Button size="sm" variant="outline" onClick={() => void load()}>
              {LUCKY_TEXT.retry}
            </Button>
          </p>
        ) : draws.length === 0 ? (
          <p className="lucky-card__empty">{LUCKY_TEXT.historyEmpty}</p>
        ) : (
          <ol className="lucky-history__list">
            {draws.map((d) => (
              <li key={d.day} className="lucky-history__item">
                <h3 className="lucky-history__day">{LUCKY_TEXT.latestDraw(d.day)}</h3>
                {lateLine(d.lateAt) && <p className="lucky-card__late">{lateLine(d.lateAt)}</p>}
                <NumberList numbers={d.winners} label={LUCKY_TEXT.winners} />
                {d.numbers.length > 0 && (
                  <NumberList numbers={d.numbers} wins={d.wins} label={LUCKY_TEXT.yours} />
                )}
                <p className={d.wins.length ? 'lucky-card__won' : 'lucky-card__sum'}>
                  {d.numbers.length === 0
                    ? LUCKY_TEXT.historyNone
                    : d.wins.length
                      ? LUCKY_TEXT.historyWon(d.wins.length)
                      : LUCKY_TEXT.historyLost}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Dialog>
  );
}
