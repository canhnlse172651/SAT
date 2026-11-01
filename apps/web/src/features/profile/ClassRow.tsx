import {
  PROFILE_MESSAGES as M,
  type ProfileClass,
  RANKING_MESSAGES,
  formatDay,
  formatScore,
} from '@sat/shared';
import { Link } from 'react-router';
import { Button, HskBadge, Icon } from '../../components';
import { ClassStatusChip } from '../classes/ClassBits';
import { classRankingPath, myClassPath } from '../classes/paths';

/** One class of "Lớp đang học" (AC-2.1 … AC-2.4, AC-3.1, AC-3.2, AC-3.4). */
export function ClassRow({
  c,
  onRetry,
  rankLink = true,
}: {
  c: ProfileClass;
  onRetry?: () => void;
  /** S10 links to S09 (AC-3.2); S12 does not. */
  rankLink?: boolean;
}) {
  const p = c.progress;
  const pct = p && p.total > 0 ? Math.round((p.done / p.total) * 100) : null;
  return (
    <li className="pf-class">
      <div className="pf-class__top">
        <Link className="pf-class__name" to={myClassPath(c.id)}>
          {c.name}
        </Link>
        <ClassStatusChip status={c.status} />
      </div>
      <p className="pf-class__cur small muted">
        <span>{c.curriculum.name}</span>
        <HskBadge level={c.curriculum.hsk} />
      </p>
      {c.status === 'upcoming' ? (
        <p className="pf-class__line small">Bắt đầu ngày {formatDay(c.startDate)}</p>
      ) : (
        <>
          <div className="pf-class__stats">
            {pct === null ? (
              <span className="pf-stat">
                <b className="num">—</b>
                <span className="small muted">{M.noExercise}</span>
              </span>
            ) : (
              <span className="pf-stat">
                <b className="num">{pct}%</b>
                <span className="small muted num">
                  Bộ bài tập {p?.done}/{p?.total}
                </span>
              </span>
            )}
            {c.standing ? (
              <span className="pf-stat">
                <b className="num">{formatScore(c.standing.score)} điểm</b>
                <span className="small muted num">
                  {c.standing.rank
                    ? RANKING_MESSAGES.position(c.standing.rank, c.standing.total)
                    : 'Chưa có hạng'}
                </span>
              </span>
            ) : (
              <span className="pf-stat pf-stat--error">
                <span className="small">{M.standingsError}</span>
                {onRetry && (
                  <Button variant="ghost" size="sm" onClick={onRetry}>
                    Thử lại
                  </Button>
                )}
              </span>
            )}
          </div>
          {pct !== null && (
            <span className="pf-bar" aria-hidden="true">
              <span style={{ width: `${pct}%` }} />
            </span>
          )}
          {rankLink && (
            <Link className="pf-class__rank small" to={classRankingPath(c.id)}>
              Xem xếp hạng
              <Icon name="fwd" size={14} />
            </Link>
          )}
        </>
      )}
    </li>
  );
}
