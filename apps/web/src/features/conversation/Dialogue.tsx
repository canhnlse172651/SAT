import type { ConvScript, ConvSituation } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import type { SceneSettings } from './scene-settings';
import { useSceneStore } from './scene-store';

/**
 * The dialogue column of S30 (022 AC-4.3, REQ-5, REQ-7, REQ-8): the context first, then every line shown so far in a
 * bubble — the other role on the left, the HV on the right — with pinyin / meaning by the toggles, "Xem nghĩa" when
 * meanings are off, and "Nghe" / "Nghe chậm" when the device has a Mandarin voice. Scrolls to the newest line.
 */
export function Dialogue({
  script,
  situation,
  settings,
  hasVoice,
  onListen,
}: {
  script: ConvScript;
  situation: ConvSituation;
  settings: SceneSettings;
  hasVoice: boolean;
  onListen: (line: number, rate: number) => void;
}) {
  const cursor = useSceneStore((s) => s.cursor);
  const opened = useSceneStore((s) => s.opened);
  const errors = useSceneStore((s) => s.speakErrors);
  const open = useSceneStore((s) => s.open);
  const end = useRef<HTMLLIElement>(null);
  useEffect(() => {
    // no sliding scroll under reduced motion (AC-13.6)
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    end.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [cursor]);

  return (
    <ol className="conv-dialogue" aria-label={situation.name}>
      <li className="conv-context">{script.context}</li>
      {script.lines.slice(0, cursor).map((line, i) => {
        const mine = line.speaker === 'you';
        const showMeaning = settings.meaning || opened.includes(i);
        return (
          <li key={i} className={mine ? 'conv-line conv-line--you' : 'conv-line conv-line--other'}>
            <p className="conv-line__who">
              {mine ? CONV_TEXT.you(situation.you) : situation.other.name}
            </p>
            <div className="conv-bubble">
              <HanziText serif={false} className="conv-bubble__han">
                {line.hanzi}
              </HanziText>
              {settings.pinyin && (
                <PinyinText className="conv-bubble__py">{line.pinyin}</PinyinText>
              )}
              {showMeaning && <p className="conv-bubble__vi">{line.meaning}</p>}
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
            {errors.includes(String(i)) && (
              <p className="conv-line__err">{CONV_TEXT.speakFailed}</p>
            )}
          </li>
        );
      })}
      <li ref={end} className="conv-dialogue__end" aria-hidden="true" />
    </ol>
  );
}
