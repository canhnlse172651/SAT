import { randomInt } from 'node:crypto';
import type { GameQuestion } from '@sat/shared';
import type { GameWord } from './vocabulary.port.js';

/** Questions issued at the start of a run (data-model §2): up to 144 (60 min of play). */
export const DECK_SIZE = 144;
/** Words sampled per run: enough variety, fast on a large level (NFR-10). */
export const SAMPLE_WORDS = 150;

/** A question as stored with the run: the client shape plus the word it asks. */
export type StoredQuestion = GameQuestion & { wordId: string };

type QuestionType = GameQuestion['type'];

const norm = (s: string) => s.trim().toLowerCase();

function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Two words with a Chữ Hán and a pinyin of their own (AC-3.3, case-insensitive), or null when the level has none. */
function distractors(word: GameWord, pool: readonly GameWord[]): [GameWord, GameWord] | null {
  const picked: GameWord[] = [];
  for (const w of shuffle(pool)) {
    const taken = [word, ...picked];
    if (taken.some((t) => t.hanzi === w.hanzi || norm(t.pinyin) === norm(w.pinyin))) continue;
    picked.push(w);
    if (picked.length === 2) return [picked[0] as GameWord, picked[1] as GameWord];
  }
  return null;
}

/**
 * The deck of a run (017 REQ-3): published words of the level only (the caller samples them, AC-3.1); three question
 * types, listening only with sound on and an audio file (AC-3.2, AC-3.5); 1 correct + 2 distractors in random order
 * (AC-3.3); no word asked twice before every word was asked once (AC-3.4). The deck is a content snapshot (AC-3.6).
 */
export function buildDeck(words: readonly GameWord[], sound: boolean): StoredQuestion[] {
  const deck: StoredQuestion[] = [];
  let round: GameWord[] = [];
  for (let guard = 0; deck.length < DECK_SIZE && guard < DECK_SIZE * 4; guard += 1) {
    if (round.length === 0) round = shuffle(words);
    const word = round.pop();
    if (!word) break;
    const others = distractors(word, words);
    if (!others) continue;
    const types: QuestionType[] = ['meaningToHanzi', 'hanziToPinyin'];
    if (sound && word.audioUrl) types.push('listenToHanzi');
    const type = types[randomInt(types.length)] ?? 'meaningToHanzi';
    const options = shuffle([word, ...others]);
    deck.push({
      i: deck.length,
      wordId: word.id,
      type,
      options: options.map((o) => ({ hanzi: o.hanzi, pinyin: o.pinyin })),
      correct: options.indexOf(word),
      word: {
        hanzi: word.hanzi,
        pinyin: word.pinyin,
        meaning: word.meaning,
        audioUrl: word.audioUrl,
      },
    });
  }
  return deck;
}

/** What the client receives: the full question (instant gate feedback offline). */
export const toGameQuestion = ({ wordId: _wordId, ...q }: StoredQuestion): GameQuestion => q;
