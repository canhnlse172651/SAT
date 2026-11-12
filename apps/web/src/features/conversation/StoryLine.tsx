import type { Zh } from '@sat/shared';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import type { SceneSettings } from './scene-settings';

/**
 * One line of the restaurant story — in the speech bubble (AC-17.1) and in "Lịch sử hội thoại" (AC-17.4): who speaks,
 * the Hanzi, pinyin / meaning by the toggles, "Nghe" / "Nghe chậm" with a Mandarin voice, "Xem nghĩa" when meanings are
 * off, and the read error of AC-8.6.
 */
export function StoryLine({
  who,
  zh,
  settings,
  opened,
  hasVoice,
  failed,
  onListen,
  onOpen,
}: {
  who: string;
  zh: Zh;
  settings: SceneSettings;
  opened: boolean;
  hasVoice: boolean;
  failed: boolean;
  onListen: (rate: number) => void;
  onOpen: () => void;
}) {
  const meaning = settings.meaning || opened;
  return (
    <>
      <p className="story-line__who">{who}</p>
      <HanziText serif={false} className="story-line__han">
        {zh.hanzi}
      </HanziText>
      {settings.pinyin && <PinyinText className="story-line__py">{zh.pinyin}</PinyinText>}
      {meaning && <p className="story-line__vi">{zh.meaning}</p>}
      {(hasVoice || !meaning) && (
        <div className="story-line__tools">
          {hasVoice && (
            <>
              <Button size="sm" variant="ghost" onClick={() => onListen(1)}>
                <Icon name="audio" size={16} />
                {CONV_TEXT.listen}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onListen(0.6)}>
                <Icon name="audio" size={16} />
                {CONV_TEXT.listenSlow}
              </Button>
            </>
          )}
          {!meaning && (
            <Button size="sm" variant="ghost" onClick={onOpen}>
              {CONV_TEXT.showMeaning}
            </Button>
          )}
        </div>
      )}
      {failed && <p className="story-line__err">{CONV_TEXT.speakFailed}</p>}
    </>
  );
}
