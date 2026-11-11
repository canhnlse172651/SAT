import { apiRequest } from '../../lib/api-client';

export type ConvEvent = {
  type: 'start' | 'leave' | 'noVoice' | 'speakError' | 'saveRetry';
  situationId: string;
  turn?: number;
  attempts?: number;
  platform?: string;
};

/** NFR-10: client events logged by the server with ids only; a failed log never disturbs the HV. */
export async function logEvent(event: ConvEvent): Promise<void> {
  try {
    await apiRequest('/conversation/events', {
      method: 'POST',
      body: JSON.stringify(event),
      handleUnauthorized: false,
    });
  } catch {
    // best effort
  }
}

/** "iOS Safari", "Android Chrome", "Windows Edge"… — the OS / browser family of NFR-10, nothing more. */
export function platformName(): string {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const os = /iPhone|iPad|iPod/.test(ua)
    ? 'iOS'
    : /Android/.test(ua)
      ? 'Android'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : 'Other';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Firefox\//.test(ua)
      ? 'Firefox'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Other';
  return `${os} ${browser}`;
}
