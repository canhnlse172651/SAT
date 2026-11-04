import { randomInt } from 'node:crypto';
import { QUIZ_RULES, type QuizQuestionType } from '@sat/shared';
import type { QuizQuestionRow } from './quiz.model.js';
import type { GameWord } from './vocabulary.port.js';

/** Words sampled for a round: the 20 asked plus a pool for distractors (same level, AC-5.3). */
export const QUIZ_SAMPLE_WORDS = 150;

const norm = (s: string) => s.trim().toLowerCase();

function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Three other words whose Chữ Hán and pinyin differ from each other and from `word` (case-insensitive), or null. */
function distractors(word: GameWord, pool: readonly GameWord[]): GameWord[] | null {
  const picked: GameWord[] = [];
  for (const w of shuffle(pool)) {
    const taken = [word, ...picked];
    if (taken.some((t) => t.hanzi === w.hanzi || norm(t.pinyin) === norm(w.pinyin))) continue;
    picked.push(w);
    if (picked.length === QUIZ_RULES.options - 1) return picked;
  }
  return null;
}

/**
 * The 20 questions of a round (018 REQ-5): 20 different published words of the level (AC-5.1), each with one of the three
 * types — listening only with sound on and an audio file (AC-5.4) — and 4 options A – D in random order with distinct
 * Chữ Hán and pinyin (AC-5.3). A content snapshot (AC-5.6). Fewer than 20 buildable questions → null (not enough words).
 */
export function buildQuizDeck(
  words: readonly GameWord[],
  sound: boolean,
): QuizQuestionRow[] | null {
  const unique = words.filter((w, i) => words.findIndex((o) => o.id === w.id) === i);
  const deck: QuizQuestionRow[] = [];
  for (const word of shuffle(unique)) {
    if (deck.length === QUIZ_RULES.questions) break;
    const others = distractors(word, unique);
    if (!others) continue;
    const types: QuizQuestionType[] = ['meaningToHanzi', 'hanziToPinyin'];
    if (sound && word.audioUrl) types.push('listenToHanzi');
    const type = types[randomInt(types.length)] ?? 'meaningToHanzi';
    const options = shuffle([word, ...others]);
    deck.push({
      wordId: word.id,
      type,
      options: options.map((o) => (type === 'hanziToPinyin' ? o.pinyin : o.hanzi)),
      correct: options.indexOf(word),
      word: {
        hanzi: word.hanzi,
        pinyin: word.pinyin,
        meaning: word.meaning,
        audioUrl: word.audioUrl,
      },
      shownAt: null,
      pendingAudio: false,
      hidden: [],
      choice: null,
      answeredAt: null,
      result: null,
    });
  }
  return deck.length === QUIZ_RULES.questions ? deck : null;
}

/**
 * The question as it is put out: a listening question becomes "Nghĩa → Chữ Hán" of the same word when the HV's sound is
 * off now (AC-5.4) or the device could not load its audio (AC-5.5); the options (Chữ Hán) stay the same.
 */
export function withoutListening(q: QuizQuestionRow): QuizQuestionRow {
  return q.type === 'listenToHanzi' ? { ...q, type: 'meaningToHanzi' } : q;
}
