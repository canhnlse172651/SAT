/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.4] TC-095 the companion follows within 1.5 m, sits with you; tapping companion / guest: "Bây giờ hãy nói chuyện với {vai}."', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'nha-hang', 1);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  const box = (await page.locator('.story-stage').boundingBox())!;
  // px per metre: the 18 m room spans at most the scene width (the scene shows more than the room)
  const pxPerM = box.width / 18;
  let a = await anchors(page);
  expect(Math.hypot(a.friend.x - a.you.x, a.friend.y - a.you.y), 'seated together after stage 1').toBeLessThan(1.5 * pxPerM);
  const pts = [a['meet:door'], a['meet:cashier'], a['meet:kitchen']];
  for (const [i, p] of pts.entries()) {
    await page.mouse.click(box.x + p.x, box.y + p.y + 6);
    await page.waitForTimeout(300);
    await waitPhase(page, ['await'], 15_000);
    await page.waitForTimeout(1200);
    a = await anchors(page);
    const dist = Math.hypot(a.friend.x - a.you.x, a.friend.y - a.you.y) / pxPerM;
    console.log('[TC-095]', i, dist.toFixed(2), 'm');
    expect(dist, `stop ${i}`).toBeLessThanOrEqual(1.5);
  }
  await evidence(page, 'TC-095', 1);
  const role = (await page.getByRole('button', { name: /^Nói chuyện với / }).last().innerText()).replace('Nói chuyện với ', '').trim();
  for (const who of ['friend', 'guest1']) {
    // the HV has stopped: the QA anchors refresh at most every 250 ms, so two samples 600 ms apart must agree
    await expect.poll(async () => { const p = (await anchors(page)).you; await page.waitForTimeout(600); const q = (await anchors(page)).you; return Math.hypot(p.x - q.x, p.y - q.y); }, { timeout: 15_000 }).toBeLessThan(1);
    a = await anchors(page);
    if (!a[who]) continue;
    const before = a.you;
    await page.mouse.click(box.x + a[who].x, box.y + (a[who].y + a[who].head) / 2);
    console.log('[TC-095] after tap on', who, (await story(page)).phase);
    await evidence(page, 'TC-095', `tap-${who}`);
    await expect(page.locator('.story-panel').last()).toContainText(`Bây giờ hãy nói chuyện với ${role}.`);
    await page.waitForTimeout(800);
    const after = (await anchors(page)).you;
    expect(Math.hypot(after.x - before.x, after.y - before.y), `${who}: stands still`).toBeLessThan(3);
    expect((await story(page)).phase).toBe('await');
  }
  await evidence(page, 'TC-095', 2);
});
