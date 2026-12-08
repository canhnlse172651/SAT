import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, newHv, openTemple, temple, waitYou } from './helpers';

test.afterEach(closeOpened);

/** Presses Tab until the focused element's accessible text is `name`; returns the names passed on the way. */
async function tabTo(page: import('@playwright/test').Page, name: string, max = 20) {
  const seen: string[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      return e ? (e.getAttribute('aria-label') ?? e.innerText ?? '').trim() : '';
    });
    seen.push(f);
    if (f === name) return seen;
  }
  throw new Error(`"${name}" not reached by Tab: ${JSON.stringify(seen)}`);
}

// V26-101 (2026-12-08): AC-15.2 dropped "Vào chánh điện", "Ra sân chùa" and the area-change announcement.
test('[024:AC-15.2] [024:NFR-8] TC-101 keyboard only: Tab order "Quay lại" → … → the panel buttons; Enter walks / sits / bows / stands; the status region reads each change', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await page.evaluate(() => {
    const w = window as unknown as { __said: string[] };
    w.__said = [];
    const st = document.querySelector('[role="status"].sr-only') ?? document.querySelector('[role="status"]');
    new MutationObserver(() => {
      const t = st?.textContent?.trim();
      if (t) w.__said.push(t);
    }).observe(st!, { childList: true, subtree: true, characterData: true });
  });
  // Tab order from the top of the page
  await page.locator('body').click({ position: { x: 2, y: 2 } }).catch(() => undefined);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const order: string[] = [];
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => ((document.activeElement as HTMLElement | null)?.innerText ?? '').trim()));
  }
  console.log('Tab order', JSON.stringify(order));
  // V26-101: S32 opens in the hall — "Quay lại" → "Lời cầu nguyện của tôi" → the bottom panel; no "Vào chánh điện" / "Ra sân chùa"
  expect(order.slice(0, 3)).toEqual(['Quay lại', 'Lời cầu nguyện của tôi', 'Ngồi vào bồ đoàn']);
  expect(order).not.toContain('Vào chánh điện');
  expect(order).not.toContain('Ra sân chùa');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await evidence(page, 'TC-101', 1);
  // 1. Tab tới "Ngồi vào bồ đoàn", Enter
  const t2 = await tabTo(page, 'Ngồi vào bồ đoàn');
  await page.keyboard.press('Enter');
  await waitYou(page, (s) => s.you?.pose === 'kneel', 30_000);
  await page.waitForTimeout(800);
  await evidence(page, 'TC-101', 2);
  // 2. "Lạy Phật"
  const t3 = await tabTo(page, 'Lạy Phật');
  await page.keyboard.press('Enter');
  await expect.poll(async () => page.evaluate(() => (window as unknown as { __said: string[] }).__said), { timeout: 15_000 }).toContain('Bạn đã lạy Phật.');
  // 3. "Đứng dậy"
  await expect(page.getByRole('button', { name: 'Lạy Phật' })).toBeEnabled({ timeout: 10_000 });
  const t4 = await tabTo(page, 'Đứng dậy');
  await page.keyboard.press('Enter');
  await waitYou(page, (s) => s.you?.pose === 'stand');
  await evidence(page, 'TC-101', 3);
  const said = await page.evaluate(() => (window as unknown as { __said: string[] }).__said);
  console.log('tabs', JSON.stringify({ t2, t3, t4 }), 'said', JSON.stringify(said));
  // the panel buttons come after "Quay lại" (and "Lời cầu nguyện của tôi") in the order shown
  for (const t of [t2, t3, t4]) expect(t.length).toBeLessThanOrEqual(6);
  expect(said).toEqual(expect.arrayContaining(['Bạn đã ngồi vào bồ đoàn.', 'Bạn đã lạy Phật.']));
  // V26-101: no area change, so no "Bạn đang ở Chánh điện."
  expect(said).not.toContain('Bạn đang ở Chánh điện.');
  expect((await temple(page)).area).toBe('hall');
});
