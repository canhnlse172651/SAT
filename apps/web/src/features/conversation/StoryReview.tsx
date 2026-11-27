import { STORY_ROLES, STORY_STAGES, type StoryScript, type Zh } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import { useProgressStore } from './progress-store';
import { useStoryStore } from './story-store';
import { STORY_TEXT } from './story-text';

function ZhItem({
  z,
  who,
  hasVoice,
  failed,
  onListen,
}: {
  z: Zh;
  who?: string;
  hasVoice: boolean;
  failed: boolean;
  onListen: () => void;
}) {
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
 * "Tổng kết" of one restaurant situation on S31 (022 REQ-20, one situation per session since 2026-11-27): "Bạn đã hoàn
 * thành tình huống {tên}!", this run's mistakes, "Lần tốt nhất"; its "Câu mẫu" and "Từ mới", always with pinyin and
 * meaning, "Nghe" on each with a voice; "Học lại", "Tình huống tiếp theo" (not after the last) and "Về Nhà hàng" (S29).
 * The title takes the focus (AC-21.2).
 */
export function StoryReview({
  script,
  stage: n,
  hasVoice,
  onSpeak,
  onAgain,
  onNext,
  onTopic,
}: {
  script: StoryScript;
  stage: number;
  hasVoice: boolean;
  onSpeak: (text: string, key: string) => void;
  onAgain: () => void;
  onNext: (() => void) | null;
  onTopic: () => void;
}) {
  const result = useStoryStore((s) => s.result);
  const failed = useStoryStore((s) => s.speakErrors);
  const meta = STORY_STAGES[n - 1];
  const best = useProgressStore((s) => (meta ? s.best[meta.id] : undefined));
  const save = useProgressStore((s) => s.save);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  const stage = script.stages[n - 1];
  if (!result || !meta || !stage) return null;
  const role = STORY_ROLES[meta.speaker].name;
  const si = n - 1;

  return (
    <section className="conv-review story-review" aria-labelledby="story-review-title">
      <h2 id="story-review-title" ref={title} tabIndex={-1} className="conv-review__title">
        {CONV_TEXT.review}
      </h2>
      <p className="conv-review__done">{STORY_TEXT.finished(meta.name)}</p>
      <p>{CONV_TEXT.mistakes(result.mistakes)}</p>
      <p>{CONV_TEXT.best(Math.min(best ?? result.mistakes, result.mistakes))}</p>
      {save === 'retrying' && (
        <p className="conv-review__unsaved" role="status">
          {STORY_TEXT.unsaved}
        </p>
      )}
      <h3 className="conv-review__h">{CONV_TEXT.models}</h3>
      <ol className="conv-review__list">
        {stage.lines.flatMap((l, i) => {
          if (l.speaker !== 'you') return [];
          const before = stage.lines[i - 1];
          const key = `m${si}-${i}`;
          return [
            <li key={key} className="conv-review__pair">
              {before?.speaker === 'other' && (
                <ZhItem
                  z={before}
                  who={role}
                  hasVoice={hasVoice}
                  failed={failed.includes(`m${si}-${i - 1}`)}
                  onListen={() => onSpeak(before.hanzi, `m${si}-${i - 1}`)}
                />
              )}
              <ZhItem
                z={l}
                who={STORY_TEXT.you}
                hasVoice={hasVoice}
                failed={failed.includes(key)}
                onListen={() => onSpeak(l.hanzi, key)}
              />
            </li>,
          ];
        })}
      </ol>
      {stage.words.length > 0 && (
        <>
          <h3 className="conv-review__h">{CONV_TEXT.words}</h3>
          <ul className="conv-review__words">
            {stage.words.map((w, i) => (
              <li key={w.hanzi}>
                <ZhItem
                  z={w}
                  hasVoice={hasVoice}
                  failed={failed.includes(`w${si}-${i}`)}
                  onListen={() => onSpeak(w.hanzi, `w${si}-${i}`)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="conv-review__actions">
        <Button variant="outline" onClick={onAgain}>
          {CONV_TEXT.again}
        </Button>
        {onNext && (
          <Button variant="outline" onClick={onNext}>
            {STORY_TEXT.nextSituation}
          </Button>
        )}
        <Button onClick={onTopic}>{STORY_TEXT.toTopic}</Button>
      </div>
    </section>
  );
}
