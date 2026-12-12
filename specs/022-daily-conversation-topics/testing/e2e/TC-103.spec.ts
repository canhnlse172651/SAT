/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-16.6] TC-103 taps do nothing during a stage and an interlude; every scripted move takes ≤ 8 s', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]').first()).toBeVisible({ timeout: 30_000 });
  const box = (await page.locator('.story-stage').boundingBox())!;
  // during the stage: a floor tap and a tap on the chef
  const a0 = await anchors(page);
  await page.mouse.click(box.x + a0['meet:table'].x, box.y + a0['meet:table'].y);
  await page.mouse.click(box.x + a0.chef.x, box.y + (a0.chef.y + a0.chef.head) / 2);
  await page.waitForTimeout(800);
  const a1 = await anchors(page);
  expect(Math.hypot(a1.you.x - a0.you.x, a1.you.y - a0.you.y), 'nothing happens in a stage').toBeLessThan(3);
  expect((await story(page)).phase).toBe('stage');
  // finish stage 1, then the interlude: tap; time the scripted moves
  for (let i = 0; i < 300; i++) {
    const st = await story(page);
    if (st.phase !== 'stage') break;
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
    if (await right.isVisible().catch(() => false)) await right.click();
    await page.waitForTimeout(150);
  }
  // the restaurant script moves the HV during stage 1 too (after line 3): measure moves from here on
  const moves: number[] = [];
  let moving = false;
  let start = 0;
  let prev = await anchors(page);
  let tapped = false;
  for (let i = 0; i < 400; i++) {
    const st = await story(page);
    const a = await anchors(page);
    const m = ['you', 'waiter', 'friend'].some((w) => a[w] && prev[w] && Math.hypot(a[w].x - prev[w].x, a[w].y - prev[w].y) > 0.8);
    const now = Date.now();
    if (m && !moving) { moving = true; start = now; }
    if (!m && moving) { moving = false; moves.push(now - start); }
    if (st.phase === 'interlude' && !tapped) {
      tapped = true;
      await page.mouse.click(box.x + a['meet:door'].x, box.y + a['meet:door'].y);
      await evidence(page, 'TC-103', 'interlude');
    }
    prev = a;
    if (st.phase === 'await' && i > 5) break;
    await page.waitForTimeout(100);
  }
  console.log('[TC-103] moves', moves);
  const st = await story(page);
  expect(st.phase).toBe('await');
  expect(st.stage).toBe(2);
  for (const m of moves) expect(m).toBeLessThanOrEqual(8000);
});
