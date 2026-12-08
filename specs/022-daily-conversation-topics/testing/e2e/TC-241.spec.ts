/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const CHUNK = '**/assets/story-scene-*.js';

async function setup(page: Page, failures: number) {
  const tries: number[] = [];
  const events: any[] = [];
  let navs = 0;
  let busy = 0;
  await page.route(CHUNK, (r) => {
    tries.push(Date.now());
    return tries.length <= failures ? r.abort('failed') : r.continue();
  });
  // documents of the app loaded in this tab: counted by the documents themselves (Playwright's 'load' event also
  // fired twice for one document here — 2026-12-05 run: two 'load' events while window.__noReload stayed set)
  page.on('load', () => navs++);
  await page.addInitScript(() => {
    try {
      if (window.top === window && location.protocol.startsWith('http')) sessionStorage.setItem('qa.docs', String(Number(sessionStorage.getItem('qa.docs') ?? 0) + 1));
    } catch {
      /* no storage */
    }
  });
  page.on('request', (r) => {
    if (r.url().includes('/api/client-events') && r.method() === 'POST') events.push(r.postDataJSON());
  });
  await page.goto('/giai-tri/giao-tiep/ga-tau-san-bay');
  await page.evaluate(() => (window as any).__noReload = 1).catch(() => undefined);
  for (let i = 0; i < 12; i++) {
    if ((await page.locator('[aria-busy="true"]').count()) > 0 && (await page.locator('[data-scene3d="error"]').count()) === 0) busy++;
    await page.waitForTimeout(100);
  }
  const docs = async () => Number(await page.evaluate(() => sessionStorage.getItem('qa.docs')));
  return { tries, events, navs: () => navs, docs, busy: () => busy };
}

const gaps = (t: number[]) => t.slice(1).map((x, i) => x - t[i]!);

for (const [tag, failures] of [
  ['a', 1],
  ['b', 2],
] as const) {
  test(`[022:AC-21.9] TC-241 ${tag}: the S31 3D chunk fails ${failures}× then loads — skeleton, retries after 0,5 s${failures === 2 ? ' and 1,5 s' : ''}, S31 opens, no reload`, async ({ browser }) => {
    test.setTimeout(180_000);
    const { page } = await newHv(browser, { viewport: DESKTOP });
    const r = await setup(page, failures);
    await waitPhase(page, ['await'], 60_000);
    await expect(page.getByText('Ga tàu · 火车站 huǒchēzhàn').first()).toBeVisible();
    await expect(page.locator('.story-panel').first()).toBeVisible();
    await expect(page.getByText('Chặng 1/3').first()).toBeVisible();
    const st = await story(page);
    const g = gaps(r.tries);
    console.log(`[TC-241] ${tag}`, JSON.stringify({ tries: r.tries.length, gaps: g, navs: r.navs(), docs: await r.docs(), busy: r.busy(), stage: st.stage, events: r.events, noReload: await page.evaluate(() => (window as any).__noReload) }));
    await evidence(page, 'TC-241', tag);
    expect(r.busy(), 'skeleton while retrying').toBeGreaterThan(0);
    expect(r.tries.length).toBe(failures + 1);
    expect(g[0]!, 'first retry ≈ 0,5 s').toBeGreaterThanOrEqual(400);
    expect(g[0]!).toBeLessThan(1200);
    if (failures === 2) {
      expect(g[1]!, 'second retry ≈ 1,5 s').toBeGreaterThanOrEqual(1300);
      expect(g[1]!).toBeLessThan(2500);
    }
    expect(await page.locator('[data-scene3d="error"]').count(), 'no error screen').toBe(0);
    expect(await r.docs(), 'page not reloaded (one document)').toBe(1);
    expect(await page.evaluate(() => (window as any).__noReload)).toBe(1);
    expect(st.stage).toBe(1);
    expect(r.events).toHaveLength(0);
  });
}

test('[022:AC-21.9] TC-241 c: the S31 3D chunk always fails — 3 tries, one page reload, 3 tries again, then the error with one chunk event', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const r = await setup(page, 1_000);
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(4000);
  const key = await page.evaluate(() => sessionStorage.getItem('sat.chunkReload'));
  console.log('[TC-241] c', JSON.stringify({ tries: r.tries.length, gaps: gaps(r.tries), navs: r.navs(), docs: await r.docs(), busy: r.busy(), key, events: r.events }));
  await evidence(page, 'TC-241', 'c');
  expect(r.busy(), 'skeleton while retrying').toBeGreaterThan(0);
  expect(r.tries.length, '3 loads, reload, 3 loads').toBe(6);
  expect(await r.docs(), 'exactly one reload (two documents)').toBe(2);
  expect(key).not.toBeNull();
  await expect(page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
  expect(r.events).toHaveLength(1);
  expect(r.events[0].reason).toBe('chunk');
  expect(r.events[0].screen).toBe('S31');
});
