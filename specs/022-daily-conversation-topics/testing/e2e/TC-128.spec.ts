/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, playStage, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

/** Screenshot of a box around a character's anchor (page px). */
async function around(page: Page, who: string) {
  const a = (await anchors(page))[who];
  const box = (await page.locator('.story-stage').boundingBox())!;
  const w = 90;
  const h = 130;
  const x = Math.max(box.x, box.x + a.x - w / 2);
  const y = Math.max(box.y, box.y + a.y - h);
  return page.screenshot({ clip: { x, y, width: w, height: h } });
}

test('[022:AC-21.5] [022:AC-21.7] TC-128 a slow device (< 20 fps): nothing stops moving, the HV walks, no notice, everything usable', async ({ browser }) => {
  test.setTimeout(600_000);
  // test case (changed 2026-12-08 after QA): a new HV with stages 1 – 2 of Nhà hàng done (API) — at stage 1 the HV already
  // stands at the meeting point "Cửa vào", so the walk is measured on the way to the chef at stage 3
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'nha-hang', 2);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await'], 60_000);
  expect((await story(page)).stage, 'stage 3 awaits').toBe(3);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });
  // 1. wait > 5 s: still stays false
  const stills: boolean[] = [];
  for (let i = 0; i < 6; i++) {
    stills.push((await story(page)).still);
    await page.waitForTimeout(1000);
  }
  // 2. "Nói chuyện với Đầu bếp": the HV walks to the kitchen counter through intermediate points
  const a0 = (await anchors(page)).you;
  await page.getByRole('button', { name: 'Nói chuyện với Đầu bếp' }).click();
  const path: { x: number; y: number }[] = [];
  for (let i = 0; i < 100; i++) {
    const st = await story(page);
    stills.push(st.still);
    path.push((await anchors(page)).you);
    if (st.phase === 'stage' && path.length > 3) {
      const l = path.length;
      if (Math.hypot(path[l - 1]!.x - path[l - 2]!.x, path[l - 1]!.y - path[l - 2]!.y) < 0.5) break;
    }
    await page.waitForTimeout(200);
  }
  const end = path[path.length - 1]!;
  const mids = path.filter(
    (p) => Math.hypot(p.x - a0.x, p.y - a0.y) > 3 && Math.hypot(p.x - end.x, p.y - end.y) > 3,
  );
  const distinct = new Set(mids.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`)).size;
  // 3. the chef keeps moving (two pictures 1 s apart differ)
  const c1 = await around(page, 'chef');
  await page.waitForTimeout(1000);
  const c2 = await around(page, 'chef');
  await evidence(page, 'TC-128', 1);
  await page.waitForTimeout(8000);
  stills.push((await story(page)).still);
  const toasts = await page.locator('.toast, [role="alert"]').count();
  const err = await page.getByText(/Không tải được hình 3D/).count();
  console.log('[TC-128]', JSON.stringify({ stills: [...new Set(stills)], start: a0, end, samples: path.length, intermediate: distinct, chefDiffers: !c1.equals(c2), toasts, err }));
  expect(stills.every((s) => s === false), 'still = false throughout').toBe(true);
  expect.soft(distinct, '≥ 3 intermediate positions of the HV walk').toBeGreaterThanOrEqual(3);
  expect(c1.equals(c2), 'the chef keeps moving').toBe(false);
  expect(toasts, 'no notice').toBe(0);
  expect(err, 'no error').toBe(0);
  // 4. learn all of stage 3 (still throttled)
  expect((await story(page)).stage).toBe(3);
  await playStage(page);
  await expect(page.getByText(/^Đã xong chặng 3\/5/).first()).toBeVisible({ timeout: 180_000 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await evidence(page, 'TC-128', 2);
});
