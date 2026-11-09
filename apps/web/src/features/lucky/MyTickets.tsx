import { NumberList } from './NumberText';
import { LUCKY_TEXT } from './lucky-text';

/** "Vé của tôi" of the open draw (021 REQ-9). */
export function MyTickets({ day, tickets }: { day: string; tickets: readonly number[] }) {
  return (
    <section className="lucky-card lucky-mine" aria-labelledby="lucky-mine-title">
      <h2 id="lucky-mine-title" className="lucky-card__title">
        {LUCKY_TEXT.mine}
      </h2>
      <p className="lucky-card__sub">{LUCKY_TEXT.mineDraw(day)}</p>
      {tickets.length ? (
        <>
          <NumberList numbers={tickets} label={LUCKY_TEXT.mine} />
          <p className="lucky-card__sum">{LUCKY_TEXT.mineSum(tickets.length)}</p>
        </>
      ) : (
        <p className="lucky-card__empty">{LUCKY_TEXT.mineNone}</p>
      )}
    </section>
  );
}
