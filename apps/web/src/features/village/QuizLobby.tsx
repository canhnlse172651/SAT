import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button, Switch } from '../../components';
import { useQuizStore } from '../quiz/quiz-store';
import { QUIZ_PATH, VILLAGE_TEXT } from './village-items';

/**
 * The "AI là triệu phú" part of S27 (019 REQ-10): "Cài đặt" holds only S25's "Âm thanh" (AC-10.1); a round in progress
 * shows "Bạn có một lượt đang chơi dở." (AC-10.3). "Vào chơi" opens S25, which itself starts at rules step 1 or reopens
 * the round where it is (018 AC-1.2, AC-11.4 — AC-10.2, AC-10.4).
 */
export function QuizLobby({ ready }: { ready: boolean }) {
  const navigate = useNavigate();
  const playing = useQuizStore((s) => s.playing);
  const sound = useQuizStore((s) => s.sound);
  const setSound = useQuizStore((s) => s.setSound);
  const loadPlaying = useQuizStore((s) => s.loadPlaying);
  useEffect(() => {
    void loadPlaying();
  }, [loadPlaying]);
  return (
    <>
      {playing && <p className="lobby__playing">{VILLAGE_TEXT.quizOpen}</p>}
      <fieldset className="lobby__settings">
        <legend>{VILLAGE_TEXT.settings}</legend>
        <Switch label={VILLAGE_TEXT.sound} checked={sound} onChange={setSound} />
      </fieldset>
      <Button
        size="lg"
        className="lobby__play"
        disabled={!ready}
        onClick={() => void navigate(QUIZ_PATH)}
      >
        {VILLAGE_TEXT.play}
      </Button>
    </>
  );
}
