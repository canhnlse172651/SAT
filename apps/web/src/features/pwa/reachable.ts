import { apiRequest } from '../../lib/api-client';

/** Whether SAT's server answers right now (health probe, never cached by the browser or the service worker). */
export async function serverReachable(): Promise<boolean> {
  try {
    await apiRequest('/health', { cache: 'no-store', handleUnauthorized: false });
    return true;
  } catch {
    return false;
  }
}
