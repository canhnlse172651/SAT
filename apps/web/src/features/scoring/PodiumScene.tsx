import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../lib/use-media-query';

let webgl: boolean | null = null;

/** WebGL available? Checked once; without it (old devices, tests) S09 keeps the plain cards. */
function canWebGL(): boolean {
  if (webgl !== null) return webgl;
  webgl = false;
  if (typeof window === 'undefined' || !('WebGLRenderingContext' in window)) return webgl;
  try {
    const probe = document.createElement('canvas');
    const ctx = probe.getContext('webgl2') ?? probe.getContext('webgl');
    webgl = ctx !== null;
    ctx?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

/**
 * The 3D stage above the S09 podium cards (V26-12): decorative (`aria-hidden`), three.js loaded only here and only
 * after the list is shown. Still frame when the user asks for less motion; nothing at all without WebGL.
 * `ranks` = the ranks in the columns 2nd–1st–3rd, null for an empty column.
 */
export function PodiumScene({ ranks }: { ranks: readonly (number | null)[] }) {
  const host = useRef<HTMLDivElement>(null);
  const still = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const key = ranks.map((r) => r ?? 0).join(',');

  useEffect(() => {
    const el = host.current;
    if (!el || failed) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const columns = key.split(',').map((r) => Number(r) || null);
    import('./podium-scene')
      .then((m) => {
        if (!gone) stop = m.mountPodium(el, columns, !still);
      })
      .catch(() => {
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
      stop?.();
    };
  }, [key, still, failed]);

  if (failed || !canWebGL()) return null;
  return <div ref={host} className="rk-scene" aria-hidden="true" />;
}
