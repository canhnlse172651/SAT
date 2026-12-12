import { type StoryStageMeta, type StoryStageScript, storyRole } from '@sat/shared';
import { useEffect } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { Choices } from './Choices';
import { CONV_TEXT } from './conversation-text';
import type { SceneSettings } from './scene-settings';
import { turnOf, useSceneStore } from './scene-store';
import { useStoryDef, useStoryStore } from './story-store';
import { STORY_TEXT, storyText } from './story-text';

/**
 * The bottom panel of S31 (022 AC-16.1, REQ-18, REQ-19): the stage's header, context, "Tiếp theo" and "Nói chuyện với
 * {vai}" while a stage is awaited; "Đang đi tới {vai}…"; in a stage "Lượt {i}/{n}", the prompt, the hint and the 3
 * replies (each with its own "Nghe"); "Đã xong chặng …"; "Xem tổng kết" after stage 5; the unsaved line.
 */
export function StoryPanel({
  meta,
  script,
  settings,
  hasVoice,
  moving,
  building = false,
  onTalk,
  onListenOption,
  onReview,
}: {
  meta: StoryStageMeta;
  script: StoryStageScript;
  settings: SceneSettings;
  hasVoice: boolean;
  moving: boolean;
  /** The 3D room is still being built: the panel is not shown yet (V26-99 round 2), so nothing takes the focus. */
  building?: boolean;
  onTalk: () => void;
  onListenOption: (k: number, hanzi: string) => void;
  onReview: () => void;
}) {
  const phase = useStoryStore((s) => s.phase);
  const resumedAt = useStoryStore((s) => s.resumedAt);
  const notice = useStoryStore((s) => s.notice);
  const save = useStoryStore((s) => s.save);
  const progress = useStoryStore((s) => s.progress);
  const done = useStoryStore((s) => s.done);
  const cursor = useSceneStore((s) => s.cursor);
  const sceneScript = useSceneStore((s) => s.script);
  const def = useStoryDef();
  const T = storyText(def);
  const role = storyRole(def, meta.speaker).name;
  const meet = def.meetNames[meta.meet] ?? '';

  // AC-21.2: the focus on "Nói chuyện với {vai}" once a stage is over and the next one is awaited, on "Xem tổng kết"
  useEffect(() => {
    if (building) return;
    const sel =
      phase === 'finished'
        ? '.story-panel__review'
        : phase === 'await' && done.length > 0
          ? '.story-panel__talk'
          : null;
    if (sel) document.querySelector<HTMLButtonElement>(sel)?.focus({ preventScroll: true });
  }, [phase, done.length, building]);

  const head = (
    <p className="story-panel__head">
      <span>{T.stageHead(meta.n, meta.name)}</span>{' '}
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
        {resumedAt === meta.n && (
          <p className="story-panel__resume">{T.resume(meta.n, meta.name)}</p>
        )}
        {meta.n === 1 && done.length === 0 && progress?.completed && progress.best !== null && (
          <p className="story-panel__best">
            <Icon name="check" size={16} />
            {STORY_TEXT.doneBefore(progress.best)}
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
