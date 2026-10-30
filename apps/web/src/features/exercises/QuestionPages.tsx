import { type Answer, type Answers, type LearnQuestion, learnAnswerState } from '@sat/shared';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { Pagination } from '../../components';
import { firstOfPage, pageCountOf, pageOfIndex, pageSlice, revealQuestion } from './paging';
import { QuestionView } from './QuestionView';

const BOARD_LABEL = {
  complete: 'đã hoàn thành',
  partial: 'trả lời một phần',
  none: 'chưa trả lời',
} as const;

/** Why the question being viewed changed: palette choice or page control (AC-14.11, AC-14.12). */
export type PageMove = 'palette' | 'page';

/**
 * The questions of a set as on S05 while doing it (005 AC-14.2, AC-14.10 – AC-14.12; T21 per AC-18.6): pages of 5 with
 * "Câu n/tổng" numbered over the set, the palette ("Bảng câu hỏi") marking the page's questions and jumping to a question's
 * page, "Trang trước" / page numbers / "Trang sau" under the questions (none for ≤ 5 questions). `index` = the question last
 * viewed; its page is the page shown. Opens with that question at the top when it is not the first one.
 */
export function QuestionPages({
  questions,
  answers,
  onAnswer,
  index,
  onMove,
  afterLast,
}: {
  questions: readonly LearnQuestion[];
  answers: Answers;
  onAnswer: (questionId: string, answer: Answer) => void;
  index: number;
  onMove: (index: number, why: PageMove) => void;
  /** Under the last question of the last page (S05: "Nộp bài", AC-14.13). */
  afterLast?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  /** The question to bring to the top after the next render (and whether to focus it). */
  const [reveal, setReveal] = useState<{ index: number; focus: boolean } | null>(() =>
    index > 0 ? { index, focus: false } : null,
  );
  const total = questions.length;
  const pages = pageCountOf(total);
  const page = Math.min(pageOfIndex(index), pages);
  const shown = pageSlice(questions, page);
  const first = firstOfPage(page);
  const states = questions.map((q) => learnAnswerState(q, answers[q.id]));

  useLayoutEffect(() => {
    if (!reveal) return;
    revealQuestion(root.current, reveal.index, reveal.focus);
  }, [reveal]);

  const toPage = (p: number) => {
    const at = firstOfPage(p);
    onMove(at, 'page');
    // AC-14.11: the first question of the page at the top; NFR-7: focus on it.
    setReveal({ index: at, focus: true });
  };
  const toQuestion = (k: number) => {
    onMove(k, 'palette');
    setReveal({ index: k, focus: false });
  };

  return (
    <div ref={root} className="ex-pages">
      <nav className="ex-board" aria-label="Bảng câu hỏi">
        {questions.map((x, k) => {
          const onPage = pageOfIndex(k) === page;
          return (
            <button
              key={x.id}
              type="button"
              className={`ex-board__no ex-board__no--${states[k]}${onPage ? ' ex-board__no--page' : ''}${k === index ? ' ex-board__no--now' : ''}`}
              aria-label={`Câu ${k + 1} · ${BOARD_LABEL[states[k] ?? 'none']}`}
              aria-current={onPage ? 'true' : undefined}
              onClick={() => toQuestion(k)}
            >
              {k + 1}
            </button>
          );
        })}
      </nav>
      <ol className="ex-pages__list">
        {shown.map((q, i) => {
          const k = first + i;
          return (
            <li key={q.id} className="ex-pages__q" data-q={k} tabIndex={-1}>
              <p className="ex-learn__count">
                Câu {k + 1}/{total}
              </p>
              <QuestionView
                q={q}
                n={String(k + 1)}
                answer={answers[q.id]}
                onAnswer={(a) => onAnswer(q.id, a)}
              />
            </li>
          );
        })}
      </ol>
      {page === pages && afterLast}
      <Pagination page={page} pageCount={pages} onChange={toPage} className="ex-pages__pager" />
    </div>
  );
}
