let webgl: boolean | null = null;

/** WebGL available? Checked once; without it S09 has no stage (008 AC-7.13) and S10 no 3D preview (011 AC-17.9). */
export function canWebGL(): boolean {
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
