/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, TOPICS, closeOpened, evidence, playStage, seedHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const ALL = [{ id: 'nha-hang', path: '/giai-tri/nha-hang' }, ...TOPICS.map((t) => ({ id: t.id, path: `/giai-tri/giao-tiep/${t.id}` }))];
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;

async function restartIfNeeded(page: Page) {
  const st = await story(page);
  if (st.phase === 'await') return;
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  const ok = page.getByRole('button', { name: 'Bắt đầu lại', exact: true });
  if (await ok.isVisible().catch(() => false)) await ok.click();
  await waitPhase(page, ['await']);
}
const historyLines = (page: Page) => page.evaluate(() => document.querySelectorAll(".story-history__line").length);

test('[022:NFR-21] TC-243 20 random context losses restored within 0,5 – 2,5 s and 20 chunks failing 1 – 2×: the story always goes on', async ({ browser }) => {
  test.setTimeout(1_500_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  let navs = 0;
  const events: any[] = [];
  // document loads (framenavigated also fires for the SPA's own history changes)
  page.on('load', () => navs++);
  page.on('request', (r) => {
    if (r.url().includes('/api/client-events') && r.method() === 'POST') events.push(r.postDataJSON());
  });
  const log: string[] = [];
  let ok1 = 0;
  let errors1 = 0;
  for (let i = 0; i < 20; i++) {
    const t = pick(ALL);
    const point = (['await', 'mid', 'walking', 'interlude'] as const)[i % 4]!;
    await page.goto(t.path);
    const navsAfterOpen = navs;
    await waitPhase(page, ['await', 'finished', 'review'], 90_000);
    await restartIfNeeded(page);
    if (point === 'mid' || point === 'walking') {
      await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
      if (point === 'mid') {
        await waitPhase(page, ['stage'], 30_000);
        await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
        await page.waitForTimeout(300);
      }
    } else if (point === 'interlude') {
      await playStage(page);
      await waitPhase(page, ['interlude', 'await', 'finished'], 30_000);
    }
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
    const before = await story(page);
    const hBefore = await historyLines(page);
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
    const ms = 500 + Math.round(Math.random() * 2000);
    await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>('.story-stage canvas')!;
      const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
      (window as any).__lose = gl.getExtension('WEBGL_lose_context');
      (window as any).__lose.loseContext();
    });
    await page.waitForTimeout(ms);
    await page.evaluate(() => (window as any).__lose.restoreContext());
    await page.waitForTimeout(400);
    const ctx = await page.locator('.story-stage canvas').getAttribute('data-context').catch(() => null);
    const err = await page.locator('[data-scene3d="error"]').count();
    if (err) errors1++;
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click().catch(() => undefined);
    const after = await story(page).catch(() => ({}) as any);
    const hAfter = await historyLines(page);
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click().catch(() => undefined);
    const same =
      err === 0 &&
      ctx === 'restored' &&
      // nothing lost or reset: the story keeps running during the loss (AC-21.8 — the panel stays usable, the next
      // scripted line may appear, a walk may arrive and start its stage), so the turn may move on but never back;
      // no option is chosen during the loss, so the mistakes stay the same (2026-12-08: strict equality read that
      // forward progress as a failure)
      // an interlude may end during the loss: then the next stage waits (stage + 1, turn 0)
      (after.stage === before.stage || (before.phase === 'interlude' && after.stage === before.stage + 1 && after.turn === 0)) &&
      (after.stage === before.stage ? after.turn >= before.turn : true) &&
      (point === 'await' || (point === 'interlude' && after.stage === before.stage) ? after.turn === before.turn : true) &&
      after.mistakes === before.mistakes &&
      hAfter >= hBefore &&
      (point === 'await' || point === 'mid' ? after.at === before.at : true) &&
      navs === navsAfterOpen;
    if (same) ok1++;
    log.push(`${i} ${t.id} ${point} ${ms}ms ctx=${ctx} err=${err} [${before.stage},${before.turn},${before.mistakes},${before.at},${before.phase},h${hBefore}] → [${after.stage},${after.turn},${after.mistakes},${after.at},${after.phase},h${hAfter}] ${same ? 'OK' : 'NG'}`);
  }
  console.log('[TC-243] context losses\n' + log.join('\n'));
  await evidence(page, 'TC-243', 1);

  // 2. the 3D chunk fails 1 or 2 times, then loads
  const log2: string[] = [];
  let ok2 = 0;
  for (let i = 0; i < 20; i++) {
    const t = pick(ALL);
    const fails = 1 + (i % 2);
    let n = 0;
    await page.route('**/assets/story-scene-*.js', (r) => (++n <= fails ? r.abort('failed') : r.continue()));
    const navs0 = navs;
    await page.goto(t.path);
    let good = false;
    try {
      await waitPhase(page, ['await', 'finished', 'review'], 60_000);
      good = (await page.locator('[data-scene3d="error"]').count()) === 0 && navs === navs0 + 1;
    } catch {
      good = false;
    }
    if (good) ok2++;
    log2.push(`${i} ${t.id} fails=${fails} loads=${n} navs+${navs - navs0} ${good ? 'OK' : 'NG'}`);
    await page.unroute('**/assets/story-scene-*.js');
  }
  console.log('[TC-243] chunk failures\n' + log2.join('\n'));
  console.log('[TC-243]', JSON.stringify({ ok1, errors1, ok2, events }));
  expect(ok1, 'context losses: 20 / 20 go on').toBe(20);
  expect(errors1, '0 error screens').toBe(0);
  expect(ok2, 'chunk failures: 20 / 20 open normally').toBe(20);
  expect(events, 'no error screen → no scene3dError event').toHaveLength(0);
});
