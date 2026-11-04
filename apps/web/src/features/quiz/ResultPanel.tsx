import { QUIZ_MESSAGES, formatNumber } from '@sat/shared';
import type { ReactNode } from 'react';
import { Button } from '../../components';
import { playAudio } from '../game/audio';
import { useQuizStore } from './quiz-store';
import { usePanelFocus } from './use-panel-focus';

const xu = (n: number) => `${formatNumber(n)} xu`;

/**
 * "Kết quả" (018 REQ-10, AC-11.6): won or lost with the xu change and the balance, "Ôn lại từ trong lượt" (wrong words
 * first), "Chơi lại" (straight to the bet) and "Về Trò chơi".
 */
export function ResultPanel({ onHome, tools }: { onHome: () => void; tools: ReactNode }) {
  const round = useQuizStore((s) => s.round);
  const sound = useQuizStore((s) => s.sound);
  const playAgain = useQuizStore((s) => s.playAgain);
  const heading = usePanelFocus<HTMLHeadingElement>(`result-${round?.roundId}`);
  if (!round?.result) return null;
  const won = round.status === 'won';

  return (
    <div className="quiz-panel quiz-result">
      <div className="quiz-panel__body">
        <div className="quiz-panel__top">
          <h2 ref={heading} tabIndex={-1} className="quiz-panel__title">
            {won ? 'Bạn đã thắng!' : 'Bạn đã thua'}
          </h2>
          {tools}
        </div>
        {round.endedAway && <p className="quiz-note">{QUIZ_MESSAGES.endedAway}</p>}
        {won ? (
          <ul className="quiz-result__lines">
            <li>Đúng {round.right}/20 câu</li>
            <li>Cược: {xu(round.bet)}</li>
            <li>
              Nhận: {xu(round.result.payout)} (lãi {xu(round.result.payout - round.bet)})
            </li>
            <li>Số dư mới: {xu(round.balance)}</li>
          </ul>
        ) : (
          <ul className="quiz-result__lines">
            <li>
              Dừng ở câu {round.i + 1}/20 · Đúng {round.right} câu
            </li>
            <li>Mất: {xu(round.bet)}</li>
            <li>Số dư: {xu(round.balance)}</li>
          </ul>
        )}
        <section aria-labelledby="quiz-review" className="quiz-review">
          <h3 id="quiz-review" className="quiz-review__title">
            Ôn lại từ trong lượt
          </h3>
          <ul>
            {round.result.review.map((w) => (
              <li key={`${w.hanzi}-${w.pinyin}`} className="quiz-review__row">
                {w.wrong && <span className="quiz-chip quiz-chip--wrong">Sai</span>}
                {w.skipped && <span className="quiz-chip">{QUIZ_MESSAGES.skipped}</span>}
                <span lang="zh-Hans" className="quiz-han">
                  {w.hanzi}
                </span>
                <span lang="zh-Latn-pinyin" className="quiz-pinyin">
                  {w.pinyin}
                </span>
                <span>{w.meaning}</span>
                {w.audioUrl && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Nghe ${w.hanzi}`}
                    title={sound ? undefined : 'Bật âm thanh để nghe'}
                    disabled={!sound}
                    onClick={() => w.audioUrl && void playAudio(w.audioUrl)}
                  >
                    Nghe
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="quiz-panel__foot">
        <Button variant="outline" onClick={onHome}>
          Về Trò chơi
        </Button>
        <span className="quiz-panel__gap" />
        <Button onClick={playAgain}>Chơi lại</Button>
      </div>
    </div>
  );
}
