import { Color, type WebGLRenderer } from 'three';

/**
 * V26-99 P3-1 — a lost WebGL context (an iPhone switching apps, a GPU reset, too many contexts) is waited out instead of
 * ending the screen. three's `WebGLRenderer` already re-creates its GL state on `webglcontextrestored` and uploads the
 * scene's geometries, textures and shadow maps again on the next draw — the scene graph (positions, poses, the camera,
 * the screen's state) is never lost, so a scene only has to draw again. Only the clear colour lives in three's
 * re-created GL helpers: it is put back here. The screen's 3D error is shown only when the
 * context did not come back within `CONTEXT_RESTORE_MS`.
 */

/** How long a lost context may stay away before the screen shows "Không tải được hình 3D". */
export const CONTEXT_RESTORE_MS = 3000;

export interface ContextGuardHooks {
  /** The context is gone: nothing can be drawn (a run pauses here). */
  lost?: () => void;
  /** The context is back: three has re-created its GL state — mark the scene dirty and draw it again. */
  restored: () => void;
  /** Not back within the wait: the screen shows its 3D error (`reason="contextLost"`). */
  failed: () => void;
}

/**
 * Listens on the renderer's canvas for the context's loss and return. `preventDefault()` on the loss is what lets the
 * browser restore it. Returns the clean-up (call it before `renderer.forceContextLoss()` on unmount, so the forced loss
 * is not taken for a real one).
 */
export function guardContext(
  renderer: WebGLRenderer,
  hooks: ContextGuardHooks,
  waitMs: number = CONTEXT_RESTORE_MS,
): () => void {
  const canvas = renderer.domElement;
  const clear = new Color();
  let clearAlpha = 1;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let gone = false;
  let failed = false;
  const onLost = (e: Event) => {
    e.preventDefault();
    if (gone || failed) return;
    gone = true;
    renderer.getClearColor(clear);
    clearAlpha = renderer.getClearAlpha();
    canvas.dataset['context'] = 'lost';
    hooks.lost?.();
    timer = setTimeout(() => {
      timer = null;
      failed = true;
      canvas.dataset['context'] = 'failed';
      hooks.failed();
    }, waitMs);
  };
  const onRestored = () => {
    if (!gone || failed) return;
    gone = false;
    if (timer !== null) clearTimeout(timer);
    timer = null;
    // three's restore makes a new background helper (black, opaque): the scene's own clear colour again
    renderer.setClearColor(clear, clearAlpha);
    canvas.dataset['context'] = 'restored';
    hooks.restored();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  return () => {
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
}
