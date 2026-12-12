/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, story, waitPhase, watchBubbles } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-6.1] TC-031 the right reply 两位。: "Đúng" (icon + text) 0.5 – 1 s, bubble over the HV chibi, options gone, story goes on', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const opt = page.locator('.conv-option', { hasText: '两位。' });
  await expect(opt).toBeVisible({ timeout: 30_000 });
  await watchBubbles(page);
  // measure how long the "Đúng" mark shows
  await page.evaluate(() => {
    const w = window as any;
    w.__mark = { on: 0, off: 0, icon: false, text: '' };
    const tick = () => {
      const m = document.querySelector<HTMLElement>('.conv-option__mark--right');
      if (m && !w.__mark.on) {
        w.__mark.on = performance.now();
        w.__mark.icon = !!m.querySelector('svg');
        w.__mark.text = m.textContent ?? '';
      }
      if (!m && w.__mark.on && !w.__mark.off) w.__mark.off = performance.now();
      if (!w.__mark.off) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await opt.click();
  await page.waitForTimeout(200);
  await evidence(page, 'TC-031', 'mark');
  await expect.poll(() => page.evaluate(() => (window as any).__mark.off), { timeout: 5000 }).toBeGreaterThan(0);
  const mark = await page.evaluate(() => (window as any).__mark);
  const shown = mark.off - mark.on;
  console.log('[TC-031] mark', Math.round(shown), mark.text);
  expect(mark.icon).toBe(true);
  expect(mark.text).toContain('Đúng');
  expect(shown).toBeGreaterThanOrEqual(450);
  expect(shown).toBeLessThanOrEqual(1100);
  const b = await page.evaluate(() => (window as any).__bubbles);
  expect(b.some((x: any) => x.who === 'you' && x.han.includes('两位'))).toBe(true);
  await expect(page.locator('.conv-option', { hasText: '二位。' })).toHaveCount(0);
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  await evidence(page, 'TC-031', 'next');
});
