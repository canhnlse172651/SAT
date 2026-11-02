/** AC-5.6: a listening question whose audio is not ready within this time becomes a meaning question. */
const LOAD_TIMEOUT_MS = 2000;

let player: HTMLAudioElement | null = null;

/**
 * One audio element for the whole run, primed on the "Chơi" tap so mobile browsers allow playing it later (017 AC-5.5).
 * Call from the click handler.
 */
export function primeAudio(): void {
  if (typeof Audio === 'undefined') return;
  player ??= new Audio();
  player.muted = true;
  void player.play().catch(() => undefined);
  player.pause();
  player.muted = false;
}

/** Fetches the next listening word ahead of its banner (AC-5.5). */
export function preloadAudio(url: string): void {
  if (typeof Audio === 'undefined') return;
  const probe = new Audio();
  probe.preload = 'auto';
  probe.src = url;
}

/**
 * Plays `url` once; resolves false when it is not playable within 2 s or the browser refuses to play (the caller then
 * asks the word by meaning, AC-5.6).
 */
export function playAudio(url: string): Promise<boolean> {
  if (typeof Audio === 'undefined') return Promise.resolve(false);
  const el = (player ??= new Audio());
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      el.removeEventListener('canplaythrough', ready);
      el.removeEventListener('error', failed);
      resolve(ok);
    };
    const ready = () => {
      el.play().then(
        () => finish(true),
        () => finish(false),
      );
    };
    const failed = () => finish(false);
    const timer = setTimeout(() => finish(false), LOAD_TIMEOUT_MS);
    el.addEventListener('canplaythrough', ready, { once: true });
    el.addEventListener('error', failed, { once: true });
    el.src = url;
    el.load();
  });
}

export function stopAudio(): void {
  player?.pause();
}
