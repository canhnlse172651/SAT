import type { AppPlatform } from '@sat/shared';
import { useMediaQuery } from '../../lib/use-media-query';

/** Opened from the installed app's icon (Chrome / Edge / Samsung: display-mode; iPhone / iPad: navigator.standalone). */
export const STANDALONE_QUERY = '(display-mode: standalone)';

const iosStandalone = () =>
  typeof navigator !== 'undefined' &&
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function isStandalone(): boolean {
  const list = typeof window.matchMedia === 'function' ? window.matchMedia(STANDALONE_QUERY) : null;
  return Boolean(list?.matches) || iosStandalone();
}

/** Re-renders when the window switches between browser tab and installed app (e.g. right after installing). */
export function useStandalone(): boolean {
  return useMediaQuery(STANDALONE_QUERY) || iosStandalone();
}

/** iPhone / iPod, or an iPad — new iPads report a Mac in the user agent but have a touch screen (spec §8). */
export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) return true;
  return /Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
}

/** Coarse platform family for the launch counts (025 NFR-8); never the user agent itself. */
export function platformFamily(): AppPlatform {
  if (isIos()) return 'ios';
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'mac';
  if (/Linux|CrOS/i.test(ua)) return 'linux';
  return 'other';
}
