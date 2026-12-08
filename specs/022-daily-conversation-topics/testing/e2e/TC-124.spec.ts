/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const NO3D_LINE = 'Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ.';

/** No trace of the old 2D version (V26-96): no 2D room, no 2D characters, no no-3D line. */
async function no2d(page: Page, tag: string) {
  expect(await page.locator('[data-view="2d"]').count(), `${tag}: 2D room`).toBe(0);
  expect(await page.locator('.story-stage:not(:has(canvas)) .story-name').count(), `${tag}: 2D characters (names without a 3D canvas)`).toBe(0);
  expect(await page.getByText(NO3D_LINE).count(), `${tag}: no-3D line`).toBe(0);
}

async function errorScreen(page: Page, tag: string) {
  await expect(page.locator('[data-scene3d="error"]'), `${tag}: error screen`).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
  expect(await page.locator('.conv-option').count(), `${tag}: options`).toBe(0);
  expect(await page.locator('.story-bubble').count(), `${tag}: bubbles`).toBe(0);
  await no2d(page, tag);
}

test('[022:AC-21.1] [022:AC-21.6] TC-124 Nhà hàng without 3D: no 2D version; lost 3D waits 3 s then the error; chunk failure reloads once', async ({ browser }) => {
  test.setTimeout(300_000);

  // lần 1: WebGL off
  const one = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  await one.page.goto('/giai-tri/nha-hang');
  await errorScreen(one.page, 'lần 1');
  await evidence(one.page, 'TC-124', 1);

  // lần 2: WebGL lost in the middle of stage 2, never restored
  const g = await newHv(browser, { viewport: DESKTOP });
  await g.page.goto('/giai-tri/nha-hang');
  await waitPhase(g.page, ['await'], 60_000);
  await playStage(g.page);
  await waitPhase(g.page, ['await'], 90_000);
  expect((await story(g.page)).stage).toBe(2);
  await g.page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(g.page, ['stage'], 30_000);
  await g.page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(g.page)).turn, { timeout: 20_000 }).toBeGreaterThan(0);
  await g.page.waitForTimeout(500);
  await g.page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.story-stage canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    (window as any).__lose = gl.getExtension('WEBGL_lose_context');
    (window as any).__lose.loseContext();
  });
  await g.page.waitForTimeout(1000);
  // after 1 s: no error yet, the bottom panel still there, the canvas marked lost
  expect(await g.page.locator('[data-scene3d="error"]').count(), 'lần 2 after 1 s: no error yet').toBe(0);
  await expect(g.page.locator('.story-panel').first()).toBeVisible();
  expect(await g.page.locator('.story-stage canvas').getAttribute('data-context')).toBe('lost');
  await no2d(g.page, 'lần 2 after 1 s');
  await evidence(g.page, 'TC-124', '2-lost');
  await g.page.waitForTimeout(2500);
  await errorScreen(g.page, 'lần 2 after 3,5 s');
  await evidence(g.page, 'TC-124', '2-error');
  // 4. "Quay lại", open S31 again with WebGL: stage 1 done, the half stage 2 not recorded
  await g.page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(g.page).toHaveURL(/\/giai-tri$/, { timeout: 30_000 });
  await g.page.goto('/giai-tri/nha-hang');
  await waitPhase(g.page, ['await'], 60_000);
  const st = await story(g.page);
  console.log('[TC-124] reopened', JSON.stringify({ stage: st.stage, done: st.done }));
  expect(st.stage).toBe(2);
  expect(st.done.map((d: any) => d.n)).toEqual([1]);
  await expect(g.page.getByText(/Tiếp tục từ chặng 2\/5: /).first()).toBeVisible();
  await evidence(g.page, 'TC-124', '2-resume');

  // lần 3: every load of the S31 3D chunk fails (also after the page reloads itself)
  const t = await newHv(browser, { viewport: DESKTOP });
  let chunkTries = 0;
  let navs = 0;
  const busySeen: boolean[] = [];
  await t.page.route('**/assets/story-scene-*.js', (r) => {
    chunkTries++;
    return r.abort('failed');
  });
  // documents of the app loaded in this tab, counted by the documents themselves (Playwright's 'load' event fired
  // twice for one document in the 2026-12-05 runs, see TC-241)
  t.page.on('load', () => navs++);
  await t.page.addInitScript(() => {
    try {
      if (window.top === window && location.protocol.startsWith('http')) sessionStorage.setItem('qa.docs', String(Number(sessionStorage.getItem('qa.docs') ?? 0) + 1));
    } catch {
      /* no storage */
    }
  });
  await t.page.goto('/giai-tri/nha-hang');
  // while retrying: the skeleton (aria-busy), no error screen
  for (let i = 0; i < 10; i++) {
    busySeen.push((await t.page.locator('[aria-busy="true"]').count()) > 0 && (await t.page.locator('[data-scene3d="error"]').count()) === 0);
    await t.page.waitForTimeout(150);
  }
  await errorScreen(t.page, 'lần 3');
  await t.page.waitForTimeout(3000);
  const reloadKey = await t.page.evaluate(() => sessionStorage.getItem('sat.chunkReload'));
  const docs = Number(await t.page.evaluate(() => sessionStorage.getItem('qa.docs')));
  console.log('[TC-124] lần 3', JSON.stringify({ chunkTries, navs, docs, busy: busySeen.filter(Boolean).length, reloadKey }));
  expect(busySeen.some(Boolean), 'skeleton while retrying').toBe(true);
  expect(docs, 'initial load + exactly one reload (two documents)').toBe(2);
  expect(reloadKey).not.toBeNull();
  await expect(t.page.locator('[data-scene3d="error"]')).toBeVisible();
  await evidence(t.page, 'TC-124', 3);
});
