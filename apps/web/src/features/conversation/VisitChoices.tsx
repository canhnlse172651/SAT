import type { ConvTopic } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import { useProgressStore } from './progress-store';
import type { SceneSettings } from './scene-settings';
import { useVisitStore } from './visit-store';

/**
 * The HV's replies on S30 (022 REQ-5, REQ-6, REQ-13, REQ-26). At a branch turn: the prompt, 3 buttons "Phương án {k}"
 * with "Đúng" / "Chưa đúng" marks and the hint box. At the choice turn and a follow-up turn: "Chọn việc bạn muốn làm." /
 * "Làm thêm việc khác hoặc chào ra về.", one button per task — its name, Hanzi, pinyin / meaning by the toggles,
 * "Đã hoàn thành · Lần tốt nhất: {b} lỗi" when that situation is done — and "Ra về" last; any of them is accepted at once.
 * Once the visit's last line is shown: "Xem tổng kết" (AC-5.4). Keys 1 – 3 pick; the focus goes to the first reply
 * still open (AC-13.1, AC-13.4).
 */
export function VisitChoices({
  topic,
  settings,
  onReview,
}: {
  topic: ConvTopic;
  settings: SceneSettings;
  onReview: () => void;
}) {
  const steps = useVisitStore((s) => s.steps);
  const cursor = useVisitStore((s) => s.cursor);
  const wrong = useVisitStore((s) => s.wrong);
  const rightAt = useVisitStore((s) => s.rightAt);
  const hint = useVisitStore((s) => s.hint);
  const pick = useVisitStore((s) => s.pick);
  const best = useProgressStore((s) => s.best);
  const box = useRef<HTMLDivElement>(null);
  const step = steps[cursor];
  const turn = step?.kind === 'turn' || step?.kind === 'choose' ? step : null;
  const picked = wrong[cursor] ?? [];
  const ended = !step || step.kind === 'end';

  useEffect(() => {
    if (!turn || rightAt !== null) return;
    const first = box.current?.querySelector<HTMLButtonElement>(
      'button.conv-option:not([aria-disabled="true"])',
    );
    first?.focus({ preventScroll: true });
  }, [turn, cursor, picked.length, rightAt]);

  // keys 1 – 3 pick the shown reply when it can still be picked — the choice and follow-up turns too (AC-13.1)
  useEffect(() => {
    if (!turn) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      const k = ['1', '2', '3'].indexOf(e.key);
      if (k < 0) return;
      e.preventDefault();
      pick(k);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [turn, pick]);

  if (ended)
    return (
      <div className="conv-choices conv-choices--end">
        <Button onClick={onReview} className="conv-choices__review">
          {CONV_TEXT.toReview}
        </Button>
      </div>
    );
  if (!turn) return <div className="conv-choices conv-choices--wait" aria-hidden="true" />;

  if (turn.kind === 'choose')
    return (
      <div ref={box} className="conv-choices conv-choices--tasks">
        <p className="conv-prompt">
          {turn.at === 'choice' ? CONV_TEXT.choosePrompt : CONV_TEXT.morePrompt}
        </p>
        <div className="conv-options">
          {turn.options.map((o, k) => {
            const id = o.branch === null ? null : topic.situations[o.branch]?.id;
            const b = id ? best[id] : undefined;
            return (
              <button
                key={o.branch ?? 'leave'}
                type="button"
                className="conv-option conv-option--task"
                data-branch={id ?? 'leave'}
                data-state="open"
                onClick={() => pick(k)}
              >
                <span className="conv-option__k" aria-hidden="true">
                  {k + 1}
                </span>
                <span className="conv-option__text">
                  <span className="sr-only">{`${CONV_TEXT.option(k + 1)}, `}</span>
                  <span className="conv-option__task">{o.label}</span>
                  <span className="sr-only">, </span>
                  <HanziText serif={false} className="conv-option__han">
                    {o.hanzi}
                  </HanziText>
                  {settings.pinyin && (
                    <>
                      <span className="sr-only">, </span>
                      <PinyinText className="conv-option__py">{o.pinyin}</PinyinText>
                    </>
                  )}
                  {settings.meaning && (
                    <>
                      <span className="sr-only">, </span>
                      <span className="conv-option__vi">{o.meaning}</span>
                    </>
                  )}
                  {b !== undefined && (
                    <span className="conv-option__done">
                      <span className="sr-only">, </span>
                      <Icon name="check" size={14} />
                      {CONV_TEXT.doneBadge(b)}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );

  return (
    <div ref={box} className="conv-choices">
      {turn.line.prompt && <p className="conv-prompt">{turn.line.prompt}</p>}
      <div className="conv-options">
        {turn.options.map((o, k) => {
          const isWrong = picked.includes(k);
          const isRight = rightAt === cursor && o.right;
          const state = isRight ? CONV_TEXT.right : isWrong ? CONV_TEXT.wrong : null;
          return (
            <button
              key={k}
              type="button"
              className="conv-option"
              data-right={o.right ? 'true' : undefined}
              data-state={isRight ? 'right' : isWrong ? 'wrong' : 'open'}
              aria-disabled={isWrong || rightAt !== null || undefined}
              onClick={() => pick(k)}
            >
              <span className="conv-option__k" aria-hidden="true">
                {k + 1}
              </span>
              <span className="conv-option__text">
                <span className="sr-only">{`${CONV_TEXT.option(k + 1)}, `}</span>
                <HanziText serif={false} className="conv-option__han">
                  {o.hanzi}
                </HanziText>
                {settings.pinyin && (
                  <>
                    <span className="sr-only">, </span>
                    <PinyinText className="conv-option__py">{o.pinyin}</PinyinText>
                  </>
                )}
                {settings.meaning && (
                  <>
                    <span className="sr-only">, </span>
                    <span className="conv-option__vi">{o.meaning}</span>
                  </>
                )}
              </span>
              {state && (
                <span
                  className={`conv-option__mark conv-option__mark--${isRight ? 'right' : 'wrong'}`}
                >
                  <span className="sr-only">, </span>
                  <Icon name={isRight ? 'check' : 'close'} size={14} />
                  {state}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {hint && (
        <div className="conv-hint" role="note">
          <p className="conv-hint__title">
            <Icon name="info" size={16} />
            {CONV_TEXT.wrong}
          </p>
          <p className="conv-hint__text">{hint}</p>
        </div>
      )}
    </div>
  );
}
