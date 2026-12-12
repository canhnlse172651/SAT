import type { AppEvent } from '@sat/shared';
import { apiRequest } from '../../lib/api-client';
import { APP_VERSION } from './version';
import { platformFamily } from './standalone';

type EventBody = AppEvent extends infer E
  ? E extends AppEvent
    ? Omit<E, 'platform' | 'version'>
    : never
  : never;

/** Counts for 025 NFR-8 (launch mode, install outcomes, iOS guide). Best effort: a failure never reaches the user. */
export function reportAppEvent(event: EventBody): void {
  const body = { ...event, platform: platformFamily(), version: APP_VERSION };
  apiRequest('/app-events', {
    method: 'POST',
    body: JSON.stringify(body),
    handleUnauthorized: false,
  }).catch(() => undefined);
}
