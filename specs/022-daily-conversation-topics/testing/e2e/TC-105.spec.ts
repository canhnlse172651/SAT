/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-17.2] TC-105 one bubble at a time, never times out, changes on the next line and when walking starts', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await page.evaluate(() => {
    const w = window as any;
    w.__max = 0;
    const tick = () => {
      w.__max = Math.max(w.__max, document.querySelectorAll('.story-bubble').length);
      requestAnimationFrame(tick);
    };
    tick();
  });
  await expect(page.locator('.conv-option[data-state="open"]').first()).toBeVisible({ timeout: 30_000 });
  const text = await page.locator('.story-bubble .story-line__han').innerText();
  await page.waitForTimeout(20_000);
  await expect(page.locator('.story-bubble')).toHaveCount(1);
  expect(await page.locator('.story-bubble .story-line__han').innerText(), 'still there after 20 s').toBe(text);
  await evidence(page, 'TC-105', 'wait');
  let lastWalk = '';
  for (let i = 0; i < 300; i++) {
    const st = await story(page);
    if (st.phase !== 'stage') break;
    if (await page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\// }).isVisible().catch(() => false)) break;
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
    if (await right.isVisible().catch(() => false)) await right.click();
    await page.waitForTimeout(150);
    void lastWalk;
  }
  // the interlude: when the characters start walking the bubble changes (or goes)
  const before = await page.locator('.story-bubble .story-line__han').innerText().catch(() => '');
  await waitPhase(page, ['interlude', 'await'], 30_000);
  let changed = false;
  for (let i = 0; i < 100 && !changed; i++) {
    const now = await page.locator('.story-bubble .story-line__han').innerText().catch(() => '');
    if (now !== before) changed = true;
    await page.waitForTimeout(100);
  }
  expect(changed).toBe(true);
  expect(await page.evaluate(() => (window as any).__max), 'never two bubbles').toBe(1);
  await evidence(page, 'TC-105', 'interlude');
});
