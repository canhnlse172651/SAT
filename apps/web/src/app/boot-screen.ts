import { reloadedForChunkThisSession } from '../lib/load-with-retry';
import { SCREENS } from './screens';

/**
 * 019 NFR-1 (2026-12-10): screens whose files take seconds on a phone network start loading them at the very start of
 * the app when they are the address it was opened at (a reload, a link, the installed app). Each loader orders its own
 * downloads; the route and the page later await the same modules (no request twice).
 */
export const BOOT_LOADERS: Partial<Record<string, () => Promise<unknown>>> = {
  S26: async () => (await import('../features/village/village-boot')).startVillageBoot(),
};

export interface BootScreenOptions {
  /** Injected for tests. */
  loaders?: Partial<Record<string, () => Promise<unknown>>>;
  /** True after a chunk reload in this tab: the network is unreliable, the screen loads (and retries) its own files. */
  reloaded?: () => boolean;
}

/** Starts the boot loader of the screen at `pathname` (exact address, trailing slashes ignored), if it has one. */
export function startScreenAtBoot(pathname: string, options: BootScreenOptions = {}): void {
  const { loaders = BOOT_LOADERS, reloaded = reloadedForChunkThisSession } = options;
  const path = pathname.replace(/\/+$/, '') || '/';
  const screen = SCREENS.find((s) => s.path === path);
  const load = screen ? loaders[screen.id] : undefined;
  if (!load || reloaded()) return;
  load().catch(() => undefined);
}
