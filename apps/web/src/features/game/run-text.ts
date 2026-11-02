import type { ActiveQuestion } from './engine/engine';

/** AC-3.2: the banner of each question type (a listening question swapped by AC-5.6 reads as a meaning one). */
export function bannerText(q: ActiveQuestion): string {
  if (q.q.type === 'hanziToPinyin') return `${q.q.word.hanzi} · Chọn pinyin đúng`;
  if (q.q.type === 'listenToHanzi' && q.variant === 'listen') return 'Nghe và chọn chữ Hán';
  return `Chọn chữ Hán của: ${q.q.word.meaning}`;
}
