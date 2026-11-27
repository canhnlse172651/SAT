import { MEET_NAMES, STORY_ROLES, type StoryStageMeta, type StoryStageScript } from '@sat/shared';
import { useEffect } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { Choices } from './Choices';
import { CONV_TEXT } from './conversation-text';
import type { SceneSettings } from './scene-settings';
import { useProgressStore } from './progress-store';
import { turnOf, useSceneStore } from './scene-store';
import { useStoryStore } from './story-store';
import { STORY_TEXT } from './story-text';

/**
 * The bottom panel of S31 (022 AC-16.1, REQ-18): the situation's header, today's status / best run, context, "Tiếp theo"
 * and "Nói chuyện với {vai}" while it is awaited; "Đang đi tới {vai}…"; then "Lượt {i}/{n}", the prompt, the hint and the
 * 3 replies (each with its own "Nghe"); "Đã xong tình huống …" and "Xem tổng kết"; the unsaved line.
 */
export function StoryPanel({
  meta,
  script,
  settings,
  hasVoice,
  moving,
  onTalk,
  onListenOption,
  onReview,
}: {
  meta: StoryStageMeta;
  script: StoryStageScript;
  settings: SceneSettings;
  hasVoice: boolean;
  moving: boolean;
  onTalk: () => void;
  onListenOption: (k: number, hanzi: string) => void;
  onReview: () => void;
}) {
  const phase = useStoryStore((s) => s.phase);
  const notice = useStoryStore((s) => s.notice);
  const save = useProgressStore((s) => s.save);
  const best = useProgressStore((s) => s.best[meta.id]);
  const today = useProgressStore((s) => s.today[meta.id] === true);
  const cursor = useSceneStore((s) => s.cursor);
  const sceneScript = useSceneStore((s) => s.script);
  const role = STORY_ROLES[meta.speaker].name;
  const meet = MEET_NAMES[meta.meet];

  // AC-21.2: the focus on "Xem tổng kết" once the situation is over
  useEffect(() => {
    if (phase === 'finished')
      document
        .querySelector<HTMLButtonElement>('.story-panel__review')
        ?.focus({ preventScroll: true });
  }, [phase]);

  const head = (
    <p className="story-panel__head">
      <span>{STORY_TEXT.stageHead(meta.n, meta.name)}</span>{' '}
      <HanziText serif={false} className="story-panel__han">
        {meta.hanzi}
      </HanziText>{' '}
      <PinyinText className="story-panel__py">{meta.pinyin}</PinyinText>
    </p>
  );
  const unsaved = save === 'retrying' && (
    <p className="story-panel__unsaved" role="status">
      {STORY_TEXT.unsaved}
    </p>
  );

  if (phase === 'await' || phase === 'walking')
    return (
      <div className="story-panel story-panel--await">
        {notice && <p className="story-panel__notice">{notice}</p>}
        {best !== undefined && (
          <p className="story-panel__best">
            {today && <Icon name="check" size={16} />}
            {today ? STORY_TEXT.doneToday(best) : STORY_TEXT.bestBefore(best)}
          </p>
        )}
        {head}
        <p className="story-panel__context">{script.context}</p>
        {phase === 'walking' ? (
          <p className="story-panel__walking" aria-live="off">
            {STORY_TEXT.walking(role)}
          </p>
        ) : (
          <>
            <p className="story-panel__next">{STORY_TEXT.next(role, meet)}</p>
            <Button className="story-panel__talk" onClick={onTalk}>
              <Icon name="chat" size={18} />
              {STORY_TEXT.talkTo(role)}
            </Button>
          </>
        )}
        {unsaved}
      </div>
    );

  if (phase === 'stage') {
    const ready = sceneScript === script;
    const { i, n } = turnOf(ready ? script : null, cursor);
    const turn = ready && script.lines[cursor]?.speaker === 'you' && !moving;
    return (
      <div className="story-panel story-panel--stage">
        {head}
        {turn ? (
          <>
            <p className="story-panel__turn">{CONV_TEXT.turn(i, n)}</p>
            <Choices
              script={script}
              settings={settings}
              onListenOption={hasVoice ? onListenOption : undefined}
              listenLabel={STORY_TEXT.listenOption}
            />
          </>
        ) : (
          <p className="story-panel__wait" aria-hidden="true">
            …
          </p>
        )}
        {unsaved}
      </div>
    );
  }

  return (
    <div className="story-panel story-panel--done">
      {notice && <p className="story-panel__notice">{notice}</p>}
      {phase === 'finished' && (
        <Button className="story-panel__review" onClick={onReview}>
          {CONV_TEXT.toReview}
        </Button>
      )}
      {unsaved}
    </div>
  );
}
