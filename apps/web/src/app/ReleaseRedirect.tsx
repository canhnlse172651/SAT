import { generatePath, Navigate, useParams } from 'react-router';
import type { Screen } from './screens';

/** D-REL-1: an unreleased screen's address opens its fallback screen, keeping the path parameters both share. */
export function ReleaseRedirect({ to }: { to: Screen }) {
  const params = useParams();
  return <Navigate replace to={generatePath(to.path, params)} />;
}
