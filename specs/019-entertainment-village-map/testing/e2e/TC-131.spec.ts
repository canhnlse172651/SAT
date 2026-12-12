/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-107 – V26-115: the north outskirts are procedural (no model / image file), still under reduced motion, only the
// water shimmers otherwise. Step 3's budgets are measured with `node .sdd/scripts/sdd.mjs run perf` (see the run report).
import { type Page, expect, test } from '@playwright/test';
import { FARM_LAKE } from '../../../../packages/shared/src/city';
import { HD, closeExtra, closeOpened, evidence, judged, newHv, openMap, village } from './helpers';
import { centerOn, zoomIn, zoomMin } from './north';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Pixels that differ between two screenshots (any channel > 6), and the share of them that are water-coloured. */
async function diff(page: Page, a: Buffer, b: Buffer, th = 6): Promise<{ changed: number; total: number; water: number }> {
  return page.evaluate(
    async ([sa, sb, t]) => {
      const load = async (src: string) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d')!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const [p, q] = [await load(sa as string), await load(sb as string)];
      let changed = 0;
      let water = 0;
      for (let i = 0; i < p.length; i += 4) {
        if (Math.abs(p[i]! - q[i]!) > (t as number) || Math.abs(p[i + 1]! - q[i + 1]!) > (t as number) || Math.abs(p[i + 2]! - q[i + 2]!) > (t as number)) {
          changed++;
          // blue / turquoise water (both frames): blue the strongest channel or green and blue both well above red
          const blue = (r: number, g: number, bb: number) => bb >= r + 15 && bb + 20 >= g;
          if (blue(p[i]!, p[i + 1]!, p[i + 2]!) || blue(q[i]!, q[i + 1]!, q[i + 2]!)) water++;
        }
      }
      return { changed, total: p.length / 4, water };
    },
    [`data:image/png;base64,${a.toString('base64')}`, `data:image/png;base64,${b.toString('base64')}`, th] as const,
  );
}
/** Two pictures 1 s apart of a 420 × 300 box round ground point (x, z) in the middle of the window. */
async function pair(page: Page, tag: string, x: number, z: number, gap = 1000, th = 6) {
  const p = await centerOn(page, x, z);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1200);
  const clip = { x: Math.round(p[0] - 210), y: Math.round(p[1] - 150), width: 420, height: 300 };
  const a = await page.screenshot({ clip });
  await page.waitForTimeout(gap);
  const b = await page.screenshot({ clip });
  const d = await diff(page, a, b, th);
  await evidence(page, 'TC-131', tag);
  console.log(`[TC-131] ${tag} (${gap} ms, > ${th}): ${d.changed} / ${d.total} pixels changed (${((100 * d.changed) / d.total).toFixed(2)} %), water-coloured ${d.changed ? ((100 * d.water) / d.changed).toFixed(0) : '-'} %`);
  return d;
}
const SPOTS: [string, number, number][] = [
  ['bridge', 0, -72.5],
  ['mountains', -83, -82],
  ['lake', FARM_LAKE.x, FARM_LAKE.z],
];

test('[019:AC-19.6] TC-131 procedural, still under reduced motion, only the water shimmers, no model files', async ({ browser }) => {
  test.setTimeout(600_000);
  // 1. reduced motion: every pair identical
  {
    const { page } = await newHv(browser, { viewport: HD, reducedMotion: true });
    await openMap(page);
    await zoomMin(page);
    await zoomIn(page, 4);
    for (const [name, x, z] of SPOTS) {
      const d = await pair(page, `1-reduced-${name}`, x, z);
      expect(d.changed, `1: ${name} identical under reduced motion`).toBe(0);
    }
    await page.context().close();
  }
  // 2. normal motion: only the water changes, slowly; 3. no model or image file loaded for the map
  const { page } = await newHv(browser, { viewport: HD });
  const files: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (r.resourceType() === 'image' || /\.(glb|gltf|obj|fbx|ktx2|hdr|bin|png|jpe?g|webp|avif|svg)$/i.test(u.pathname)) files.push(u.pathname);
  });
  await openMap(page);
  const v = await village(page);
  console.log('[TC-131] 3: image / model requests while S26 opens', JSON.stringify(files), 'scene', v.scene);
  for (const f of files) expect(f, '3: no 3D model file').not.toMatch(/\.(glb|gltf|obj|fbx|ktx2|hdr|bin)$/i);
  expect(files.filter((f) => /(mountain|river|village|lake|nui|song|lang|ho)/i.test(f)), '3: no picture for mountains / river / village / lake').toEqual([]);
  await zoomMin(page);
  await zoomIn(page, 4);
  for (const [name, x, z] of SPOTS) {
    const d = await pair(page, `2-motion-${name}`, x, z);
    if (d.changed) expect(d.water / d.changed, `2: ${name} — what changes is water`).toBeGreaterThanOrEqual(0.9);
    // slow shimmer, not a flash: well under a third of the box changes in 1 s
    expect(d.changed / d.total, `2: ${name} — no flashing`).toBeLessThan(0.33);
  }
  // the farm lake and the park pond (the reference "mặt hồ công viên") over half a glint period, every level of change
  const lake = await pair(page, '2-motion-lake-2800ms', FARM_LAKE.x, FARM_LAKE.z, 2800, 1);
  const pond = await pair(page, '2-motion-park-pond-2800ms', 5, 5, 2800, 1);
  console.log(`[TC-131] 2: farm lake changes ${((100 * lake.changed) / lake.total).toFixed(2)} % of its box in 2.8 s, the park pond ${((100 * pond.changed) / pond.total).toFixed(2)} %`);
  expect(lake.changed, '2: the farm lake shimmers').toBeGreaterThan(0);
  // QA run 2026-12-10-1002: only the river and lake surfaces shimmer slowly, like the park pond; the water wheel, houses,
  // trees, mountains stand still; no flashing light.
  judged('TC-131', { 'step 2: only river / lake water shimmers slowly; no flashing light': true });
});

/**
 * S26 before V26-107 as first measured (docs/perf/runs 2026-12-09-0641-mid, 0645-low, 0651-desk1) — kept for the log only.
 * QA 2026-12-10 (rerun after the TC-131 fix): those figures were taken when the machine was idler (the pre-V26-107 build
 * itself measured 470 – 585 ms longest task on `low` on 2026-12-10), so "before V26-107" is measured in the same session:
 * the web build of commit 13a31aac (the last commit before V26-107), interleaved with the current build.
 */
const FIRST: Record<string, { readyMs: number; fpsMean: number; fpsP5: number; jank100: number; longTaskMax: number; backMs: number }> = {
  mid: { readyMs: 5708, fpsMean: 58.3, fpsP5: 59.5, jank100: 2, longTaskMax: 312, backMs: 269 },
  low: { readyMs: 10834, fpsMean: 51.6, fpsP5: 29.9, jank100: 5, longTaskMax: 357, backMs: 435 },
  desk1: { readyMs: 3142, fpsMean: 59.9, fpsP5: 59.9, jank100: 0, longTaskMax: 291, backMs: 170 },
};
/** The last commit before V26-107 (its web build is the baseline). */
const BASE_COMMIT = '13a31aac';
/** Rounds per profile (cur, base interleaved): `low` is the profile that failed on 2026-12-10, so it gets 3. */
const ROUNDS: Record<'mid' | 'low' | 'desk1', number> = { mid: 1, low: 3, desk1: 1 };
/**
 * The machine's spread between runs of one build (docs/perf/2026-12-09-measurement.md; QA 2026-12-10-1002: S26 mid
 * longest task 328 / 411 ms in two runs): ±100 ms on a task, ±10 % on readiness, ±2 fps, ±3 frames > 100 ms.
 */
const SPREAD = { task: 100, ready: 0.1, fps: 2, jank: 3, back: 0.25 };
const median = (xs: number[]) => {
  const v = [...xs].sort((a, b) => a - b);
  return v.length % 2 ? v[(v.length - 1) / 2]! : (v[v.length / 2 - 1]! + v[v.length / 2]!) / 2;
};

test('[019:AC-19.6] TC-131 step 3 S26 budgets (NFR-1, NFR-2, NFR-11) not worse than before V26-107', async () => {
  test.setTimeout(3_600_000);
  const { execFileSync } = await import('node:child_process');
  const { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const root = process.cwd();
  const runs = join(root, 'docs/perf/runs');
  const out = process.env.SAT_MODULE_RUN_DIR ?? process.env.QA_SHOTS;
  // the baseline web build: `git archive` of apps/web + packages/shared at 13a31aac into a folder inside the repo (no
  // worktree — the disk is small), built with the repo's Vite; the current build is copied aside. apps/web/dist is
  // swapped by copies (a running Vite dev server of the repo locks renamed folders under apps/web) and always restored.
  const tmp = join(root, `.qa-base-${BASE_COMMIT}`);
  const baseDist = join(tmp, 'apps/web/dist');
  const curDist = join(tmp, 'current-dist');
  const dist = join(root, 'apps/web/dist');
  if (!existsSync(join(baseDist, 'index.html'))) {
    mkdirSync(tmp, { recursive: true });
    const tar = join(tmp, 'base.tar');
    execFileSync('git', ['archive', '--format=tar', '-o', tar, BASE_COMMIT, 'apps/web', 'packages/shared', 'tsconfig.base.json', 'tsconfig.json'], { cwd: root, stdio: 'ignore' });
    execFileSync('tar', ['-xf', 'base.tar'], { cwd: tmp, stdio: 'ignore' }); // relative: GNU tar reads `C:` as a host
    execFileSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: join(tmp, 'apps/web'), stdio: 'ignore' });
  }
  rmSync(curDist, { recursive: true, force: true });
  cpSync(dist, curDist, { recursive: true });
  const use = (from: string) => {
    rmSync(dist, { recursive: true, force: true });
    cpSync(from, dist, { recursive: true });
  };
  type S = { readyMs: number; fpsMean: number; fpsP5: number; jank100: number; longTaskMax: number; backMs: number };
  const measure = (profile: string, tag: 'cur' | 'base'): S => {
    use(tag === 'cur' ? curDist : baseDist);
    const before = new Set(existsSync(runs) ? readdirSync(runs) : []);
    execFileSync(process.execPath, ['tests/perf/run.mjs', '--profile', profile, '--screens', 'S26', '--suite', 'load,steady,back'], { cwd: root, stdio: 'ignore' });
    const dir = readdirSync(runs).filter((d) => !before.has(d) && d.endsWith(`-${profile}`)).sort((a, b) => statSync(join(runs, b)).mtimeMs - statSync(join(runs, a)).mtimeMs)[0];
    expect(dir, `3: a ${profile} run`).toBeTruthy();
    const s = JSON.parse(readFileSync(join(runs, dir!, 'results.json'), 'utf8')).screens.S26 as S;
    console.log(`[TC-131] 3 ${tag} ${profile} (${dir}): ${JSON.stringify(s)}`);
    if (out) {
      mkdirSync(join(out, 'perf'), { recursive: true });
      cpSync(join(runs, dir!, 'summary.md'), join(out, 'perf', `${tag}-${dir}-summary.md`));
      cpSync(join(runs, dir!, 'results.json'), join(out, 'perf', `${tag}-${dir}-results.json`));
    }
    rmSync(join(runs, dir!), { recursive: true, force: true });
    return s;
  };
  const worse: string[] = [];
  try {
    for (const profile of ['mid', 'low', 'desk1'] as const) {
      const cur: S[] = [];
      const base: S[] = [];
      for (let k = 0; k < ROUNDS[profile]; k++) {
        cur.push(measure(profile, 'cur'));
        base.push(measure(profile, 'base'));
      }
      const m = (xs: S[], key: keyof S) => median(xs.map((x) => x[key]));
      const [s, b] = [cur, base].map((xs) => ({
        readyMs: m(xs, 'readyMs'), fpsMean: m(xs, 'fpsMean'), fpsP5: m(xs, 'fpsP5'), jank100: m(xs, 'jank100'), longTaskMax: m(xs, 'longTaskMax'), backMs: m(xs, 'backMs'),
      })) as [S, S];
      console.log(`[TC-131] 3 ${profile} median current ${JSON.stringify(s)} — same-session before V26-107 (${BASE_COMMIT}) ${JSON.stringify(b)} — first measured ${JSON.stringify(FIRST[profile])}`);
      if (s.readyMs > b.readyMs * (1 + SPREAD.ready)) worse.push(`${profile} readyMs ${s.readyMs} > ${b.readyMs}`);
      if (s.fpsMean < b.fpsMean - SPREAD.fps) worse.push(`${profile} fpsMean ${s.fpsMean} < ${b.fpsMean}`);
      if (s.fpsP5 < b.fpsP5 - SPREAD.fps) worse.push(`${profile} fpsP5 ${s.fpsP5} < ${b.fpsP5}`);
      if (s.jank100 > b.jank100 + SPREAD.jank) worse.push(`${profile} jank100 ${s.jank100} > ${b.jank100}`);
      if (s.longTaskMax > b.longTaskMax + SPREAD.task) worse.push(`${profile} longTaskMax ${s.longTaskMax} ms > ${b.longTaskMax} ms + ${SPREAD.task}`);
      if (s.backMs > b.backMs * (1 + SPREAD.back)) worse.push(`${profile} backMs ${s.backMs} > ${b.backMs}`);
    }
  } finally {
    use(curDist);
    rmSync(tmp, { recursive: true, force: true });
  }
  expect(worse, '3: S26 budgets not worse than before V26-107 measured in the same session (beyond the machine spread)').toEqual([]);
});
