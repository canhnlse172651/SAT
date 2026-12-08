/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { anchors, api, call, closeOpened, evidence, seedHv, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

async function buffer(page: Page) {
  return page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.story-stage canvas')!;
    const r = c.getBoundingClientRect();
    return { w: c.width, h: c.height, cssW: Math.round(r.width), cssH: Math.round(r.height) };
  });
}

async function around(page: Page, who: string) {
  const a = (await anchors(page))[who];
  const box = (await page.locator('.story-stage').boundingBox())!;
  return page.screenshot({ clip: { x: Math.max(box.x, box.x + a.x - 45), y: Math.max(box.y, box.y + a.y - 130), width: 90, height: 130 } });
}

test('[022:AC-21.7] [022:NFR-10] TC-239 adaptive quality: a slow device draws with fewer pixels, keeps every motion, logs lowFps once; quality comes back', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await seedHv(browser, 2, { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  const events: any[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/conversation/events') && r.method() === 'POST') events.push(r.postDataJSON());
  });
  // test case (changed 2026-12-08 after QA): stages 1 – 2 of Nhà hàng done through the API before step 1 (at stage 1 there is
  // no walk); hv2 may already hold today's run: continue it up to stage 2, or restart it when it is further on
  const prog = (await call(page, 'GET', '/api/conversation/story?topic=nha-hang')).body;
  const run = prog?.run as { id: `${string}-${string}-${string}-${string}-${string}`; stages: { n: number }[] } | null;
  if (run && run.stages.length <= 2) {
    if (run.stages.length < 2) await stagesViaApi(page, 'nha-hang', 2, run.stages.length + 1, run.id);
  } else {
    if (run) await api(page, 'POST', '/api/conversation/story/restart', { topic: 'nha-hang', runId: run.id });
    await stagesViaApi(page, 'nha-hang', 2);
  }
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await'], 60_000);
  expect((await story(page)).stage, 'stage 3 awaits').toBe(3);
  await page.waitForTimeout(3000);
  // 1. drawing buffer at full speed
  const b1 = await buffer(page);
  // 2. CPU 20× slower for 10 s
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });
  await page.waitForTimeout(10_000);
  const b2 = await buffer(page);
  const stillSlow = (await story(page)).still;
  const a0 = (await anchors(page)).you;
  await page.getByRole('button', { name: 'Nói chuyện với Đầu bếp' }).click();
  const path: { x: number; y: number }[] = [];
  for (let i = 0; i < 100; i++) {
    path.push((await anchors(page)).you);
    const st = await story(page);
    if (st.phase === 'stage' && path.length > 3) {
      const l = path.length;
      if (Math.hypot(path[l - 1]!.x - path[l - 2]!.x, path[l - 1]!.y - path[l - 2]!.y) < 0.5) break;
    }
    await page.waitForTimeout(200);
  }
  const end = path[path.length - 1]!;
  const mids = new Set(
    path
      .filter((p) => Math.hypot(p.x - a0.x, p.y - a0.y) > 3 && Math.hypot(p.x - end.x, p.y - end.y) > 3)
      .map((p) => `${Math.round(p.x)},${Math.round(p.y)}`),
  ).size;
  const c1 = await around(page, 'chef');
  await page.waitForTimeout(1000);
  const c2 = await around(page, 'chef');
  const notices = await page.locator('.toast, [role="alert"]').count();
  await evidence(page, 'TC-239', 'slow');
  const lowFps = events.filter((e) => e.type === 'lowFps').length;
  // 3. full speed again for 15 s
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await page.waitForTimeout(15_000);
  const b3 = await buffer(page);
  const usable = await page.locator('.conv-option[data-state="open"]').count();
  console.log('[TC-239]', JSON.stringify({ b1, b2, b3, stillSlow, intermediate: mids, chefMoves: !c1.equals(c2), notices, lowFps, lowFpsLater: events.filter((e) => e.type === 'lowFps').length, usable }));
  await evidence(page, 'TC-239', 'back');
  expect(b2.w * b2.h, 'smaller drawing buffer when slow').toBeLessThan(b1.w * b1.h);
  expect(b2.w, 'never below 1 × the CSS size').toBeGreaterThanOrEqual(b2.cssW - 1);
  expect(stillSlow, 'still = false').toBe(false);
  expect.soft(mids, 'walks through ≥ 3 intermediate points').toBeGreaterThanOrEqual(3);
  expect(c1.equals(c2), 'the chef keeps cooking').toBe(false);
  expect(notices, 'no notice').toBe(0);
  expect(events.filter((e) => e.type === 'lowFps').length, 'exactly one lowFps event').toBe(1);
  expect(b3.w * b3.h, 'buffer larger again').toBeGreaterThan(b2.w * b2.h);
  expect(b3.w * b3.h, '≤ 2,4 M drawn pixels').toBeLessThanOrEqual(2_400_000);
  expect(usable, 'the turn can be answered').toBeGreaterThan(0);
});
