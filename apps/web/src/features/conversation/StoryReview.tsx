import { type StoryScript, type Zh, storyRole } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import { useStoryDef, useStoryStore } from './story-store';
import { STORY_TEXT, storyText } from './story-text';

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
 * "Tổng kết" of S31 (022 REQ-20): over the scene and the bottom panel — "Bạn đã hoàn thành câu chuyện Nhà hàng!", this
 * run's mistakes, "Lần tốt nhất", the mistakes of each stage; "Câu mẫu" and "Từ mới" by stage, always with pinyin and
 * meaning, "Nghe" on each with a voice; "Học lại" and "Về bản đồ". The title takes the focus (AC-21.2).
 */
export function StoryReview({
  script,
  hasVoice,
  onSpeak,
  onAgain,
  onMap,
}: {
  script: StoryScript;
  hasVoice: boolean;
  onSpeak: (text: string, key: string) => void;
  onAgain: () => void;
  onMap: () => void;
}) {
  const def = useStoryDef();
  const T = storyText(def);
  const run = useStoryStore((s) => s.completedRun);
  const progress = useStoryStore((s) => s.progress);
  const save = useStoryStore((s) => s.save);
  const failed = useStoryStore((s) => s.speakErrors);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  if (!run) return null;
  const best = Math.min(progress?.best ?? run.best, run.best);

  return (
    <section className="conv-review story-review" aria-labelledby="story-review-title">
      <h2 id="story-review-title" ref={title} tabIndex={-1} className="conv-review__title">
        {CONV_TEXT.review}
      </h2>
      <p className="conv-review__done">{T.finished}</p>
      <p>{CONV_TEXT.mistakes(run.total)}</p>
      <p>{CONV_TEXT.best(best)}</p>
      <ul className="story-review__stages">
        {run.stages.map((d) => (
          <li key={d.n}>
            {STORY_TEXT.stageMistakes(d.n, def.stages[d.n - 1]?.name ?? '', d.mistakes)}
          </li>
        ))}
      </ul>
      {save === 'retrying' && (
        <p className="conv-review__unsaved" role="status">
          {STORY_TEXT.unsaved}
        </p>
      )}
      <h3 className="conv-review__h">{CONV_TEXT.models}</h3>
      {script.stages.map((stage, si) => {
        const meta = def.stages[si];
        const role = meta ? storyRole(def, meta.speaker).name : '';
        return (
          <section
            key={si}
            className="story-review__part"
            aria-label={STORY_TEXT.stageTitle(si + 1, meta?.name ?? '')}
          >
            <h4 className="story-review__h">{STORY_TEXT.stageTitle(si + 1, meta?.name ?? '')}</h4>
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
          </section>
        );
      })}
      <h3 className="conv-review__h">{CONV_TEXT.words}</h3>
      {script.stages.map((stage, si) =>
        stage.words.length ? (
          <section
            key={si}
            className="story-review__part"
            aria-label={STORY_TEXT.stageTitle(si + 1, def.stages[si]?.name ?? '')}
          >
            <h4 className="story-review__h">
              {STORY_TEXT.stageTitle(si + 1, def.stages[si]?.name ?? '')}
            </h4>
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
          </section>
        ) : null,
      )}
      <div className="conv-review__actions">
        <Button variant="outline" onClick={onAgain}>
          {CONV_TEXT.again}
        </Button>
        <Button onClick={onMap}>{STORY_TEXT.toMap}</Button>
      </div>
    </section>
  );
}
