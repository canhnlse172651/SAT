import {
  type ConvStoryProgress,
  type ConvTopicId,
  convTopic,
  storyDef,
  storyLabel,
} from '@sat/shared';
import { todayCount, useProgressStore } from './progress-store';
import { useStoryStore } from './story-store';

/**
 * The progress label of a topic building on S26, its list item and 2D card, 0 again at 00:00 (owner 2026-11-27):
 * "Hôm nay {k}/{n}" — stages of a story topic learnt today (the restaurant since V26-60, the others as V26-61 switches
 * them) — or "Hôm nay {x}/3" — situations of a topic still played on S29 / S30 completed today. The callers subscribe
 * to `best` / the story progress, which every load / completion replaces together with `today`.
 */
export function topicBadge(
  topicId: string,
  _best: Record<string, number>,
  story?: ConvStoryProgress | null,
): string {
  const def = storyDef(topicId);
  if (def) {
    const p = useStoryStore.getState().progressByTopic[topicId as ConvTopicId];
    return storyLabel(p ?? (topicId === 'nha-hang' ? (story ?? null) : null), def);
  }
  const n = convTopic(topicId)?.situations.length ?? 0;
  return `Hôm nay ${todayCount(useProgressStore.getState().today, topicId)}/${n}`;
}
