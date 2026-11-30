import { useEffect } from 'react';
import { Button, Dialog, Skeleton } from '../../components';
import { useTitleFocus } from '../lucky/use-title-focus';
import { vnStamp } from './temple-format';
import { useTempleStore } from './temple-store';
import { TEMPLE_TEXT } from './temple-text';

/** "Lời cầu nguyện của tôi" (024 AC-8.4, AC-8.5): the HV's own prayers, newest first, 20 at a time, read-only. */
export function MyPrayers({ onClose }: { onClose: () => void }) {
  const ref = useTitleFocus<HTMLDivElement>();
  const status = useTempleStore((s) => s.mineStatus);
  const items = useTempleStore((s) => s.mine);
  const cursor = useTempleStore((s) => s.mineCursor);
  const load = useTempleStore((s) => s.loadMine);

  useEffect(() => {
    void load(false);
  }, [load]);

  return (
    <Dialog
      open
      onClose={onClose}
      title={TEMPLE_TEXT.mine}
      size="md"
      className="temple-dialog"
      footer={
        <Button variant="outline" onClick={onClose}>
          {TEMPLE_TEXT.close}
        </Button>
      }
    >
      <div ref={ref} className="temple-mine">
        {status === 'error' && items.length === 0 ? (
          <p className="temple-error" role="alert">
            {TEMPLE_TEXT.mineFailed}{' '}
            <Button size="sm" variant="outline" onClick={() => void load(false)}>
              {TEMPLE_TEXT.retry}
            </Button>
          </p>
        ) : status !== 'ok' && items.length === 0 ? (
          <Skeleton height={120} />
        ) : items.length === 0 ? (
          <p className="temple-mine__none">{TEMPLE_TEXT.none}</p>
        ) : (
          <>
            <ul className="temple-mine__list">
              {items.map((p) => (
                <li key={p.id} className="temple-mine__item">
                  <time dateTime={p.at} className="temple-mine__time">
                    {vnStamp(p.at)}
                  </time>
                  <p className="temple-mine__text">{p.text}</p>
                </li>
              ))}
            </ul>
            {cursor && (
              <Button
                variant="outline"
                loading={status === 'loading'}
                onClick={() => void load(true)}
              >
                {TEMPLE_TEXT.more}
              </Button>
            )}
          </>
        )}
      </div>
    </Dialog>
  );
}
