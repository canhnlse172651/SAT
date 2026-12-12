/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import {
  HD, MAP_CANVAS, PHONE, QUIZ, RUNNER, blockChunk, clientEvents, closeExtra, closeOpened, expectError3d, loseContext, newHv, openMap, quietMap, voc30,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const KEYS = ['coarse', 'dpr', 'height', 'kind', 'reason', 'screen', 'ua', 'width'];

function checkBody(b: any, screen: string, reason: string, who: { id: string; name: string }) {
  expect(Object.keys(b).sort()).toEqual(KEYS);
  expect(b.kind).toBe('scene3dError');
  expect(b.screen).toBe(screen);
  expect(b.reason).toBe(reason);
  expect(typeof b.dpr).toBe('number');
  expect(Number.isInteger(b.width) && Number.isInteger(b.height)).toBe(true);
  expect(typeof b.coarse).toBe('boolean');
  expect(b.ua).toMatch(/^[A-Za-z]+ [A-Za-z]+ \d+$/);
  expect(b.ua.length).toBeLessThanOrEqual(40);
  const raw = JSON.stringify(b);
  for (const bad of [who.id, who.name, '@', 'http', 'Mozilla', '/giai-tri']) expect(raw.includes(bad), `no "${bad}" in the body`).toBe(false);
}

async function oneShow(page: Page, events: any[], screen: string, reason: string, who: { id: string; name: string }) {
  await expectError3d(page, 30_000);
  await page.waitForTimeout(5000);
  console.log(`[TC-113] ${screen} ${reason}:`, JSON.stringify(events.map((e) => e.body)));
  expect(events).toHaveLength(1);
  checkBody(events[0].body, screen, reason, who);
}

test('[019:AC-11.12] TC-113 each 3D error screen reports once: screen, reason, device class — no personal data', async ({ browser }) => {
  test.setTimeout(420_000);
  // (a) no WebGL — S26, then straight /giai-tri/ai-la-trieu-phu
  for (const [screen, path] of [['S26', '/giai-tri'], ['S27', QUIZ]] as const) {
    const h = await newHv(browser, { viewport: PHONE, noWebGL: true });
    await voc30(h.page);
    await quietMap(h.page);
    const ev = clientEvents(h.page);
    await h.page.goto(path);
    await oneShow(h.page, ev, screen, 'noWebGL', h);
    if (screen === 'S26') {
      // 2. on the failed S26: resize, "Lịch sử xu" open / close → no further report
      await h.page.setViewportSize(HD);
      await h.page.waitForTimeout(800);
      await h.page.getByRole('button', { name: 'Lịch sử xu' }).click();
      await expect(h.page.getByRole('dialog')).toBeVisible();
      await h.page.keyboard.press('Escape');
      await h.page.waitForTimeout(2000);
      expect(ev, 'no new report after resize / Lịch sử xu').toHaveLength(1);
    }
    await h.ctx.close();
  }
  // (b) every chunk load blocked — S26 (city-scene), S27 (preview-scene)
  for (const [screen, chunk, path] of [['S26', 'city-scene', '/giai-tri'], ['S27', 'preview-scene', RUNNER]] as const) {
    const h = await newHv(browser, { viewport: PHONE });
    await voc30(h.page);
    await quietMap(h.page);
    await blockChunk(h.page, chunk, Infinity);
    const ev = clientEvents(h.page);
    await h.page.goto(path);
    await oneShow(h.page, ev, screen, 'chunk', h);
    await h.ctx.close();
  }
  // (c) a lost 3D context that never comes back — S26, S27
  for (const [screen, sel] of [['S26', MAP_CANVAS], ['S27', '.chibi-stage canvas']] as const) {
    const h = await newHv(browser, { viewport: PHONE });
    await voc30(h.page);
    if (screen === 'S26') await openMap(h.page);
    else {
      await h.page.goto(RUNNER);
      await expect(h.page.locator(sel)).toBeVisible({ timeout: 30_000 });
      await h.page.waitForTimeout(1000);
    }
    const ev = clientEvents(h.page);
    await loseContext(h.page, sel);
    await oneShow(h.page, ev, screen, 'contextLost', h);
    await h.ctx.close();
  }
  // 3. the report answers 500 on one (a): the error screen stays as it is, nothing else for the HV
  const h = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await quietMap(h.page);
  await h.page.route('**/api/client-events', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}' }));
  const ev = clientEvents(h.page);
  await h.page.goto('/giai-tri');
  await expectError3d(h.page, 30_000);
  await h.page.waitForTimeout(3000);
  expect(ev).toHaveLength(1);
  await expectError3d(h.page);
  await expect(h.page.locator('[role="alert"]')).toHaveCount(1); // only the error line itself
  await expect(h.page.locator('.toast, [class*="toast"] [role="status"]')).toHaveCount(0);
  await expect(h.page).toHaveURL(/\/giai-tri$/);
});
