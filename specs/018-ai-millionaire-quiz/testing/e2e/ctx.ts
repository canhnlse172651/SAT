// QA helpers for V26-99 cases (TC-090, TC-092, TC-132 – TC-135): WebGL context loss / restore on the studio canvas,
// recording of POST /api/client-events, counting 3D chunk requests and page loads. Not a test file.
import type { Page, Request } from '@playwright/test';

/** `ext.loseContext()` on the canvas of "Trường quay"; the extension is kept on window for `restoreStudio`. */
export async function loseStudio(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const c = document.querySelector('section[aria-label="Trường quay"] canvas') as HTMLCanvasElement | null;
    if (!c) return false;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) return false;
    (window as unknown as { __qaExt: unknown }).__qaExt = ext;
    ext.loseContext();
    return true;
  });
}
export async function restoreStudio(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const ext = (window as unknown as { __qaExt?: { restoreContext(): void } }).__qaExt;
    if (!ext) return false;
    ext.restoreContext();
    return true;
  });
}
export interface ClientEventRec {
  at: number;
  body: Record<string, unknown>;
}
/** Records every POST /api/client-events of the page (time + parsed body). */
export function recordClientEvents(page: Page): ClientEventRec[] {
  const out: ClientEventRec[] = [];
  page.on('request', (r: Request) => {
    if (r.method() === 'POST' && r.url().includes('/api/client-events')) {
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(r.postData() ?? '{}');
      } catch {
        /* not JSON */
      }
      out.push({ at: Date.now(), body });
    }
  });
  return out;
}
/** Is the studio canvas painted (not blank)? Reads one frame through a 2D copy. */
export async function studioPainted(page: Page): Promise<{ w: number; h: number; distinct: number }> {
  return page.evaluate(() => {
    const c = document.querySelector('section[aria-label="Trường quay"] canvas') as HTMLCanvasElement | null;
    if (!c) return { w: 0, h: 0, distinct: 0 };
    const t = document.createElement('canvas');
    t.width = 64;
    t.height = 40;
    const g = t.getContext('2d')!;
    g.drawImage(c, 0, 0, 64, 40);
    const d = g.getImageData(0, 0, 64, 40).data;
    const set = new Set<number>();
    for (let k = 0; k < d.length; k += 4) set.add((d[k]! >> 4) * 256 + (d[k + 1]! >> 4) * 16 + (d[k + 2]! >> 4));
    return { w: c.width, h: c.height, distinct: set.size };
  });
}
