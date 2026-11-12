import { type ConvStoryProgress, convTopic, storyLabel } from '@sat/shared';
import { doneCount } from './progress-store';

/**
 * The progress label of a topic building on S26, its list item and 2D card (022 AC-2.2): "{x}/3" for topics 2 – 8, the
 * story state "Chưa học" / "Đang học {k}/5" / "Đã hoàn thành" for Nhà hàng (V26-55, AC-14.1).
 */
export function topicBadge(
  topicId: string,
  best: Record<string, number>,
  story: ConvStoryProgress | null,
): string {
  return convTopic(topicId)?.story ? storyLabel(story) : `${doneCount(best, topicId)}/3`;
}
