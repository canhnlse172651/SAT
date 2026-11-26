import type { ConvTopic, Zh } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import { doneCount, useProgressStore } from './progress-store';
import type { SceneSettings } from './scene-settings';
import { hvLine, useVisitStore } from './visit-store';

/**
 * The dialogue column of S30 since V26-58 (022 AC-3.2, AC-4.3, AC-25.1 – AC-25.4, REQ-7, REQ-8): the topic's head
 * (names, description, "Đã hoàn thành {x}/3 tình huống"), the common context, then every step shown so far — lines of
 * the other side on the left with their role, the HV's lines on the right, each branch's context right before its
 * first line and "Đã xong tình huống …" after its last —, pinyin / meaning by the toggles, "Xem nghĩa", "Nghe" /
 * "Nghe chậm" on every line. Scrolls to the newest step; everything of the visit stays scrollable.
 */
export function VisitDialogue({
  topic,
  settings,
  hasVoice,
  onListen,
}: {
  topic: ConvTopic;
  settings: SceneSettings;
  hasVoice: boolean;
  onListen: (step: number, rate: number) => void;
}) {
  const steps = useVisitStore((s) => s.steps);
  const said = useVisitStore((s) => s.said);
  const cursor = useVisitStore((s) => s.cursor);
  const done = useVisitStore((s) => s.done);
  const opened = useVisitStore((s) => s.opened);
  const errors = useVisitStore((s) => s.speakErrors);
  const open = useVisitStore((s) => s.open);
  const best = useProgressStore((s) => s.best);
  const end = useRef<HTMLLIElement>(null);
  useEffect(() => {
    // no sliding scroll under reduced motion (AC-13.6)
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    end.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [cursor]);

  const line = (i: number, z: Zh, who: string, mine: boolean) => {
    const showMeaning = settings.meaning || opened.includes(i);
    return (
      <li key={i} className={mine ? 'conv-line conv-line--you' : 'conv-line conv-line--other'}>
        <p className="conv-line__who">{who}</p>
        <div className="conv-bubble">
          <HanziText serif={false} className="conv-bubble__han">
            {z.hanzi}
          </HanziText>
          {settings.pinyin && <PinyinText className="conv-bubble__py">{z.pinyin}</PinyinText>}
          {showMeaning && <p className="conv-bubble__vi">{z.meaning}</p>}
        </div>
        <div className="conv-line__tools">
          {hasVoice && (
            <>
              <Button size="sm" variant="ghost" onClick={() => onListen(i, 1)}>
                <Icon name="audio" size={16} />
                {CONV_TEXT.listen}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onListen(i, 0.6)}>
                <Icon name="audio" size={16} />
                {CONV_TEXT.listenSlow}
              </Button>
            </>
          )}
          {!settings.meaning && !opened.includes(i) && (
            <Button size="sm" variant="ghost" onClick={() => open(i)}>
              {CONV_TEXT.showMeaning}
            </Button>
          )}
        </div>
        {errors.includes(String(i)) && <p className="conv-line__err">{CONV_TEXT.speakFailed}</p>}
      </li>
    );
  };

  return (
    <ol className="conv-dialogue" aria-label={topic.name}>
      <li className="conv-head">
        <p className="conv-head__name">{topic.name}</p>
        <p className="conv-head__zh">
          <HanziText serif={false} className="conv-zh">
            {topic.hanzi}
          </HanziText>{' '}
          <PinyinText className="conv-py">{topic.pinyin}</PinyinText>
        </p>
        <p className="conv-head__desc">{topic.description}</p>
        <p className="conv-head__done">{CONV_TEXT.done(doneCount(best, topic.id))}</p>
      </li>
      {steps.slice(0, cursor).map((s, i) => {
        if (s.kind === 'context')
          return (
            <li
              key={i}
              className={s.branch === null ? 'conv-context' : 'conv-context conv-context--branch'}
            >
              {s.text}
            </li>
          );
        if (s.kind === 'say') return line(i, s.z, s.role.name, false);
        if (s.kind === 'done') {
          const k = done.find((d) => d.k === s.branch)?.mistakes ?? 0;
          return (
            <li key={i} className="conv-donemark">
              <Icon name="check" size={16} />
              {CONV_TEXT.branchDone(topic.situations[s.branch]?.name ?? '', k)}
            </li>
          );
        }
        const z = hvLine(s, said[i]);
        if (!z || (s.kind !== 'turn' && s.kind !== 'choose')) return null;
        return line(i, z, CONV_TEXT.you(s.you), true);
      })}
      <li ref={end} className="conv-dialogue__end" aria-hidden="true" />
    </ol>
  );
}
