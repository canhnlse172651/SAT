import { type ConvStoryProgress, convTopic, storyLabel } from '@sat/shared';
import { todayCount, useProgressStore } from './progress-store';

/**
 * The progress label of a topic building on S26, its list item and 2D card, 0 again at 00:00 (owner 2026-11-27):
 * "Hôm nay {x}/3" — situations of topics 2 – 8 completed today —, "Hôm nay {k}/5" — stages of the restaurant story
 * learnt today. The callers subscribe to `best`, which every load / completion replaces together with `today`.
 */
export function topicBadge(
  topicId: string,
  _best: Record<string, number>,
  story?: ConvStoryProgress | null,
): string {
  const topic = convTopic(topicId);
  if (topic?.story) return storyLabel(story ?? null);
  const n = topic?.situations.length ?? 0;
  return `Hôm nay ${todayCount(useProgressStore.getState().today, topicId)}/${n}`;
}
