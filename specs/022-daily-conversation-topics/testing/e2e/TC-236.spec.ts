/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { DESKTOP, api, call, closeOpened, evidence, newHv, openMap3d, playStage, story, waitPhase } from './helpers';

test.afterEach(async () => {
  await closeOpened();
});

const TOPIC_ID = 'sieu-thi-cho';
const STAGES = '**/api/conversation/story/stages';

async function serverStages(page: Page): Promise<number[]> {
  const r = await api(page, 'GET', `/api/conversation/story?topic=${TOPIC_ID}`);
  return (r.run?.stages ?? []).map((x: any) => x.n);
}

/** A new page of the same browser (context), with the posted stages recorded in order. */
async function reopen(ctx: BrowserContext, posts: { stage: number; t: number }[]) {
  const page = await ctx.newPage();
  page.on('request', (r) => {
    if (r.url().includes('/api/conversation/story/stages') && r.method() === 'POST')
      posts.push({ stage: r.postDataJSON()?.stage, t: Date.now() });
  });
  return page;
}

test('[022:AC-19.10] [022:NFR-14] TC-236 a stage being saved when the page closes is recorded, resent once on the next opening the same day, never the day after', async ({ browser }) => {
  test.setTimeout(480_000);
  const hv = await newHv(browser, { viewport: DESKTOP });
  try {
    // 1. stage 1 learnt, the page closed while it is being saved (save slowed down by 1,5 s)
    await hv.page.route(STAGES, async (r) => {
      await new Promise((res) => setTimeout(res, 1500));
      await r.continue().catch(() => undefined);
    });
    await hv.page.goto(`/giai-tri/giao-tiep/${TOPIC_ID}`);
    await waitPhase(hv.page, ['await'], 60_000);
    await playStage(hv.page);
    await expect.poll(async () => (await story(hv.page)).saved, { timeout: 10_000, intervals: [50] }).toBe('saving');
    await hv.page.close();
    // 2. the server has stage 1
    const probe = await reopen(hv.ctx, []);
    await probe.waitForTimeout(3000);
    const s1 = await serverStages(probe);
    console.log('[TC-236] after closing while saving', JSON.stringify(s1));
    expect(s1, 'stage 1 recorded although the page closed').toEqual([1]);

    // 3. lần 2: the save of stage 2 aborted, page closed; reopened in the same browser, same day
    await probe.route(STAGES, (r) => r.abort('failed'));
    await probe.goto(`/giai-tri/giao-tiep/${TOPIC_ID}`);
    await waitPhase(probe, ['await'], 60_000);
    expect((await story(probe)).stage).toBe(2);
    await playStage(probe);
    await probe.waitForTimeout(800);
    await probe.close();
    const posts: { stage: number; t: number }[] = [];
    const p3 = await reopen(hv.ctx, posts);
    let progressShownAt = 0;
    await p3.goto(`/giai-tri/giao-tiep/${TOPIC_ID}`);
    await waitPhase(p3, ['await'], 60_000);
    progressShownAt = Date.now();
    await expect(p3.getByText(/Tiếp tục từ chặng 3\/3: /).first()).toBeVisible();
    const s2 = await serverStages(p3);
    console.log('[TC-236] lần 2', JSON.stringify({ posts, progressShownAt, server: s2 }));
    expect(posts.some((p) => p.stage === 2 && p.t <= progressShownAt), 'stage 2 resent before the progress shows').toBe(true);
    expect(s2.filter((n) => n === 2).length, 'stage 2 recorded exactly once').toBe(1);
    expect(s2).toEqual([1, 2]);
    await evidence(p3, 'TC-236', 1);
    await openMap3d(p3);
    await expect(p3.locator('.village-label[data-item="conv3"]')).toContainText('Hôm nay 2/3');
    await evidence(p3, 'TC-236', 2);

    // 4. lần 3: as lần 2 (stage 3 aborted, page closed) but both the server clock and the device clock pass 00:00 before
    // reopening, as on a real device (test case changed 2026-12-08 after QA)
    await p3.route(STAGES, (r) => r.abort('failed'));
    await p3.goto(`/giai-tri/giao-tiep/${TOPIC_ID}`);
    await waitPhase(p3, ['await'], 60_000);
    expect((await story(p3)).stage).toBe(3);
    await playStage(p3);
    await p3.waitForTimeout(800);
    await p3.close();
    const now = Date.now();
    const DAY = 86_400_000;
    const VN = 7 * 3_600_000;
    const nextMidnight = Math.ceil((now + VN) / DAY) * DAY - VN;
    const ctl = await reopen(hv.ctx, []);
    await api(ctl, 'POST', '/api/dev/clock', { advanceMs: nextMidnight - now + 60_000 });
    // the device clock of the same browser past 00:00 too (time keeps flowing from there)
    await hv.ctx.clock.install({ time: nextMidnight + 60_000 + (Date.now() - now) });
    const posts4: { stage: number; t: number }[] = [];
    const p4 = await reopen(hv.ctx, posts4);
    await p4.goto(`/giai-tri/giao-tiep/${TOPIC_ID}`);
    await waitPhase(p4, ['await'], 60_000);
    await expect(p4.getByText('Chặng 1/3').first()).toBeVisible();
    await p4.waitForTimeout(1500);
    const st4 = await story(p4);
    console.log('[TC-236] lần 3', JSON.stringify({ posts4, stage: st4.stage, done: st4.done }));
    expect(st4.stage).toBe(1);
    expect(posts4.length, 'no stage of the previous day sent again').toBe(0);
    await evidence(p4, 'TC-236', 3);
  } finally {
    const any = await reopen(hv.ctx, []).catch(() => null);
    if (any) await call(any, 'DELETE', '/api/dev/clock');
  }
});
