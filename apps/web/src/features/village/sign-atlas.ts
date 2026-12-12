/**
 * V26-99 P1-3: the signboards of the S26 town (places, landmarks, civic buildings, the clock tower's faces) share one or
 * two 2048 × 2048 canvas atlases instead of one 512-px canvas each — a few 2D contexts and textures instead of ~40, drawn
 * in one pass, uploaded once with mipmaps. Every sign keeps its 512-px-wide drawing (minus a 16-px gutter that keeps the
 * mipmaps of neighbours apart), so it looks as sharp as before. Shelf packing, rows of four 512-px columns.
 */
import {
  CanvasTexture,
  type Material,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Texture,
} from 'three';

/** Side of an atlas page (px): the largest texture every WebGL 2 device takes. */
const PAGE = 2048;
/** Empty pixels around every slot: neighbours stay apart down to the 1/16 mipmap. */
const GUTTER = 16;
/** A slot's pitch across the page: four columns of 512 px (its drawing 496 px wide). */
const PITCH = 512;
/** Width of a sign's drawing (px), as the per-sign canvases were (512) minus the gutter. */
export const SIGN_PX = PITCH - GUTTER;

/**
 * V26-99 round 2: the drawing calls of each page of an atlas built in a worker (no canvas there) — `[method, ...args]`
 * or `['=', property, value]` — replayed onto real canvases by the scene (`SignAtlas.replay`).
 */
export type AtlasRecording = unknown[][][];

interface Page {
  canvas: HTMLCanvasElement | null;
  g: CanvasRenderingContext2D;
  texture: CanvasTexture | null;
  material: MeshBasicMaterial;
  /** Recording mode: the page's drawing calls. */
  ops: unknown[][] | null;
  /** A page decoded from an earlier visit's image (`fromImages`). */
  bitmap?: ImageBitmap;
  /** The shelf being filled: its top, its height, the next free column. */
  y: number;
  rowH: number;
  col: number;
  dirty: boolean;
}

interface Slot {
  page: Page;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A 2D context that only records its calls (worker side of the atlas). */
function recorder(ops: unknown[][]): CanvasRenderingContext2D {
  return new Proxy(
    {},
    {
      get:
        (_t, name) =>
        (...args: unknown[]) => {
          ops.push([name, ...args]);
        },
      set: (_t, name, value) => {
        ops.push(['=', name, value]);
        return true;
      },
    },
  ) as CanvasRenderingContext2D;
}

export class SignAtlas {
  private readonly pages: Page[] = [];
  private readonly regions = new Map<string, Slot>();

  /**
   * `record`: no canvas (a worker) — the pages keep their drawing calls (`recording()`) and their materials carry
   * `userData.atlas` = the page's index instead of a texture.
   */
  constructor(
    private readonly anisotropy: number,
    private readonly record = false,
  ) {}

  /** Recording mode: the drawing calls of every page. */
  recording(): AtlasRecording {
    return this.pages.map((p) => p.ops ?? []);
  }

  /**
   * V26-99 round 2: the atlas of a recording, its pages drawn by the returned steps (a few calls per step — the scene
   * gives the main thread back between them). `material(i)` is page i's material.
   */
  static replay(
    rec: AtlasRecording,
    anisotropy: number,
  ): { atlas: SignAtlas; steps: Generator<void, void>; material: (i: number) => Material | null } {
    const atlas = new SignAtlas(anisotropy);
    for (let i = 0; i < rec.length; i++) atlas.newPage();
    function* steps(): Generator<void, void> {
      for (let i = 0; i < rec.length; i++) {
        const g = atlas.pages[i]?.g as unknown as Record<string, unknown> | undefined;
        const ops = rec[i] ?? [];
        if (!g) continue;
        for (let k = 0; k < ops.length; k++) {
          const op = ops[k] ?? [];
          if (op[0] === '=') g[String(op[1])] = op[2];
          else (g[String(op[0])] as (...a: unknown[]) => void).apply(g, op.slice(1));
          if (k % 40 === 39) yield;
        }
      }
    }
    return { atlas, steps: steps(), material: (i) => atlas.pages[i]?.material ?? null };
  }

  /**
   * V26-99 round 2: the atlas of pages drawn on an earlier visit (`images`, PNGs kept by `scene-cache.ts`, decoded
   * upside down like a canvas texture is uploaded) — nothing drawn on this visit.
   */
  static fromImages(
    images: ImageBitmap[],
    anisotropy: number,
  ): { atlas: SignAtlas; material: (i: number) => Material | null } {
    const atlas = new SignAtlas(anisotropy, true);
    for (const image of images) {
      const page = atlas.newPage();
      if (!page) continue;
      const texture = new Texture(image);
      // decoded with imageOrientation 'flipY' (an ImageBitmap ignores the upload's flip)
      texture.flipY = false;
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = anisotropy;
      texture.generateMipmaps = true;
      texture.needsUpdate = true;
      page.texture = texture as unknown as CanvasTexture;
      page.material.map = texture;
      page.material.needsUpdate = true;
      page.bitmap = image;
    }
    return { atlas, material: (i) => atlas.pages[i]?.material ?? null };
  }

  /**
   * Whether every font a recording draws with is loaded for the very text it draws (`document.fonts.check`): only an
   * atlas drawn with the real fonts is kept for the next visit.
   */
  static fontsReady(rec: AtlasRecording): boolean {
    if (typeof document === 'undefined' || !document.fonts?.check) return false;
    try {
      for (const ops of rec) {
        let font = '';
        for (const op of ops) {
          if (op[0] === '=' && op[1] === 'font') font = String(op[2]);
          else if (op[0] === 'fillText' && font && !document.fonts.check(font, String(op[1])))
            return false;
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Snapshots of the drawn pages (to keep them for the next visit — encoded by a worker); null for a recording / decoded
   * atlas or a failure.
   */
  async snapshots(): Promise<ImageBitmap[] | null> {
    const canvases = this.pages.flatMap((p) => (p.canvas ? [p.canvas] : []));
    if (!canvases.length || canvases.length !== this.pages.length) return null;
    if (typeof createImageBitmap !== 'function') return null;
    try {
      return await Promise.all(canvases.map((c) => createImageBitmap(c)));
    } catch {
      return null;
    }
  }

  private newPage(): Page | null {
    if (this.record) {
      const ops: unknown[][] = [];
      const material = new MeshBasicMaterial({ transparent: true });
      material.userData['atlas'] = this.pages.length;
      const page: Page = {
        canvas: null,
        g: recorder(ops),
        texture: null,
        material,
        ops,
        y: 0,
        rowH: 0,
        col: 0,
        dirty: false,
      };
      this.pages.push(page);
      return page;
    }
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = PAGE;
    canvas.height = PAGE;
    const g = canvas.getContext('2d');
    if (!g) return null;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = this.anisotropy;
    texture.generateMipmaps = true;
    const material = new MeshBasicMaterial({ map: texture, transparent: true });
    const page: Page = {
      canvas,
      g,
      texture,
      material,
      ops: null,
      y: 0,
      rowH: 0,
      col: 0,
      dirty: true,
    };
    this.pages.push(page);
    return page;
  }

  /** A free slot of `w` × `h` drawing px (w ≤ 496 per column, wider takes several columns). */
  private slot(w: number, h: number): Slot | null {
    const cols = Math.max(1, Math.ceil((w + GUTTER) / PITCH));
    const fits = (p: Page) => {
      if (p.col + cols > PAGE / PITCH) {
        // next shelf
        p.y += p.rowH;
        p.rowH = 0;
        p.col = 0;
      }
      return p.y + h + GUTTER <= PAGE;
    };
    let page = this.pages[this.pages.length - 1] ?? this.newPage();
    if (!page) return null;
    if (!fits(page)) {
      page = this.newPage();
      if (!page || !fits(page)) return null;
    }
    const slot = { page, x: page.col * PITCH + GUTTER / 2, y: page.y + GUTTER / 2, w, h };
    page.col += cols;
    page.rowH = Math.max(page.rowH, h + GUTTER);
    page.dirty = true;
    return slot;
  }

  /** A plane `w` × `h` (m) showing a slot, its uvs on the slot (half a texel inside its edges). */
  private plane(slot: Slot, w: number, h: number): Mesh {
    const geo = new PlaneGeometry(w, h);
    const uv = geo.getAttribute('uv');
    const u0 = (slot.x + 0.5) / PAGE;
    const u1 = (slot.x + slot.w - 0.5) / PAGE;
    // canvas rows go down, texture v goes up (flipY)
    const v1 = 1 - (slot.y + 0.5) / PAGE;
    const v0 = 1 - (slot.y + slot.h - 0.5) / PAGE;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
    const m = new Mesh(geo, slot.page.material);
    m.renderOrder = 1;
    return m;
  }

  /** A signboard (same drawing as the former one-canvas `signMesh`): `bg` null = text only. */
  sign(
    text: string,
    w: number,
    h: number,
    fg: string,
    bg: string | null,
    font: string,
  ): Mesh | null {
    const cw = SIGN_PX;
    const ch = Math.max(64, Math.round((cw * h) / w));
    const slot = this.slot(cw, ch);
    if (!slot) return null;
    const g = slot.page.g;
    g.save();
    g.translate(slot.x, slot.y);
    g.beginPath();
    g.rect(0, 0, cw, ch);
    g.clip();
    if (bg) {
      g.fillStyle = bg;
      g.beginPath();
      g.roundRect(0, 0, cw, ch, ch * 0.18);
      g.fill();
    }
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const size = Math.min(ch * 0.72, (cw * 0.9) / Math.max(1, text.length) / 0.95);
    g.font = `700 ${Math.round(size)}px ${font}`;
    g.fillText(text, cw / 2, ch / 2 + size * 0.04);
    g.restore();
    return this.plane(slot, w, h);
  }

  /**
   * A drawing of `px` × `px` canvas pixels drawn once under `key` (later calls reuse it), on a `size` × `size` (m) plane —
   * e.g. the clock tower's four faces.
   */
  square(
    key: string,
    px: number,
    size: number,
    draw: (g: CanvasRenderingContext2D) => void,
  ): Mesh | null {
    let slot = this.regions.get(key) ?? null;
    if (!slot) {
      slot = this.slot(px, px);
      if (!slot) return null;
      const g = slot.page.g;
      g.save();
      g.translate(slot.x, slot.y);
      g.beginPath();
      g.rect(0, 0, px, px);
      g.clip();
      draw(g);
      g.restore();
      this.regions.set(key, slot);
    }
    return this.plane(slot, size, size);
  }

  /** Signs drawn since the last upload are sent to the GPU with the next frame. */
  flush(): void {
    for (const p of this.pages)
      if (p.dirty && p.texture) {
        p.dirty = false;
        p.texture.needsUpdate = true;
      }
  }

  get textures(): Texture[] {
    return this.pages.flatMap((p) => (p.texture ? [p.texture] : []));
  }

  dispose(): void {
    for (const p of this.pages) {
      p.texture?.dispose();
      p.material.dispose();
      p.bitmap?.close();
      // the 16 MB canvas goes at once (browsers keep a detached canvas' memory until it is collected)
      if (p.canvas) {
        p.canvas.width = 0;
        p.canvas.height = 0;
      }
    }
    this.pages.length = 0;
    this.regions.clear();
  }
}
