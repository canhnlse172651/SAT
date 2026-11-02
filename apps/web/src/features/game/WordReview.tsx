import type { GameQuestion } from '@sat/shared';
import { AudioButton, HanziText, PinyinText } from '../../components';

export type ReviewWord = GameQuestion['word'];
export interface ReviewItem {
  word: ReviewWord;
  correct: boolean;
}

/** Each word once (a word asked twice is wrong when either answer was), wrong ones first, run order kept otherwise. */
function reviewOf(items: readonly ReviewItem[]): ReviewItem[] {
  const byWord = new Map<string, ReviewItem>();
  for (const item of items) {
    const key = `${item.word.hanzi}|${item.word.pinyin}`;
    const seen = byWord.get(key);
    byWord.set(key, { word: item.word, correct: (seen?.correct ?? true) && item.correct });
  }
  const all = [...byWord.values()];
  return [...all.filter((i) => !i.correct), ...all.filter((i) => i.correct)];
}

/**
 * "Ôn lại từ trong lượt" on the result panel (017 AC-6.6, AC-12.4): every word asked in the run once, the wrong ones
 * first with "Sai", each with Chữ Hán, pinyin, meaning and a listen button when the word has audio.
 */
export function WordReview({ items }: { items: readonly ReviewItem[] }) {
  const list = reviewOf(items);
  if (list.length === 0) return null;
  return (
    <section className="word-review" aria-labelledby="word-review-title">
      <h3 id="word-review-title" className="word-review__title">
        Ôn lại từ trong lượt
      </h3>
      <ul className="word-review__list">
        {list.map(({ word, correct }) => (
          <li key={`${word.hanzi}|${word.pinyin}`} className="word-review__item">
            {!correct && <span className="word-review__wrong">Sai</span>}
            <HanziText size="md">{word.hanzi}</HanziText>
            <PinyinText>{word.pinyin}</PinyinText>
            <span className="word-review__meaning">{word.meaning}</span>
            {word.audioUrl && <AudioButton src={word.audioUrl} label={`Nghe ${word.hanzi}`} />}
          </li>
        ))}
      </ul>
    </section>
  );
}
