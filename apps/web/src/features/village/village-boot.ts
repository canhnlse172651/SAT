/**
 * 019 NFR-1 (2026-12-10): S26 opened at its address (a reload, a link, the installed app) — its work started before the
 * session, the router and React: the town's worker first (`town-worker-start.ts`: its script at high priority, then
 * evaluated while the rest downloads — its build is the longest step) and its job as soon as the palette module is in,
 * and the page's own chunk (the scene is built only once the page is mounted). The 3D scene with `three` is not
 * started here: the route loader starts it once the page chunk is in (`screen-pages.ts`) — on a phone network the
 * files share the bandwidth, and started together with the page it held the page (and the session) back for seconds.
 * The route loader and the page take the same modules and the same worker (the module cache, `takeTown`): nothing is
 * requested twice.
 */
import { startTownWorkerEarly } from './town-worker-start';

export async function startVillageBoot(): Promise<void> {
  void startTownWorkerEarly();
  void import('./VillagePage').catch(() => undefined);
  (await import('./town-prefetch')).prefetchTown();
}
