import {
  EXERCISE_LEARN_MESSAGES as LM,
  QUESTION_KIND_SHORT,
  type ReviewMatchLine,
  type ReviewRow,
  VERDICT_LABELS,
  formatPoints,
  formatVnDate,
  formatVnTime,
  regradeNote,
  vnDayStart,
} from '@sat/shared';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ErrorState, Pagination, Skeleton } from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { myClassPath, setListPath } from '../classes/paths';
import { firstOfPage, pageCountOf, pageSlice, revealQuestion } from './paging';
import { isNotFound, isNotStarted, useHvRefusal } from '../classes/use-hv-refusal';
import { useExerciseStore } from './exercise-store';
import { ZoomButton } from './QuestionView';
import { fileUrl } from '../steps/step-dom';
import '../classes/classes.css';
import './question-view.css';

const VERDICT_TONE = {
  correct: 'chip--done',
  partial: 'chip--pending',
  wrong: 'chip--danger',
  unanswered: 'chip--todo',
} as const;

/** AC-8.9: Nối cặp lines whose Cột B item shows its image (max 96 px, text under it) and a "Phóng to" button. */
function MatchLines({ lines, label }: { lines: readonly ReviewMatchLine[]; label: string }) {
  if (!lines.length) return <span>—</span>;
  return (
    <ul className="ex-review__pairs" aria-label={label}>
      {lines.map((l, k) => (
        <li key={k}>
          <span lang="zh-Hans">{l.a}</span> →{' '}
          <span className="ex-review__item">
            {l.image && <img className="qv-item__img" src={fileUrl(l.image)} alt="" />}
            {l.b && <span lang="zh-Hans">{l.b}</span>}
          </span>
          {l.image && <ZoomButton image={l.image} alt={l.b || `Hình của ${l.a}`} />}
        </li>
      ))}
    </ul>
  );
}

/** One question of S06 / T14: kind (S06) or question text (T14), result, answer, key, explanation (AC-16.2, AC-16.4). */
export function ReviewRowView({
  row,
  withPrompt = false,
  qIndex,
}: {
  row: ReviewRow;
  withPrompt?: boolean;
  /** 0-based position on a paged S06 (AC-16.7): the page control brings it to the top and focuses it. */
  qIndex?: number;
}) {
  const lines = row.matchLines;
  const pictured = !!lines && [...lines.answer, ...lines.key].some((l) => l.image);
  return (
    <li
      className="ex-review__row"
      {...(qIndex !== undefined ? { 'data-q': qIndex, tabIndex: -1 } : {})}
    >
      <p className="ex-review__head">
        <strong>
          Câu {row.n} · {QUESTION_KIND_SHORT[row.kind]}
        </strong>
        <span className={`chip ${VERDICT_TONE[row.verdict]}`}>{VERDICT_LABELS[row.verdict]}</span>
        <span className="small">
          {formatPoints(row.earned)} / {formatPoints(row.max)} điểm
        </span>
      </p>
      {withPrompt && row.prompt.trim() && (
        <p className="qv-prompt" lang="zh-Hans">
          {row.prompt}
        </p>
      )}
      {row.kind !== 'reading' && (
        <>
          <p>
            <span className="muted">{withPrompt ? 'Câu trả lời: ' : 'Bạn trả lời: '}</span>
            {!pictured && <span lang="zh-Hans">{row.answer}</span>}
          </p>
          {pictured && lines && (
            <MatchLines lines={lines.answer} label={`Câu trả lời câu ${row.n}`} />
          )}
          {row.parts.length > 0 && (
            <ul className="ex-review__parts" aria-label={`Kết quả từng phần câu ${row.n}`}>
              {row.parts.map((p) => (
                <li key={p.label}>
                  <span lang="zh-Hans">{p.label}</span>:{' '}
                  <span className={`chip ${VERDICT_TONE[p.verdict]}`}>
                    {VERDICT_LABELS[p.verdict]}
                  </span>{' '}
                  <span className="small">
                    {formatPoints(p.earned)} / {formatPoints(p.max)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p>
            <span className="muted">Đáp án đúng: </span>
            {!pictured && <span lang="zh-Hans">{row.key}</span>}
          </p>
          {pictured && lines && <MatchLines lines={lines.key} label={`Đáp án đúng câu ${row.n}`} />}
        </>
      )}
      {row.explanation && (
        <p>
          <span className="muted">Giải thích: </span>
          {row.explanation}
        </p>
      )}
      {row.subs.length > 0 && (
        <ol className="ex-review__rows">
          {row.subs.map((s) => (
            <ReviewRowView key={s.n} row={s} withPrompt={withPrompt} />
          ))}
        </ol>
      )}
    </li>
  );
}

/** S06 "Xem lại bài làm" (REQ-16): only after the one submission, never before (AC-16.5). */
export function ReviewPage() {
  const { classId = '', setId = '' } = useParams();
  const status = useExerciseStore((s) => s.reviewStatus);
  const review = useExerciseStore((s) => s.review);
  const error = useExerciseStore((s) => s.error);
  const load = useExerciseStore((s) => s.loadReview);
  useDocumentTitle('Xem lại bài làm');
  useHvRefusal(error);
  // AC-16.7: pages of 5 like S05, opened on page 1.
  const [page, setPage] = useState(1);
  const [moved, setMoved] = useState(0);
  const rowsRef = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    if (moved) revealQuestion(rowsRef.current, firstOfPage(page), true);
  }, [moved, page]);

  useEffect(() => {
    void load(classId, setId);
  }, [classId, setId, load]);

  const back = { to: myClassPath(classId), label: 'Về trang lớp' };
  if (status === 'error' && isNotFound(error)) return <NotFoundPage back={back} />;
  if (status === 'error' && isNotStarted(error))
    return (
      <div className="hv-pad" data-screen="S06">
        <div className="cls-callout" role="status">
          {error.message}
        </div>
        <Link to={back.to}>{back.label}</Link>
      </div>
    );
  if (status === 'error' && !review) return <ErrorState title="Không tải được bài làm." />;
  if (!review || review.setId !== setId) return <Skeleton height={240} />;

  const lessonLink = (
    // AC-16.2: S11 on the Bài tập page holding this set (003 AC-19.11).
    <Link className="btn btn--outline" to={setListPath(classId, review.lesson.id, setId)}>
      Về trang bài
    </Link>
  );
  if (!review.submitted)
    return (
      <div className="hv-pad ex-learn" data-screen="S06">
        <h1 className="ex-learn__title">{review.title}</h1>
        <p role="status">{LM.notSubmitted}</p>
        {lessonLink}
      </div>
    );

  return (
    <div className="hv-pad ex-learn" data-screen="S06">
      <h1 className="ex-learn__title">{review.title}</h1>
      <p className="small muted">
        nộp lúc{' '}
        {review.submittedAt
          ? `${formatVnDate(new Date(review.submittedAt))} ${formatVnTime(new Date(review.submittedAt))}`
          : ''}
      </p>
      {review.late && review.deadline && (
        <p className="small">
          <span className="chip chip--pending">Nộp muộn</span> sau hạn 23:59{' '}
          {formatVnDate(vnDayStart(review.deadline))} · {LM.lateNote}
        </p>
      )}
      <p className="ex-review__score">
        {formatPoints(review.score ?? 0)} / {formatPoints(review.maxScore ?? 0)} điểm (
        {review.percent}%)
      </p>
      <p className="small muted">{LM.oneAttempt}</p>
      {review.regrade && (
        <p className="cls-callout" role="note">
          {regradeNote(review.regrade.at, review.regrade.from, review.regrade.to)}
        </p>
      )}
      <h2 className="ex-review__title">Từng câu · đáp án và giải thích</h2>
      <ol ref={rowsRef} className="ex-review__rows" start={firstOfPage(page) + 1}>
        {pageSlice(review.rows, page).map((row, i) => (
          <ReviewRowView key={row.n} row={row} qIndex={firstOfPage(page) + i} />
        ))}
      </ol>
      <Pagination
        page={page}
        pageCount={pageCountOf(review.rows.length)}
        onChange={(p) => {
          setPage(p);
          setMoved((m) => m + 1);
        }}
        className="ex-pages__pager"
      />
      {lessonLink}
    </div>
  );
}
