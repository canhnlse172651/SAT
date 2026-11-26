import { convTopic } from '@sat/shared';
import { Navigate, useLocation, useParams } from 'react-router';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { topicPath } from './conversation-text';
import { RESTAURANT_PATH } from './story-text';

/**
 * S29 since V26-58 — never shown: an old link to one situation (`/giai-tri/giao-tiep/<topic>/<k>`) opens S30 of its
 * topic from the greeting, not that branch (AC-3.4); the restaurant's old links open S31 (AC-14.2); an unknown topic or
 * situation shows A05 (AC-1.5).
 */
export function LegacyLink() {
  const { topic: topicId = '', situation = '' } = useParams();
  const location = useLocation();
  const topic = convTopic(topicId);
  if (topic?.story) return <Navigate to={RESTAURANT_PATH} replace state={location.state} />;
  if (!topic || !topic.situations.some((s) => String(s.k) === situation)) return <NotFoundPage />;
  return <Navigate to={topicPath(topic.id)} replace state={{ source: 'legacy' }} />;
}
