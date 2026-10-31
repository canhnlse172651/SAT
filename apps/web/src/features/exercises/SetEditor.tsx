import {
  EXERCISE_LIMITS as L,
  EXERCISE_MESSAGES as XM,
  type ExerciseSetContent,
  type Question,
  QUESTION_KINDS,
  QUESTION_KIND_LABELS,
  formatNumber,
  newQuestion,
  problemsAt,
  questionKind,
  questionPoints,
  setPoints,
  setProblems,
} from '@sat/shared';
import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button, Icon, IconButton, Switch, Textarea } from '../../components';
import { move, replaceAt } from '../steps/step-content';
import { useToastStore } from '../toast/toast-store';
import { QuestionEditor } from './QuestionEditors';
import { type SetEditing, SetEditingContext, invalidAt } from './set-editing';
import './exercises.css';

export interface StepOption {
  id: string;
  title: string;
  status: 'draft' | 'published' | 'archived';
}

const STEP_STATUS = { draft: 'Nháp', published: 'Đã xuất bản', archived: 'Lưu trữ' } as const;

export interface SetBodyProps {
  itemId: string;
  title: string;
  content: ExerciseSetContent;
  /** Steps of the Bài in section order (AC-1.3); absent = no "Hướng dẫn" / "Bước học liên kết" fields (006 exams own them). */
  steps?: readonly StepOption[];
  /** Paths of fields the GV has left (their rule messages show, AC-2.6); "*" shows every field. */
  touched: ReadonlySet<string>;
  onTouch: (path: string) => void;
  onChange: (content: ExerciseSetContent) => void;
  /** Structure locked by submissions (AC-18.1). */
  locked?: boolean;
  /** Refusal at the question limit (default: 005 AC-12.1 wording). */
  limitMessage?: string;
  /** The last question may be removed (an exam draft may have none, 006 AC-2.1). */
  allowEmpty?: boolean;
  /** Where finished uploads go (see `SetEditing.patchImage`). */
  patchImage?: SetEditing['patchImage'];
  /** 006 T22: no "Xáo thứ tự phương án" and no "Dịch câu" in exams yet (005 §9). */
  exam?: boolean;
}

/** "Thêm câu hỏi" kinds (AC-2.1); exams keep the nine kinds of 006 AC-2.4. */
const EXAM_KINDS = QUESTION_KINDS.filter((k) => k !== 'translate');

/** T09: the body of one set — instructions, linked step, questions (REQ-1 … REQ-11). Edits stay unsaved (AC-12.9). */
export function SetBody({
  itemId,
  title,
  content,
  steps,
  touched,
  onTouch,
  onChange,
  locked = false,
  limitMessage = XM.questionLimit,
  allowEmpty = false,
  patchImage,
  exam = false,
}: SetBodyProps) {
  const push = useToastStore((s) => s.push);
  const [menu, setMenu] = useState(false);
  const [limitNote, setLimitNote] = useState(false);
  const problems = useMemo(() => setProblems(title, content), [title, content]);
  const invalid = useMemo(() => invalidAt(problems), [problems]);
  // BUG-02: the context (read by every question editor) changes only when the messages on screen change, not per key.
  const shownKey = JSON.stringify(
    [...invalid].filter(([path]) => touched.has(path) || touched.has('*')),
  );
  const editing = useMemo(() => {
    const shown = new Map(JSON.parse(shownKey) as [string, string][]);
    return {
      error: (path: string) => shown.get(path),
      locked,
      itemId,
      ...(patchImage ? { patchImage } : {}),
    };
  }, [shownKey, locked, itemId, patchImage]);
  const questions = content.questions;
  const setQuestions = (qs: Question[]) => onChange({ ...content, questions: qs });

  // BUG-02: question rows skip renders while another question is edited, so their actions read the latest content here.
  const latest = useRef({ content, onChange, allowEmpty });
  useLayoutEffect(() => {
    latest.current = { content, onChange, allowEmpty };
  });
  const rowAction = useCallback<RowAction>(
    (i, action) => {
      const { content: c, onChange: change, allowEmpty: emptyOk } = latest.current;
      const qs = c.questions;
      if (action.kind === 'remove') {
        // AC-2.2: the last question stays; no confirmation (nothing is saved until the set is).
        if (qs.length <= 1 && !emptyOk) {
          push(XM.lastQuestion, 'warn');
          return;
        }
        change({ ...c, questions: qs.filter((_, k) => k !== i) });
      } else if (action.kind === 'move') {
        change({ ...c, questions: move(qs, i, action.to) });
      } else {
        change({ ...c, questions: replaceAt(qs, i, action.next) });
      }
    },
    [push],
  );

  const add = (kind: (typeof QUESTION_KINDS)[number]) => {
    setMenu(false);
    if (questions.length >= L.questionsPerSet) {
      setLimitNote(true);
      return;
    }
    setQuestions([...questions, newQuestion(kind)]);
  };

  return (
    <SetEditingContext.Provider value={editing}>
      <div
        className="ex-set"
        onBlur={(e) => {
          const path = (e.target as HTMLElement).dataset['path'];
          if (path) onTouch(path);
        }}
      >
        {steps && (
          <div className="ex-grid">
            <Textarea
              label="Hướng dẫn (tùy chọn)"
              rows={2}
              maxLength={L.instructionsMax}
              value={content.instructions}
              onChange={(e) => onChange({ ...content, instructions: e.target.value })}
            />
            <div className="field">
              <label className="field__label" htmlFor={`${itemId}-step`}>
                Bước học liên kết
              </label>
              <select
                id={`${itemId}-step`}
                className="input"
                value={content.stepId ?? ''}
                onChange={(e) => onChange({ ...content, stepId: e.target.value || null })}
              >
                <option value="">Không liên kết</option>
                {steps.map((s) => (
                  <option key={s.id} value={s.id}>
                    {(s.title.trim() || 'Bước chưa đặt tên') + ` (${STEP_STATUS[s.status]})`}
                  </option>
                ))}
              </select>
              <p className="field__hint">Học viên thấy nút “Luyện tập: …” ở cuối bước học này.</p>
            </div>
          </div>
        )}

        {!exam && (
          <div className="ex-shuffle">
            <Switch
              checked={content.shuffleOptions}
              onChange={(shuffleOptions) => onChange({ ...content, shuffleOptions })}
              label={XM.shuffleOptions}
            />
            <p className="field__hint">{XM.shuffleOptionsHint}</p>
          </div>
        )}

        <p className="ex-total" aria-live="polite">
          {questions.length} câu · Tổng điểm{' '}
          <strong>{formatNumber(setPoints(content), 1).replace(/,0$/, '')}</strong>
        </p>

        <ol className="ex-questions">
          {questions.map((q, i) => (
            <QuestionRow
              key={q.id}
              q={q}
              i={i}
              count={questions.length}
              locked={locked}
              missing={[
                ...new Set(
                  problemsAt(problems, `questions.${i}`)
                    .filter((p) => p.kind === 'incomplete')
                    .map((p) => p.message),
                ),
              ].join('\n')}
              onAction={rowAction}
            />
          ))}
        </ol>

        <div className="ex-add">
          <Button
            variant="outline"
            aria-haspopup="menu"
            aria-expanded={menu}
            disabled={locked}
            onClick={() => setMenu((m) => !m)}
          >
            <Icon name="plus" size={18} />
            Thêm câu hỏi
          </Button>
          {menu && (
            <div className="ex-menu" role="menu" aria-label="Dạng câu hỏi">
              {(exam ? EXAM_KINDS : QUESTION_KINDS).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="menuitem"
                  className="ex-menu__item"
                  onClick={() => add(k)}
                >
                  {QUESTION_KIND_LABELS[k]}
                </button>
              ))}
            </div>
          )}
          {limitNote && (
            <p className="field__error" role="alert">
              {limitMessage}
            </p>
          )}
        </div>
      </div>
    </SetEditingContext.Provider>
  );
}

type RowAction = (
  i: number,
  action: { kind: 'remove' } | { kind: 'move'; to: number } | { kind: 'change'; next: Question },
) => void;

/** One question of T09 (bar, missing list, editor); re-rendered only when its own data changes (BUG-02). */
const QuestionRow = memo(function QuestionRow({
  q,
  i,
  count,
  locked,
  missing,
  onAction,
}: {
  q: Question;
  i: number;
  count: number;
  locked: boolean;
  /** Messages of the question's incomplete content, one per line (AC-2.7). */
  missing: string;
  onAction: RowAction;
}) {
  const n = String(i + 1);
  const messages = missing ? missing.split('\n') : [];
  return (
    <li className="ex-question" data-question={n}>
      <section aria-label={`Câu ${n}`}>
        <div className="ex-question__bar">
          <strong>
            Câu {n} · {QUESTION_KIND_LABELS[questionKind(q)]}
          </strong>
          <span className="small muted">
            {formatNumber(questionPoints(q), 1).replace(/,0$/, '')} điểm
          </span>
          {messages.length > 0 && <span className="chip chip--pending">Chưa hoàn chỉnh</span>}
          {q.ai && <span className="chip cur-ai-tag">AI tạo</span>}
          <span className="grow" />
          <IconButton
            size="sm"
            aria-label="Lên trên"
            icon={<Icon name="up" size={16} />}
            disabled={locked || i === 0}
            onClick={() => onAction(i, { kind: 'move', to: i - 1 })}
          />
          <IconButton
            size="sm"
            aria-label="Xuống dưới"
            icon={<Icon name="down" size={16} />}
            disabled={locked || i === count - 1}
            onClick={() => onAction(i, { kind: 'move', to: i + 1 })}
          />
          <Button
            size="sm"
            variant="ghost"
            disabled={locked}
            onClick={() => onAction(i, { kind: 'remove' })}
          >
            <Icon name="trash" size={15} />
            Xóa câu
          </Button>
        </div>
        {messages.length > 0 && (
          <ul className="ex-missing" aria-label={`Câu ${n} chưa hoàn chỉnh`}>
            {messages.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
        <QuestionEditor
          q={q}
          path={`questions.${i}`}
          n={n}
          onChange={(next) => onAction(i, { kind: 'change', next: next as Question })}
        />
      </section>
    </li>
  );
});
