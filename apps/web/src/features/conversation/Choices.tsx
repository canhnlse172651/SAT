import type { ConvScript } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import type { SceneSettings } from './scene-settings';
import { useSceneStore } from './scene-store';

/**
 * The replies of the current HV turn (022 REQ-5, REQ-6, REQ-13): the turn's prompt, 3 buttons "Phương án {k}" (Hanzi,
 * pinyin / meaning by the toggles), "Đúng" / "Chưa đúng" marks with an icon and a word, the hint box, and keys 1 – 3.
 * Once the last line is shown: "Xem tổng kết" in their place (AC-5.4). The focus goes to the first reply still open
 * when a turn starts or after a wrong pick (AC-13.4). On S31 (V26-55) each reply has its own "Nghe" (AC-18.2) and the end
 * of a stage shows nothing here (the bottom panel takes over).
 */
export function Choices({
  script,
  settings,
  onReview,
  onListenOption,
  listenLabel,
}: {
  script: ConvScript;
  settings: SceneSettings;
  /** S30: "Xem tổng kết" once the last line is shown; none on S31. */
  onReview?: () => void;
  /** S31: reads reply k (0-based) without picking it. */
  onListenOption?: (k: number, hanzi: string) => void;
  listenLabel?: (k: number) => string;
}) {
  const cursor = useSceneStore((s) => s.cursor);
  const options = useSceneStore((s) => s.options);
  const wrong = useSceneStore((s) => s.wrong);
  const rightAt = useSceneStore((s) => s.rightAt);
  const hint = useSceneStore((s) => s.hint);
  const pick = useSceneStore((s) => s.pick);
  const box = useRef<HTMLDivElement>(null);
  const line = script.lines[cursor];
  const turn = line?.speaker === 'you' ? line : null;
  const picked = wrong[cursor] ?? [];
  const ended = cursor >= script.lines.length;

  useEffect(() => {
    if (!turn || rightAt !== null) return;
    const first = box.current?.querySelector<HTMLButtonElement>(
      'button.conv-option:not([aria-disabled="true"])',
    );
    first?.focus({ preventScroll: true });
  }, [turn, cursor, picked.length, rightAt]);

  // keys 1 – 3 pick the shown reply when it can still be picked (AC-13.1)
  useEffect(() => {
    if (!turn) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const k = ['1', '2', '3'].indexOf(e.key);
      if (k < 0) return;
      e.preventDefault();
      pick(k);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [turn, pick]);

  if (ended && !onReview) return null;
  if (ended)
    return (
      <div className="conv-choices conv-choices--end">
        <Button onClick={onReview} className="conv-choices__review">
          {CONV_TEXT.toReview}
        </Button>
      </div>
    );
  if (!turn) return <div className="conv-choices conv-choices--wait" aria-hidden="true" />;

  return (
    <div ref={box} className="conv-choices">
      {turn.prompt && <p className="conv-prompt">{turn.prompt}</p>}
      <div className="conv-options">
        {(options[cursor] ?? []).map((o, k) => {
          const isWrong = picked.includes(k);
          const isRight = rightAt === cursor && o.right;
          const state = isRight ? CONV_TEXT.right : isWrong ? CONV_TEXT.wrong : null;
          const option = (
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
          if (!onListenOption) return option;
          return (
            <div key={k} className="conv-option-row">
              {option}
              <button
                type="button"
                className="conv-option__listen"
                aria-label={listenLabel?.(k + 1) ?? CONV_TEXT.listen}
                title={CONV_TEXT.listen}
                onClick={() => onListenOption(k, o.hanzi)}
              >
                <Icon name="audio" size={18} />
                <span aria-hidden="true">{CONV_TEXT.listen}</span>
              </button>
            </div>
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
