import { type ConvStoryProgress, convTopic } from '@sat/shared';
import { todayCount, useProgressStore } from './progress-store';

/**
 * The progress label of a topic building on S26, its list item and 2D card: "Hôm nay {x}/{n}" — the topic's situations
 * completed today, 0 again at 00:00 (owner decision 2026-11-27; Nhà hàng too: its 5 situations). The callers subscribe
 * to `best`, which every load / completion replaces together with `today`; the story progress is no longer used.
 */
export function topicBadge(
  topicId: string,
  _best: Record<string, number>,
  _story?: ConvStoryProgress | null,
): string {
  const n = convTopic(topicId)?.situations.length ?? 0;
  return `Hôm nay ${todayCount(useProgressStore.getState().today, topicId)}/${n}`;
}
