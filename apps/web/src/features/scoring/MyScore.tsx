import {
  RANKING_MESSAGES as M,
  type ScoreBreakdown,
  type SetScoreRow,
  formatDay,
  formatScore,
  formatVnDateTime,
  formulaText,
} from '@sat/shared';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from '../../components';
import { setResultPath } from '../classes/paths';
import { myExamResultPath } from '../exams/paths';
import { Chip } from './rank-bits';
import { EXAM_STATUS, SET_STATUS, gotText } from './rank-format';

/** A row that opens a screen only when the item has a submission (AC-11.4, AC-11.11, AC-11.12). */
function Row({
  to,
  title,
  sub,
  right,
}: {
  to: string | null;
  title: string;
  sub: ReactNode;
  right: string;
}) {
  const body = (
    <>
      <span className="rk-row__main">
        <span className="rk-row__title">{title}</span>
        <span className="rk-row__sub">{sub}</span>
      </span>
      <span className="rk-row__pts">{right}</span>
    </>
  );
  return to ? (
    <Link className="rk-row rk-row--link" to={to}>
      {body}
    </Link>
  ) : (
    <div className="rk-row" aria-disabled="true">
      {body}
    </div>
  );
}

/**
 * S09 "Điểm của tôi" (REQ-11, AC-13.5): the summary, then "Bài tập" of the Bài chosen in the "Bài" dropdown (left from
 * 1024 px) and "Bài thi" of the whole course (right) — V26-8. The parent keeps the choice for the visit (AC-11.16).
 */
export function MyScore({
  classId,
  lessonId,
  onLesson,
  mine,
  rank,
  total,
}: {
  classId: string;
  lessonId: string | null;
  onLesson: (lessonId: string) => void;
  mine: ScoreBreakdown;
  rank: number | null;
  total: number;
}) {
  // Rows come in Giáo trình / section order, so consecutive rows of one Bài form its group (AC-11.1, AC-11.13).
  const groups: { lessonId: string; lessonName: string; rows: SetScoreRow[] }[] = [];
  for (const r of mine.sets) {
    const g = groups.at(-1);
    if (g?.lessonId === r.lessonId) g.rows.push(r);
    else groups.push({ lessonId: r.lessonId, lessonName: r.lessonName, rows: [r] });
  }
  // AC-11.14: the first Bài with a set "Chưa làm", else the last one; AC-11.16: a kept choice still listed wins.
  const chosen =
    groups.find((g) => g.lessonId === lessonId) ??
    groups.find((g) => g.rows.some((r) => r.status === 'todo')) ??
    groups.at(-1);
  return (
    <div className="rk-mine">
      <section className="rk-hero" aria-label="Tóm tắt Điểm của tôi">
        <div className="stat-grid">
          <div className="stat-tile rk-tile--score">
            <span className="stat-tile__top">
              Điểm xếp hạng
              <span className={`rk-hero__rank${rank ? ' rk-hero__rank--on' : ''}`}>
                {rank ? M.position(rank, total) : M.noRank}
              </span>
            </span>
            <span className="stat-tile__v num">
              {formatScore(mine.score)}
              <small>/ 100</small>
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__top">
              TB bài tập
              <span className="stat-tile__ic">
                <Icon name="list" size={16} />
              </span>
            </span>
            <span className="stat-tile__v num">{formatScore(mine.avgEx)}</span>
            <span className="stat-tile__note">{mine.nEx} bộ được tính</span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__top">
              TB bài thi
              <span className="stat-tile__ic">
                <Icon name="grade" size={16} />
              </span>
            </span>
            <span className="stat-tile__v num">{formatScore(mine.avgExam)}</span>
            <span className="stat-tile__note">{mine.nExam} bài thi được tính</span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__top">
              Bộ bài tập đã nộp
              <span className="stat-tile__ic">
                <Icon name="check" size={16} />
              </span>
            </span>
            <span className="stat-tile__v num">
              {mine.submitted}
              <small>/ {mine.withDeadline}</small>
            </span>
            <span className="stat-tile__note">bộ có hạn nộp</span>
            {mine.withDeadline > 0 && (
              <span className="stat-tile__bar" aria-hidden="true">
                <span
                  style={{ width: `${Math.round((mine.submitted / mine.withDeadline) * 100)}%` }}
                />
              </span>
            )}
          </div>
        </div>
        <p className="rk-hero__formula num">{formulaText(mine.avgEx, mine.avgExam, mine.score)}</p>
      </section>

      <div className="rk-mine__cols">
        <section className="rk-mine__col" aria-labelledby="rk-sets">
          <div className="rk-mine__head">
            <h2 id="rk-sets" className="rk-sec">
              Bài tập
            </h2>
            {chosen && (
              <div className="rk-picker rk-lesson">
                <label htmlFor="rk-lesson" className="small muted">
                  Bài
                </label>
                <select
                  id="rk-lesson"
                  value={chosen.lessonId}
                  onChange={(e) => onLesson(e.target.value)}
                >
                  {groups.map((g) => (
                    <option key={g.lessonId} value={g.lessonId}>
                      {g.lessonName}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          {chosen ? (
            chosen.rows.map((r) => {
              const st = SET_STATUS[r.status];
              const done = r.status === 'done';
              return (
                <Row
                  key={r.id}
                  to={done ? setResultPath(classId, r.id) : null}
                  title={r.title || 'Bộ bài tập'}
                  right={r.points === null ? '—' : `${r.points}/100`}
                  sub={
                    <>
                      <Chip {...st} />
                      {r.status === 'todo' && r.deadline && (
                        <span className="small">Hạn nộp {formatDay(r.deadline)}</span>
                      )}
                      {done && r.late && <Chip label="Nộp muộn" tone="pending" />}
                      {done && r.got !== null && r.max !== null && (
                        <span className="num">{gotText(r.got, r.max, r.points ?? 0)}</span>
                      )}
                    </>
                  }
                />
              );
            })
          ) : (
            <p className="rk-empty">{M.noSets}</p>
          )}
          {mine.hidden && (
            <p className="rk-line" role="note">
              <Icon name="eyeoff" size={16} />
              <span>{M.hiddenLine(mine.hidden.k, mine.hidden.sum)}</span>
            </p>
          )}
        </section>

        <section className="rk-mine__col" aria-labelledby="rk-exams">
          <div className="rk-mine__head">
            <h2 id="rk-exams" className="rk-sec">
              Bài thi
            </h2>
          </div>
          {mine.exams.length ? (
            mine.exams.map((x) => {
              const done = x.status === 'done';
              return (
                <Row
                  key={x.id}
                  to={done ? myExamResultPath(x.id) : null}
                  title={x.name}
                  right={x.points === null ? '—' : `${x.points}/100`}
                  sub={
                    <>
                      <Chip {...EXAM_STATUS[x.status]} />
                      {x.closesAt && (
                        <span className="small">Đóng {formatVnDateTime(new Date(x.closesAt))}</span>
                      )}
                      {done && x.got !== null && x.max !== null && (
                        <span className="num">{gotText(x.got, x.max, x.points ?? 0)}</span>
                      )}
                    </>
                  }
                />
              );
            })
          ) : (
            <p className="rk-empty">{M.noExams}</p>
          )}
          {mine.gone && (
            <p className="rk-line" role="note">
              <Icon name="archive" size={16} />
              <span>{M.goneLine(mine.gone.k, mine.gone.sum)}</span>
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
