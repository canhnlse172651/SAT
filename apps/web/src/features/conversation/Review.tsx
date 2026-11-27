import type { ConvScript, ConvSituation, Zh } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import { useProgressStore } from './progress-store';
import { useSceneStore } from './scene-store';

function ZhBlock({
  z,
  who,
  hasVoice,
  onListen,
  errorKey,
}: {
  z: Zh;
  who?: string;
  hasVoice: boolean;
  onListen: () => void;
  errorKey: string;
}) {
  const failed = useSceneStore((s) => s.speakErrors.includes(errorKey));
  return (
    <div className="conv-review__item">
      {who && <p className="conv-line__who">{who}</p>}
      <HanziText serif={false} className="conv-review__han">
        {z.hanzi}
      </HanziText>
      <PinyinText className="conv-review__py">{z.pinyin}</PinyinText>
      <p className="conv-review__vi">{z.meaning}</p>
      {hasVoice && (
        <Button size="sm" variant="ghost" onClick={onListen}>
          <Icon name="audio" size={16} />
          {CONV_TEXT.listen}
        </Button>
      )}
      {failed && <p className="conv-line__err">{CONV_TEXT.speakFailed}</p>}
    </div>
  );
}

/**
 * "Tổng kết" (022 REQ-9): the completion line, this run's mistakes and the best run, "Câu mẫu" (each right reply with
 * the other role's line before it) and "Từ mới" — always with pinyin and meaning —, "Nghe" on each with a voice, then
 * "Học lại", "Tình huống tiếp theo" (situations 1 – 2) and "Về chủ đề". The title takes the focus (AC-13.4).
 */
export function Review({
  script,
  situation,
  hasVoice,
  onSpeak,
  onAgain,
  onNext,
  onTopic,
}: {
  script: ConvScript;
  situation: ConvSituation;
  hasVoice: boolean;
  onSpeak: (text: string, key: string) => void;
  onAgain: () => void;
  onNext: (() => void) | null;
  onTopic: () => void;
}) {
  const mistakes = useSceneStore((s) => s.mistakes);
  const best = useProgressStore((s) => s.best[situation.id]);
  const save = useProgressStore((s) => s.save);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);

  const pairs = script.lines.flatMap((l, i) => {
    if (l.speaker !== 'you') return [];
    const before = script.lines[i - 1];
    return [{ i, answer: l, before: before?.speaker === 'other' ? before : null }];
  });

  return (
    <section className="conv-review" aria-labelledby="conv-review-title">
      <h2 id="conv-review-title" ref={title} tabIndex={-1} className="conv-review__title">
        {CONV_TEXT.review}
      </h2>
      <p className="conv-review__done">{CONV_TEXT.finished(situation.name)}</p>
      <p>{CONV_TEXT.mistakes(mistakes)}</p>
      <p>{CONV_TEXT.best(best ?? mistakes)}</p>
      {save === 'retrying' && (
        <p className="conv-review__unsaved" role="status">
          {CONV_TEXT.unsaved}
        </p>
      )}
      <h3 className="conv-review__h">{CONV_TEXT.models}</h3>
      <ol className="conv-review__list">
        {pairs.map(({ i, answer, before }) => (
          <li key={i} className="conv-review__pair">
            {before && (
              <ZhBlock
                z={before}
                who={situation.other.name}
                hasVoice={hasVoice}
                onListen={() => onSpeak(before.hanzi, `m${i - 1}`)}
                errorKey={`m${i - 1}`}
              />
            )}
            <ZhBlock
              z={answer}
              who={CONV_TEXT.you(situation.you)}
              hasVoice={hasVoice}
              onListen={() => onSpeak(answer.hanzi, `m${i}`)}
              errorKey={`m${i}`}
            />
          </li>
        ))}
      </ol>
      <h3 className="conv-review__h">{CONV_TEXT.words}</h3>
      <ul className="conv-review__words">
        {script.words.map((w, i) => (
          <li key={w.hanzi}>
            <ZhBlock
              z={w}
              hasVoice={hasVoice}
              onListen={() => onSpeak(w.hanzi, `w${i}`)}
              errorKey={`w${i}`}
            />
          </li>
        ))}
      </ul>
      <div className="conv-review__actions">
        <Button variant="outline" onClick={onAgain}>
          {CONV_TEXT.again}
        </Button>
        {onNext && <Button onClick={onNext}>{CONV_TEXT.next}</Button>}
        <Button variant="outline" onClick={onTopic}>
          {CONV_TEXT.toTopic}
        </Button>
      </div>
    </section>
  );
}
