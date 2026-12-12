/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-2] TC-075 a tap shows "Đúng" / "Chưa đúng" + hint within 100 ms; Pinyin / Nghĩa apply within 100 ms', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  const measure = (sel: string, check: string) =>
    page.evaluate(
      ([s, c]) =>
        new Promise<number>((res) => {
          const el = document.querySelector<HTMLElement>(s!)!;
          const t0 = performance.now();
          el.click();
          const tick = () => (document.querySelector(c!) ? res(performance.now() - t0) : requestAnimationFrame(tick));
          tick();
        }),
      [sel, check],
    );
  const wrong = await measure('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])', '.conv-option__mark--wrong');
  const hint = await page.evaluate(() => !!document.querySelector('.conv-hint'));
  const right = await measure('.conv-option[data-right="true"][data-state="open"]', '.conv-option__mark--right');
  console.log('[TC-075] wrong', wrong, 'right', right);
  expect(hint).toBe(true);
  expect(wrong).toBeLessThanOrEqual(100);
  expect(right).toBeLessThanOrEqual(100);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  const py = await page.evaluate(
    () =>
      new Promise<number>((res) => {
        const sw = Array.from(document.querySelectorAll<HTMLElement>('[role="switch"]')).find((e) => (e.parentElement?.textContent ?? '').includes('Pinyin'))!;
        const t0 = performance.now();
        sw.click();
        const tick = () => (!document.querySelector('.story-bubble .story-line__py, .conv-option__py') ? res(performance.now() - t0) : requestAnimationFrame(tick));
        tick();
      }),
  );
  const vi = await page.evaluate(
    () =>
      new Promise<number>((res) => {
        const sw = Array.from(document.querySelectorAll<HTMLElement>('[role="switch"]')).find((e) => (e.parentElement?.textContent ?? '').includes('Nghĩa'))!;
        const t0 = performance.now();
        sw.click();
        const tick = () => (document.querySelector('.story-bubble .story-line__vi, .conv-option__vi') ? res(performance.now() - t0) : requestAnimationFrame(tick));
        tick();
      }),
  );
  console.log('[TC-075] pinyin', py, 'meaning', vi);
  expect(py).toBeLessThanOrEqual(100);
  expect(vi).toBeLessThanOrEqual(100);
  await evidence(page, 'TC-075', 1);
});
