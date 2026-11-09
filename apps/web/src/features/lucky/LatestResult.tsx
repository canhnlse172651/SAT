import type { LuckyState } from '@sat/shared';
import { lateLine, outcomeLine } from './lucky-format';
import { NumberList } from './NumberText';
import { LUCKY_TEXT } from './lucky-text';

/** "Kết quả mới nhất" (021 AC-12.1 – AC-12.3). */
export function LatestResult({ latest }: { latest: LuckyState['latest'] }) {
  return (
    <section className="lucky-card lucky-latest" aria-labelledby="lucky-latest-title">
      <h2 id="lucky-latest-title" className="lucky-card__title">
        {LUCKY_TEXT.latest}
      </h2>
      {latest.status === 'none' ? (
        <p className="lucky-card__empty">{LUCKY_TEXT.firstDraw(latest.firstDay)}</p>
      ) : (
        <>
          <p className="lucky-card__sub">{LUCKY_TEXT.latestDraw(latest.day)}</p>
          {latest.status === 'done' && lateLine(latest.lateAt) && (
            <p className="lucky-card__late">{lateLine(latest.lateAt)}</p>
          )}
          {latest.status === 'drawing' ? (
            <p className="lucky-card__drawing">{LUCKY_TEXT.drawing}</p>
          ) : (
            <>
              <h3 className="lucky-card__label">{LUCKY_TEXT.winners}</h3>
              <NumberList numbers={latest.winners} label={LUCKY_TEXT.winners} />
            </>
          )}
          {latest.numbers.length > 0 && (
            <>
              <h3 className="lucky-card__label">{LUCKY_TEXT.yours}</h3>
              <NumberList
                numbers={latest.numbers}
                label={LUCKY_TEXT.yours}
                {...(latest.status === 'done' ? { wins: latest.wins } : {})}
              />
            </>
          )}
          {latest.status === 'done' && (
            <p className={latest.wins.length ? 'lucky-card__won' : 'lucky-card__sum'}>
              {outcomeLine(latest)}
            </p>
          )}
        </>
      )}
    </section>
  );
}
