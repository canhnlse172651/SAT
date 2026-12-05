import type { ClientEvent, Scene3DFailure } from '@sat/shared';
import { apiRequest } from './api-client';

/** Browser families, most specific first (Edge / Samsung / Opera carry "Chrome", Chrome on iOS carries "Safari"). */
const BROWSERS: [name: string, pattern: RegExp][] = [
  ['Edge', /\bEdg(?:e|A|iOS)?\/(\d+)/],
  ['Samsung', /\bSamsungBrowser\/(\d+)/],
  ['Opera', /\b(?:OPR|OPT)\/(\d+)/],
  ['Firefox', /\b(?:Firefox|FxiOS)\/(\d+)/],
  ['Chrome', /\b(?:Chrome|CriOS)\/(\d+)/],
  ['Safari', /\bVersion\/(\d+)[.\d]* (?:Mobile\/\S+ )?Safari\//],
];

const SYSTEMS: [name: string, pattern: RegExp][] = [
  ['iOS', /\b(?:iPhone|iPad|iPod)\b/],
  ['Android', /\bAndroid\b/],
  ['Windows', /\bWindows\b/],
  ['macOS', /\bMacintosh\b/],
  ['ChromeOS', /\bCrOS\b/],
  ['Linux', /\bLinux\b/],
];

/**
 * V26-99 P3-3: "browser OS major" (e.g. "Safari iOS 17", "Chrome Android 131") — the family only, never the full user
 * agent (no device model, no build numbers). Unknown → "Other".
 */
export function shortUserAgent(ua: string): string {
  const browser = BROWSERS.map(([name, re]) => [name, re.exec(ua)?.[1]] as const).find(
    ([, major]) => major !== undefined,
  );
  if (!browser) return 'Other';
  const os = SYSTEMS.find(([, re]) => re.test(ua))?.[0] ?? 'Other';
  return `${browser[0]} ${os} ${browser[1]}`;
}

export interface DeviceClass {
  dpr: number;
  width: number;
  height: number;
  coarse: boolean;
  ua: string;
}

function currentDevice(): DeviceClass {
  return {
    dpr: window.devicePixelRatio || 1,
    width: window.innerWidth,
    height: window.innerHeight,
    coarse: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches,
    ua: navigator.userAgent,
  };
}

/** The report of a "Không tải được hình 3D" screen: which screen, why, and the device class (no PII). */
export function scene3dErrorEvent(
  screen: string,
  reason: Scene3DFailure,
  device: DeviceClass = currentDevice(),
): ClientEvent {
  const size = (n: number) => Math.max(0, Math.min(20_000, Math.round(n)));
  return {
    kind: 'scene3dError',
    screen,
    reason,
    dpr: Math.min(10, Math.max(0.1, Math.round(device.dpr * 1000) / 1000)),
    width: size(device.width),
    height: size(device.height),
    coarse: device.coarse,
    ua: shortUserAgent(device.ua),
  };
}

/** Sends a client event (`POST /api/client-events`); never throws and never signs the user out. */
export async function reportClientEvent(event: ClientEvent): Promise<void> {
  try {
    await apiRequest('/client-events', {
      method: 'POST',
      body: JSON.stringify(event),
      keepalive: true,
      handleUnauthorized: false,
    });
  } catch {
    // a report that does not arrive is only a missing count
  }
}
