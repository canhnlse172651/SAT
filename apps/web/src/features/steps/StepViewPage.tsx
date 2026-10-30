import { useCallback, useLayoutEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Button, EmptyState, ErrorState, Icon, Skeleton } from '../../components';
import type { ApiError } from '../../lib/api-client';
import { WIDE_QUERY, useMediaQuery } from '../../lib/use-media-query';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import {
  myClassPath,
  myLessonPath,
  replaceAddress,
  setPath,
  setResultPath,
  stepPath,
} from '../classes/paths';
import { isNotFound, isNotStarted, useHvRefusal } from '../classes/use-hv-refusal';
import { useToastStore } from '../toast/toast-store';
import { unavailableOf, useLearnStore } from './learn-store';
import { LessonPage, type LessonPageStep } from './LessonPage';

/** Navigation state of a move from an open S03 / S04 (AC-13.5). */
export interface StepNavState {
  continuing?: boolean;
  lesson?: string;
}

const NO_MARKS = {};

/**
 * S03 — the lesson page of one Bài, opened at the step of the address (REQ-13, REQ-14, REQ-15, AC-10.3; 2026-10-31).
 * Viewing is not recorded (AC-14.8).
 */
export function StepViewPage() {
  const { classId = '', stepId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const push = useToastStore((s) => s.push);
  const status = useLearnStore((s) => s.pageStatus);
  const page = useLearnStore((s) => s.page);
  const error = useLearnStore((s) => s.pageError);
  const loadPage = useLearnStore((s) => s.loadPage);
  const wide = useMediaQuery(WIDE_QUERY);
  const nav = (location.state ?? {}) as StepNavState;
  /**
   * The step the page was opened at (AC-14.14). Later address changes to a step already on the page come from the page
   * itself (scroll-spy, the "Mục lục" sheet's history entry) and open nothing.
   */
  const [openedAt, setOpenedAt] = useState(stepId);
  const onPage = page?.classId === classId && page.steps.some((s) => s.id === stepId);
  if (stepId !== openedAt && !onPage) setOpenedAt(stepId);
  useDocumentTitle(page?.lesson.name || 'Xem bài học');
  useHvRefusal(error);

  /** AC-13.5: the step is no longer available — say so and go where the API says. */
  const leave = useCallback(
    (err: unknown) => {
      const gone = unavailableOf(err);
      if (!gone) return false;
      push(gone.message, 'warn');
      navigate(gone.back, { replace: true });
      return true;
    },
    [navigate, push],
  );

  // Before paint: a page left in memory by an earlier visit is never shown (AC-13.2 is checked again).
  useLayoutEffect(() => {
    loadPage(classId, openedAt, { continuing: !!nav.continuing, lesson: nav.lesson }).catch(leave);
  }, [classId, openedAt, loadPage, nav.continuing, nav.lesson, leave]);

  const current =
    page?.classId === classId && page.steps.some((s) => s.id === openedAt) ? page : null;
  if (!current) {
    // 003 AC-17.5: back to S02 of the class.
    if (status === 'error' && isNotFound(error))
      return <NotFoundPage back={{ to: myClassPath(classId), label: 'Về trang lớp' }} />;
    if (status === 'error' && isNotStarted(error)) {
      return <EmptyState title="Lớp chưa bắt đầu" description={(error as ApiError).message} />;
    }
    if (status === 'error' && !unavailableOf(error)) {
      return <ErrorState title="Không tải được bước học." />;
    }
    return <Skeleton height={320} />;
  }

  const lessonId = current.lesson.id;
  const fromStep = { continuing: true, lesson: lessonId } satisfies StepNavState;
  /** Before leaving for S04 / S05 / S06 from a step: going back reopens the page at that step (AC-14.14, AC-17.4). */
  const holdStep = (id: string) => replaceAddress(stepPath(classId, id));
  const practice = (step: LessonPageStep) => {
    const sets = current.steps.find((s) => s.id === step.id)?.practice ?? [];
    if (!sets.length) return null;
    return (
      <div className="sv-practice">
        {sets.map((s) =>
          s.state === 'closed' ? (
            <div key={s.id} className="sv-practice__row">
              <Button block variant="outline" disabled>
                <Icon name="pen" size={18} />
                Luyện tập: {s.title}
              </Button>
              <span className="chip chip--todo">Chưa mở</span>
            </div>
          ) : (
            <Link
              key={s.id}
              className="btn btn--outline btn--block sv-practice__link"
              to={s.state === 'done' ? setResultPath(classId, s.id) : setPath(classId, s.id)}
              onClick={() => holdStep(step.id)}
            >
              <Icon name="pen" size={18} />
              Luyện tập: {s.title}
            </Link>
          ),
        )}
      </div>
    );
  };

  return (
    <LessonPage
      screen="S03"
      title={current.lesson.name}
      steps={current.steps}
      layout={wide ? 'wide' : 'narrow'}
      key={openedAt}
      initialStepId={openedAt}
      marksOf={(id) => current.marks[id] ?? NO_MARKS}
      onOpenDeck={(id, deckId) => {
        holdStep(id);
        void navigate(`${stepPath(classId, id)}/the-tu?khoi=${encodeURIComponent(deckId)}`, {
          state: fromStep,
        });
      }}
      // A block failed to load (expired link, network): check its step is still open, then reload the page (AC-14.6).
      onRetry={(id) => void loadPage(classId, id, fromStep).catch(leave)}
      renderStepEnd={practice}
      head={
        <Link className="sv-back" to={`${myLessonPath(classId, lessonId)}?tab=bai-hoc`}>
          <Icon name="back" size={18} />
          <span className="sr-only">Quay lại</span>
        </Link>
      }
      footer={
        <Link
          className="btn btn--primary btn--block"
          to={`${myLessonPath(classId, lessonId)}?tab=bai-hoc`}
        >
          Về trang bài
        </Link>
      }
      onCurrentChange={(id) => replaceAddress(stepPath(classId, id))}
      sheetHistory
    />
  );
}
