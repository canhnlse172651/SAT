import { convTopic, storyDef } from '@sat/shared';
import { useEffect } from 'react';
import { Navigate, useLocation, useParams } from 'react-router';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { topicPath } from './conversation-text';
import { logEvent } from './events';
import { StoryPage } from './StoryPage';
import { RESTAURANT_PATH } from './story-text';

/**
 * The S29 address of a topic (022 V26-63, REQ-27): every topic is a 3D story, played on S31 at this address — the
 * restaurant keeps its own address (AC-14.2). A topic not in the catalogue is A05 (AC-1.5).
 */
export function TopicStoryPage() {
  const { topic: topicId = '' } = useParams();
  const { state } = useLocation();
  const topic = convTopic(topicId);
  const restaurant = topic?.id === 'nha-hang';
  useEffect(() => {
    // the restaurant's old S29 link forwards to its S31 (AC-14.2); its S31 logs the opening itself
    if (restaurant) void logEvent({ type: 'redirect', situationId: 'nha-hang' });
  }, [restaurant]);
  if (restaurant) return <Navigate to={RESTAURANT_PATH} replace state={state} />;
  if (!topic || !storyDef(topic.id)) return <NotFoundPage />;
  return <StoryPage key={topic.id} topic={topic.id} />;
}

/**
 * An old S30 link of a situation (022 AC-14.2, AC-27.2, AC-27.6): forwarded to its topic's S31 story with one redirect
 * log; the restaurant's old links 1 – 3 open its S31. A topic or situation not in the catalogue is A05 (AC-1.5).
 */
export function SituationRedirect() {
  const { topic: topicId = '', situation: k = '' } = useParams();
  const { state } = useLocation();
  const topic = convTopic(topicId);
  const situation = topic?.situations.find((s) => String(s.k) === k);
  const oldRestaurant = topic?.id === 'nha-hang' && ['1', '2', '3'].includes(k);
  const to = oldRestaurant
    ? RESTAURANT_PATH
    : topic && situation && storyDef(topic.id)
      ? topicPath(topic.id)
      : null;
  const subject = oldRestaurant ? 'nha-hang' : (situation?.id ?? null);
  useEffect(() => {
    if (to && subject) void logEvent({ type: 'redirect', situationId: subject });
  }, [to, subject]);
  if (!to) return <NotFoundPage />;
  return <Navigate to={to} replace state={state} />;
}
