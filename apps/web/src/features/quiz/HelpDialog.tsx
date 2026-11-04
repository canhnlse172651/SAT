import { QUIZ_LIFELINES, QUIZ_MESSAGES, type QuizLifeline } from '@sat/shared';
import { useEffect } from 'react';
import { Button, Dialog } from '../../components';

/**
 * The "Trợ giúp" popup of S25 (018 REQ-16, V26-43): "50:50" then "Bỏ qua câu hỏi", each with its §7 description and the
 * round's state "Còn" / "Đã dùng" (AC-16.2); every item is disabled with an explanation once the question was answered, timed
 * out or skipped (AC-16.4). "Đóng", Esc or a click outside close it without using anything; focus then returns to the
 * "Trợ giúp" button (AC-16.6). On open the focus is on the popup's title (NFR-7).
 */
export function HelpDialog({
  open,
  used,
  closed,
  busy,
  onUse,
  onClose,
}: {
  open: boolean;
  used: Record<QuizLifeline, boolean>;
  /** The question is no longer open (graded, timed out or skipped). */
  closed: boolean;
  /** A lifeline or an answer is on its way to the system. */
  busy: boolean;
  onUse: (id: QuizLifeline) => void;
  onClose: () => void;
}) {
  // after the dialog placed its focus: on the title (NFR-7)
  useEffect(() => {
    if (!open) return;
    const title = document.querySelector<HTMLElement>('.quiz-help .overlay__title');
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  }, [open]);

  return (
    <Dialog
      open={open}
      title={QUIZ_MESSAGES.helpTitle}
      onClose={onClose}
      size="sm"
      closeButton={false}
      className="quiz-help"
      footer={
        <Button variant="outline" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      {closed && <p className="quiz-help__note">{QUIZ_MESSAGES.helpClosed}</p>}
      <ul className="quiz-help__list">
        {QUIZ_LIFELINES.map((l) => {
          const state = used[l.id] ? QUIZ_MESSAGES.lifelineUsed : QUIZ_MESSAGES.lifelineLeft;
          return (
            <li key={l.id}>
              <button
                type="button"
                className="quiz-help__item"
                data-lifeline={l.id}
                aria-label={`${l.name}. ${l.description} ${state}`}
                disabled={used[l.id] || closed || busy}
                onClick={() => onUse(l.id)}
              >
                <span className="quiz-help__name">{l.name}</span>
                <span className="quiz-help__desc">{l.description}</span>
                <span
                  className={
                    used[l.id] ? 'quiz-help__state quiz-help__state--used' : 'quiz-help__state'
                  }
                >
                  {state}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
