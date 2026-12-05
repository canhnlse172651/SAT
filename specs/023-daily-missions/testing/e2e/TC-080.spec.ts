import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import { closeOpened, missionsButton, newHv, openMap } from './helpers';

test.afterEach(closeOpened);
const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', 'apps', 'web', 'dist', 'assets');

/** Gzip bytes of the generated code of `file` that its source map attributes to features/missions/. */
function missionsShare(file: string): { share: number; gz: number } {
  const code = readFileSync(join(DIST, file), 'utf8');
  const map = JSON.parse(readFileSync(join(DIST, `${file}.map`), 'utf8')) as { sources: string[]; mappings: string };
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lines = code.split('\n');
  let src = 0;
  let mine = 0;
  map.mappings.split(';').forEach((seg, li) => {
    const line = lines[li] ?? '';
    const cols: [number, number][] = [];
    let col = 0;
    for (const s of seg.split(',').filter(Boolean)) {
      const v: number[] = [];
      let shift = 0;
      let val = 0;
      for (const ch of s) {
        const d = B64.indexOf(ch);
        val += (d & 31) << shift;
        if (d & 32) shift += 5;
        else {
          v.push(val & 1 ? -(val >> 1) : val >> 1);
          val = 0;
          shift = 0;
        }
      }
      col += v[0]!;
      if (v.length > 1) src += v[1]!;
      cols.push([col, src]);
    }
    cols.forEach(([c, s], i) => {
      const end = cols[i + 1]?.[0] ?? line.length;
      if (/features\/missions\//.test(map.sources[s] ?? '')) mine += end - c;
    });
  });
  const gz = gzipSync(code).length;
  return { share: Math.round((gz * mine) / code.length), gz };
}

test('[023:NFR-1] TC-080 4G at 360 px ×10: "Nhiệm vụ" ≤ 1 s after the other S26 buttons, panel open ≤ 200 ms; ≤ 30 KB extra compressed', async ({ browser }) => {
  test.setTimeout(600_000);
  // the extra download of 023: its own chunks + its share of the S26 chunk (source map)
  const files = readdirSync(DIST).filter((f) => f.endsWith('.js') || f.endsWith('.css'));
  const own = files.filter((f) => /^(MissionNotice|missions-store)-/.test(f));
  const ownGz = own.reduce((s, f) => s + gzipSync(readFileSync(join(DIST, f))).length, 0);
  const village = files.find((f) => /^VillagePage-.*\.js$/.test(f))!;
  const share = missionsShare(village);
  const extra = ownGz + share.share;
  console.log('own chunks', own.join(', '), ownGz, 'B gz; VillagePage share', share.share, 'of', share.gz, 'B gz; total', extra, 'B');
  const { page, ctx } = await newHv(browser, { viewport: { width: 360, height: 640 } });
  await openMap(page);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (4 * 1024 * 1024) / 8, uploadThroughput: (3 * 1024 * 1024) / 8 });
  const gaps: number[] = [];
  const opens: number[] = [];
  for (let k = 0; k < 10; k++) {
    await page.goto('/giai-tri');
    const t = await page.evaluate(
      () =>
        new Promise<{ other: number; mine: number }>((res) => {
          const t0 = performance.now();
          let other = -1;
          const tick = () => {
            const now = performance.now() - t0;
            if (other < 0 && document.querySelector('button[aria-label="Phóng to"], .village-zoom__btn:not(.missions-button)')) other = now;
            const m = document.querySelector('.missions-button');
            if (m && other >= 0) return res({ other, mine: now });
            if (now > 30_000) return res({ other, mine: now });
            requestAnimationFrame(tick);
          };
          tick();
        }),
    );
    gaps.push(Math.max(0, t.mine - t.other));
    await expect(missionsButton(page)).toBeVisible();
    await page.waitForTimeout(500);
    const o = await page.evaluate(
      () =>
        new Promise<number>((res) => {
          const b = document.querySelector<HTMLButtonElement>('.missions-button')!;
          const t0 = performance.now();
          b.click();
          const tick = () => (document.querySelector('.missions-panel') ? res(performance.now() - t0) : requestAnimationFrame(tick));
          tick();
        }),
    );
    opens.push(o);
  }
  console.log('button after other buttons (ms)', gaps.map(Math.round).join(','), '| panel open (ms)', opens.map(Math.round).join(','));
  expect(Math.max(...gaps)).toBeLessThanOrEqual(1000);
  expect(Math.max(...opens)).toBeLessThanOrEqual(200);
  expect(extra).toBeLessThanOrEqual(30 * 1024);
});
