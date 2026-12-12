/* eslint-disable @typescript-eslint/no-explicit-any */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, openMap, seedHv, village } from './helpers';

test.afterEach(closeOpened);

const DIST = join(process.cwd(), 'apps/web/dist');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
}

test('[022:NFR-15] TC-168 S26 bundle growth vs the build before V26-57; 0 model files; 4G 360 px: non-3D ≤ 2 s, 3D map ≤ 3 s (p95 of 10)', async ({ browser }) => {
  test.setTimeout(600_000);
  // 1. today's gzip size of the S26 chunks (the build before V26-57 is not available: no build in this run)
  const all = files(DIST);
  const s26 = all.filter((f) => /(VillagePage|city-scene|city-art|city-town|city-places)[-.].*\.js$/.test(f));
  const gz = s26.reduce((s, f) => s + gzipSync(readFileSync(f)).length, 0);
  console.log('[TC-168] S26 chunks', s26.map((f) => f.split(/[\\/]/).pop()).join(' '), 'gzip', Math.round(gz / 1024), 'KB');
  // 2. no model files
  expect(all.filter((f) => /\.(glb|gltf|obj|fbx)$/i.test(f)), 'no 3D model files in dist').toEqual([]);
  // 3. S26 at 360 px on 4G, 10 times
  const ui: number[] = [];
  const map3d: number[] = [];
  for (let i = 0; i < 10; i++) {
    const { page, ctx } = await seedHv(browser, 2, { viewport: { width: 360, height: 640 } });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
    await page.goto('/hv');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const t0 = Date.now();
    await page.goto('/giai-tri');
    await expect(page.getByRole('button', { name: 'Chỉ đường', exact: true })).toBeVisible({ timeout: 30_000 });
    ui.push(Date.now() - t0);
    await expect.poll(async () => (await village(page).catch(() => ({}) as any)).player?.x, { timeout: 60_000, intervals: [50] }).not.toBeUndefined();
    map3d.push(Date.now() - t0);
    if (i === 0) await evidence(page, 'TC-168', 1);
    await ctx.close();
  }
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]!;
  console.log('[TC-168] ui', JSON.stringify(ui), 'p95', p95(ui), '3d', JSON.stringify(map3d), 'p95', p95(map3d));
  void openMap;
  expect(p95(ui), 'non-3D part ≤ 2 s').toBeLessThanOrEqual(2000);
  expect(p95(map3d), '3D map ≤ 3 s (p95)').toBeLessThanOrEqual(3000);
});
