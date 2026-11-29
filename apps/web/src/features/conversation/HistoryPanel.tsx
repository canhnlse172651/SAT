import { useEffect, useRef } from 'react';
import { Button, HanziText, PinyinText } from '../../components';
import type { SceneSettings } from './scene-settings';
import { StoryLine } from './StoryLine';
import { useStoryDef, useStoryStore } from './story-store';
import { STORY_TEXT, speakerName, storyText } from './story-text';

/**
 * "Lịch sử hội thoại" (022 AC-17.4): over the scene, never over the top bar or the bottom panel — every stage title,
 * context, line and interlude line of this run in order (the HV's lines are the right replies, "Bạn"), scrolled to the
 * newest, new lines added as they come; "Đóng" or Esc closes it.
 */
export function HistoryPanel({
  settings,
  hasVoice,
  failed,
  onListen,
  onClose,
}: {
  settings: SceneSettings;
  hasVoice: boolean;
  failed: readonly string[];
  onListen: (text: string, rate: number, key: string) => void;
  onClose: () => void;
}) {
  const def = useStoryDef();
  const T = storyText(def);
  const history = useStoryStore((s) => s.history);
  const opened = useStoryStore((s) => s.opened);
  const open = useStoryStore((s) => s.open);
  const title = useRef<HTMLHeadingElement>(null);
  const end = useRef<HTMLLIElement>(null);

  useEffect(() => {
    title.current?.focus();
  }, []);
  useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    end.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [history.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('[role="dialog"], [role="alertdialog"]'))
        return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <section className="story-history" aria-labelledby="story-history-title">
      <header className="story-history__bar">
        <h2 id="story-history-title" ref={title} tabIndex={-1} className="story-history__title">
          {STORY_TEXT.history}
        </h2>
        <Button variant="outline" size="sm" onClick={onClose}>
          {STORY_TEXT.close}
        </Button>
      </header>
      <ol className="story-history__list">
        {history.map((h) => {
          if (h.kind === 'title') {
            const s = def.stages[h.stage - 1];
            return (
              <li key={h.id} className="story-history__stage">
                {T.stageHead(h.stage, s?.name ?? '')}{' '}
                <HanziText serif={false}>{s?.hanzi ?? ''}</HanziText>{' '}
                <PinyinText>{s?.pinyin ?? ''}</PinyinText>
              </li>
            );
          }
          if (h.kind === 'context')
            return (
              <li key={h.id} className="story-history__context">
                {h.text}
              </li>
            );
          return (
            <li
              key={h.id}
              className={`story-history__line story-history__line--${h.who === 'you' ? 'you' : 'other'}`}
            >
              <StoryLine
                who={speakerName(h.who, def)}
                zh={h.zh}
                settings={settings}
                opened={opened.includes(h.id)}
                hasVoice={hasVoice}
                failed={failed.includes(h.id)}
                onListen={(rate) => onListen(h.zh.hanzi, rate, h.id)}
                onOpen={() => open(h.id)}
              />
            </li>
          );
        })}
        <li ref={end} aria-hidden="true" className="story-history__end" />
      </ol>
    </section>
  );
}
