/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, playStage, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-13.3] TC-070 the live region announces each new line with the role, Đúng / Chưa đúng + hint, "Đã xong chặng"', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(page, ['await']);
  await page.evaluate(() => {
    const w = window as any;
    w.__live = [];
    const seen = new WeakMap<Node, string>();
    const scan = () => {
      for (const el of Array.from(document.querySelectorAll('[aria-live]'))) {
        const t = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
        if (t && seen.get(el) !== t) {
          seen.set(el, t);
          w.__live.push(t);
        }
      }
    };
    new MutationObserver(scan).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await playStage(page, { wrongFirst: true });
  await waitPhase(page, ['await'], 90_000);
  await playStage(page, { wrongFirst: true });
  await page.waitForTimeout(1500);
  const live: string[] = await page.evaluate(() => (window as any).__live);
  console.log('[TC-070]', live.join('\n'));
  expect(live.some((t) => /^Đã xong chặng 1\/3: .+/.test(t))).toBe(true);
  expect(live.some((t) => /^Đã xong chặng 2\/3: .+/.test(t))).toBe(true);
  expect(live.some((t) => /Chưa đúng/.test(t) && t.length > 12), 'Chưa đúng + hint').toBe(true);
  expect(live.some((t) => /(^|\. )Đúng/.test(t))).toBe(true);
  expect(live.some((t) => /Nhân viên|工作人员/.test(t)), 'a line with its role').toBe(true);
  // no old line read again: a line announcement is never repeated right away
  const lines = live.filter((t) => /[一-鿿]/.test(t));
  for (let i = 1; i < lines.length; i++) expect(lines[i], 'not re-read').not.toBe(lines[i - 1]);
  expect(live.join(' ')).not.toMatch(/Rời tình huống|Bạn đã hoàn thành tình huống/);
  await evidence(page, 'TC-070', 1);
});
