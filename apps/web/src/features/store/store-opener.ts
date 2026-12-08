import type { NavigateFunction } from 'react-router';
import { SCREENS } from '../../app/screens';
import { pageLoadedByChunkReload } from '../../lib/load-with-retry';
import { STORE_PATH } from './store-path';

// 019 AC-3.2 / AC-7.4: S22 is replaced by the S26 map — a Store opened directly goes back there
const GAME_PATH = SCREENS.find((s) => s.id === 'S26')?.path ?? '/giai-tri';

/** The `data-store-opener` of the button that opened S24 (NFR-14: focus goes back to it after "Quay lại"). */
let opener: string | null = null;

/** Called by every way into S24 (cart icon, S22, "Kết thúc lượt", 011 "Đến Cửa hàng"), with that button's opener id. */
export function rememberStoreOpener(id: string): void {
  opener = id;
}

/** 017 AC-17.3: every entry opens the same full-window S24. */
export function openStore(navigate: NavigateFunction, id: string): void {
  rememberStoreOpener(id);
  void navigate(STORE_PATH);
}

/**
 * 017 AC-17.4: "Quay lại" goes back to the HV screen that opened the Store (S10 with the modal open comes back through
 * its `?hop=nhan-vat` entry), or to S26 "Giải trí" (019, was S22) when S24 was opened directly (`key` "default" = first entry of this app)
 * or when this page is the reload S24 started itself because its 3D part could not be fetched (AC-21.9: the browser
 * history still holds the screen before, but the HV did not come from it in this page).
 * Then the opener gets the focus once it is on screen again (NFR-14), checked for up to 3 s while the page loads.
 */
export function leaveStore(navigate: NavigateFunction, locationKey: string): void {
  const id = opener;
  opener = null;
  if (locationKey === 'default' || (!id && pageLoadedByChunkReload()))
    void navigate(GAME_PATH, { replace: true });
  else void navigate(-1);
  if (!id) return;
  const until = Date.now() + 3000;
  const tick = () => {
    const el = document.querySelector<HTMLElement>(`[data-store-opener="${id}"]`);
    if (el && el.isConnected && !el.closest('[data-screen="S24"]')) {
      // a dialog that has just opened (011 modal) may move the focus on mount: focus after it
      requestAnimationFrame(() => el.focus());
      return;
    }
    if (Date.now() < until) window.setTimeout(tick, 50);
  };
  window.setTimeout(tick, 0);
}
