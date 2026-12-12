import type { Material, Object3D, Texture, WebGLRenderer } from 'three';

/**
 * V26-99 P0 — shared helpers of the Giải trí 3D scenes (S24, S25, S27, S31, S32 and S23's allocations):
 * draw on demand, freeze what never moves, cheaper anti-aliasing on dense screens, and DOM writes only on change.
 */

/**
 * Idle "breathing" and decorative motion (incense smoke, swaying lanterns, beams, a plaque turning…) is drawn at about
 * 30 fps: on a 60 Hz screen every second frame. A little under 33.3 ms so the rAF jitter never skips two frames.
 */
export const DECOR_FRAME_MS = 30;
/** Shadows that only idle / decorative motion changes are redrawn at about 15 fps (a sway of a few cm). */
export const DECOR_SHADOW_MS = 63;

/**
 * P0-2: `root` and everything under it never moves again — its matrices are computed once and no longer every frame.
 * Visibility may still change. Never call it on an object a scene moves, turns or scales later.
 */
export function freezeStatic(root: Object3D): void {
  root.traverse((o) => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });
}

/**
 * P0-5: drawn with ≥ 2 device pixels per CSS pixel the edges are already fine — no multisampling. `maxRatio` = the pixel
 * ratio the scene caps its canvas at (a scene drawn at 1.5× keeps anti-aliasing on every screen).
 */
export function wantsAntialias(maxRatio = 2): boolean {
  if (typeof window === 'undefined') return true;
  return Math.min(window.devicePixelRatio || 1, maxRatio) < 2;
}

/** The pixel-ratio cap of S31 / S32 at `width` × `height` CSS px: at most ~2.4 M drawn pixels, at most 2×. */
export function cappedRatio(width: number, height: number): number {
  return Math.min(2, Math.max(1, Math.sqrt(2_400_000 / Math.max(1, width * height))));
}

/**
 * P0-6: writes an element's style / attribute only when the value changes (an overlay that follows the 3D scene never
 * touches the DOM while nothing moved). Keyed by element, so a re-mounted element starts fresh.
 */
export function createDomWriter() {
  const cache = new WeakMap<Element, Map<string, string>>();
  const changed = (el: Element, key: string, value: string): boolean => {
    let m = cache.get(el);
    if (!m) {
      m = new Map();
      cache.set(el, m);
    }
    if (m.get(key) === value) return false;
    m.set(key, value);
    return true;
  };
  return {
    /** `prop` is a CSS property (`transform`, `visibility`, `left`, `--arrow-angle`). */
    style(el: HTMLElement, prop: string, value: string): void {
      if (changed(el, prop, value)) el.style.setProperty(prop, value);
    },
    hidden(el: HTMLElement, hidden: boolean): void {
      if (changed(el, '[hidden]', hidden ? '1' : '0')) el.hidden = hidden;
    },
    data(el: HTMLElement, key: string, value: string): void {
      if (changed(el, `data-${key}`, value)) el.dataset[key] = value;
    },
  };
}

/**
 * V26-99 round 2: a build that gives the main thread back by time, not by step. Steps run back to back while the frame's
 * budget lasts (`budgetMs`, ~8 ms on a phone); once it is spent the build waits for the next frame to be painted, so a
 * slow device paints at least one frame per heavy step (`scheduler.yield()` continuations alone may run several steps in
 * one frame — frames of 100 – 250 ms on a slow phone). A hidden page (no animation frames) still goes on, by timer.
 */
export function createSlicer({
  budgetMs = 8,
  signal,
  aborted,
}: {
  budgetMs?: number;
  signal?: AbortSignal;
  /** The error thrown at a step once `signal` is aborted. */
  aborted: () => Error;
}): () => Promise<void> {
  let since = now();
  return async () => {
    if (now() - since >= budgetMs) {
      await afterPaint();
      since = now();
    }
    if (signal?.aborted) throw aborted();
  };
}

const now = () => (typeof performance === 'undefined' ? Date.now() : performance.now());

/** Resolves just after the next frame has been painted (or after 50 ms when no frame comes: hidden page, tests). */
export function afterPaint(): Promise<void> {
  return new Promise<void>((resolve) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(go, 50);
    if (typeof requestAnimationFrame !== 'function' || typeof MessageChannel === 'undefined')
      return;
    requestAnimationFrame(() => {
      // a message posted from rAF runs after this frame's paint
      const ch = new MessageChannel();
      ch.port1.onmessage = () => {
        ch.port1.close();
        go();
      };
      ch.port2.postMessage(null);
    });
  });
}

/** three's one DFG look-up texture of the standard (PBR) materials, once seen. */
let sharedLut: Texture | null = null;

/**
 * V26-99 round 2 (memory): three r186 keeps a single module-level DFG LUT texture for MeshStandardMaterial (the chibi
 * figures). Every renderer that drew one adds a "dispose" listener to it, and that listener keeps the whole renderer —
 * its context, programs and buffers — alive after `renderer.dispose()` (≈ 0,3 MB per visit of S31 / S32 / S27 / S24…).
 * Call this when a scene goes, before its materials are disposed: disposing the LUT removes every renderer's listener;
 * a renderer still drawing (the S26 map) uploads the small texture again on its next frame.
 */
export function releaseSharedLut(renderer: WebGLRenderer, root: Object3D): void {
  if (!sharedLut) {
    root.traverse((o) => {
      if (sharedLut) return;
      const mat = (o as { material?: Material | Material[] }).material;
      for (const m of Array.isArray(mat) ? mat : mat ? [mat] : []) {
        const props = renderer.properties.get(m) as { uniforms?: { dfgLUT?: { value?: unknown } } };
        const lut = props.uniforms?.dfgLUT?.value as Texture | null | undefined;
        if (lut && lut.isTexture) {
          sharedLut = lut;
          return;
        }
      }
    });
  }
  sharedLut?.dispose();
}
