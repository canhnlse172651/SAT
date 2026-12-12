/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

async function lose(page: Page) {
  await page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.story-stage canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    (window as any).__lose = gl.getExtension('WEBGL_lose_context');
    (window as any).__lose.loseContext();
  });
}
async function restore(page: Page) {
  await page.evaluate(() => (window as any).__lose.restoreContext());
}
const ctxState = (page: Page) => page.locator('.story-stage canvas').getAttribute('data-context');
const bubbleText = async (page: Page) =>
  (await page.locator('.story-bubble').count()) ? (await page.locator('.story-bubble').first().innerText()).replace(/\s+/g, ' ') : '';

async function whileLost(page: Page, tag: string) {
  expect(await ctxState(page), `${tag}: data-context lost`).toBe('lost');
  await expect(page.getByRole('button', { name: 'Quay lại' }).first(), `${tag}: top bar`).toBeVisible();
  await expect(page.locator('.story-panel').first(), `${tag}: bottom panel`).toBeVisible();
  expect(await page.locator('[data-scene3d="error"]').count(), `${tag}: no error`).toBe(0);
}
async function afterRestore(page: Page, tag: string) {
  await expect.poll(() => ctxState(page), { timeout: 5000 }).toBe('restored');
  expect(await page.locator('[data-scene3d="error"]').count(), `${tag}: no error`).toBe(0);
  expect(await page.evaluate(() => (window as any).__noReload), `${tag}: page not reloaded`).toBe(1);
}

test('[022:AC-21.8] TC-240 a lost 3D context restored within 3 s: the story goes on unchanged, no error, no reload, stage saved once', async ({ browser }) => {
  test.setTimeout(360_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  const posts: any[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/conversation/story/stages') && r.method() === 'POST') posts.push(r.postDataJSON());
  });
  await page.goto('/giai-tri/giao-tiep/khach-san');
  await waitPhase(page, ['await'], 60_000);
  await page.evaluate(() => ((window as any).__noReload = 1));
  await page.waitForTimeout(1000);

  // a. waiting for stage 1 (marker on Lễ tân): lost, restored after 1 s
  const a0 = await story(page);
  await lose(page);
  await page.waitForTimeout(300);
  await whileLost(page, 'a');
  await expect(page.getByRole('button', { name: 'Nói chuyện với Lễ tân' })).toBeEnabled();
  await page.waitForTimeout(700);
  await restore(page);
  await afterRestore(page, 'a');
  const a1 = await story(page);
  console.log('[TC-240] a', JSON.stringify({ before: [a0.stage, a0.turn, a0.mistakes, a0.at, a0.phase], after: [a1.stage, a1.turn, a1.mistakes, a1.at, a1.phase] }));
  expect([a1.stage, a1.turn, a1.mistakes, a1.at, a1.phase]).toEqual([a0.stage, a0.turn, a0.mistakes, a0.at, a0.phase]);
  await expect(page.locator('.story-marker')).toHaveCount(1);
  await evidence(page, 'TC-240', 'a');

  // b. "Nói chuyện với Lễ tân", lost while walking, restored after 2 s
  await page.getByRole('button', { name: 'Nói chuyện với Lễ tân' }).click();
  const phaseAtLoss = (await story(page)).phase;
  await lose(page);
  await page.waitForTimeout(300);
  await whileLost(page, 'b');
  await page.waitForTimeout(1700);
  await restore(page);
  await afterRestore(page, 'b');
  await waitPhase(page, ['stage'], 30_000);
  const b1 = await story(page);
  console.log('[TC-240] b', JSON.stringify({ phaseAtLoss, after: [b1.stage, b1.turn, b1.mistakes, b1.at, b1.phase] }));
  expect(b1.stage).toBe(1);
  await evidence(page, 'TC-240', 'b');

  // c. mid stage 1: one right turn, one wrong pick, then lost; an option picked while lost; restored after 2,5 s
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThan(b1.turn);
  const turnAfterFirst = (await story(page)).turn;
  await page.locator('.conv-option:not([data-right="true"])[data-state="open"]').first().click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).mistakes, { timeout: 10_000 }).toBe(1);
  const c0 = await story(page);
  const bub0 = await bubbleText(page);
  await lose(page);
  await page.waitForTimeout(300);
  await whileLost(page, 'c');
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 10_000 });
  await page.waitForTimeout(2200);
  await restore(page);
  await afterRestore(page, 'c');
  await page.waitForTimeout(500);
  const c1 = await story(page);
  console.log('[TC-240] c', JSON.stringify({ turnAfterFirst, before: [c0.stage, c0.turn, c0.mistakes, c0.at], bubble: bub0, after: [c1.stage, c1.turn, c1.mistakes, c1.at], bubbleAfter: await bubbleText(page) }));
  expect(c1.stage).toBe(1);
  expect(c1.mistakes, 'the mistake kept').toBe(1);
  expect(c1.turn, 'the option picked while lost counted').toBeGreaterThan(c0.turn);
  expect(c1.at).toBe(c0.at);
  await evidence(page, 'TC-240', 'c');

  // 4. the rest of stage 1
  await playStage(page);
  await expect(page.getByText(/^Đã xong chặng 1\/5/).first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(2500);
  console.log('[TC-240] posts', JSON.stringify(posts));
  expect(posts.filter((p) => p.stage === 1), 'stage 1 sent exactly once').toHaveLength(1);
  expect(await page.evaluate(() => (window as any).__noReload)).toBe(1);
  await evidence(page, 'TC-240', 'done');
});
