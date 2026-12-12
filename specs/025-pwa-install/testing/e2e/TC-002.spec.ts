import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, newCtx } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-1.2] TC-002 icons 192 / 512 / maskable 512: PNG 200, white "汉" on brand red, maskable glyph inside the 80 % safe zone', async ({ browser }) => {
  const { page } = await newCtx(browser, { viewport: DESKTOP });
  await page.goto('/');
  const m = await (await page.request.get('/manifest.webmanifest')).json();
  const icons = m.icons as { src: string; sizes: string; type: string; purpose?: string }[];
  expect(icons.some((i) => i.sizes === '192x192' && i.type === 'image/png')).toBe(true);
  expect(icons.some((i) => i.sizes === '512x512' && i.type === 'image/png' && (i.purpose ?? 'any').includes('any'))).toBe(true);
  expect(icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable')).toBe(true);
  // 1. Tải từng biểu tượng
  for (const icon of icons) {
    const res = await page.request.get(icon.src);
    expect(res.status(), icon.src).toBe(200);
    expect(res.headers()['content-type'], icon.src).toMatch(/^image\/png/);
    const info = await page.evaluate(async (src) => {
      const bmp = await createImageBitmap(await (await fetch(src)).blob());
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const g = c.getContext('2d')!;
      g.drawImage(bmp, 0, 0);
      const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
      const at = (x: number, y: number) => Array.from(d.slice((y * bmp.width + x) * 4, (y * bmp.width + x) * 4 + 3));
      // bounding box of the white glyph (r, g, b > 200)
      let x0 = bmp.width, y0 = bmp.height, x1 = 0, y1 = 0, white = 0;
      for (let y = 0; y < bmp.height; y++)
        for (let x = 0; x < bmp.width; x++) {
          const k = (y * bmp.width + x) * 4;
          if (d[k]! > 200 && d[k + 1]! > 200 && d[k + 2]! > 200) {
            white++;
            x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
          }
        }
      return { w: bmp.width, h: bmp.height, corner: at(2, 2), centre: at(bmp.width >> 1, 4), white, box: { x0, y0, x1, y1 } };
    }, icon.src);
    const [w, h] = icon.sizes.split('x').map(Number);
    expect(info.w, icon.src).toBe(w);
    expect(info.h, icon.src).toBe(h);
    // background = brand red #c0362c (192, 54, 44) ± 6
    for (const px of [info.corner, info.centre]) {
      expect(Math.abs(px[0]! - 192), `${icon.src} red`).toBeLessThanOrEqual(6);
      expect(Math.abs(px[1]! - 54), `${icon.src} green`).toBeLessThanOrEqual(6);
      expect(Math.abs(px[2]! - 44), `${icon.src} blue`).toBeLessThanOrEqual(6);
    }
    // a white glyph is drawn (≥ 5 % of the icon)
    expect(info.white / (info.w * info.h), `${icon.src} white glyph`).toBeGreaterThan(0.05);
    if (icon.purpose === 'maskable') {
      // every corner of the glyph's box inside the safe circle (radius 40 % of the size around the centre)
      const r = 0.4 * info.w;
      const c = info.w / 2;
      for (const [x, y] of [[info.box.x0, info.box.y0], [info.box.x1, info.box.y0], [info.box.x0, info.box.y1], [info.box.x1, info.box.y1]])
        expect(Math.hypot(x! - c, y! - c), `maskable glyph corner (${x}, ${y}) in the safe zone`).toBeLessThanOrEqual(r);
    }
  }
  // the glyph itself ("汉" white on red) was looked at in the QA run (screenshots of the PNG files: run report)
});
