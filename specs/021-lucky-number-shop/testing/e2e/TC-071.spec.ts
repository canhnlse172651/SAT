import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, PHONE, cell, closeOpened, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

const focusedN = (page: Page) => page.evaluate(() => Number((document.activeElement as HTMLElement | null)?.dataset?.n ?? 0));

test('[021:AC-16.1] TC-071 keyboard: one Tab stop for the grid, arrows by the layout shown, Home / End, Enter / Space', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  for (const vp of [DESKTOP, PHONE]) {
    await page.setViewportSize(vp);
    await openLucky(page);
    const cols = vp.width >= 768 ? 10 : 5;
    // 1. Tab from the top to the end
    // from the start of the page: its first control, "Quay lại"
    await page.getByRole('button', { name: 'Quay lại' }).focus();
    const stops: string[] = ['Quay lại'];
    for (let k = 0; k < 40; k++) {
      await page.keyboard.press('Tab');
      const d = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement | null;
        if (!e || e === document.body) return 'body';
        return e.getAttribute('role') === 'gridcell' ? 'cell' : (e.getAttribute('aria-label') ?? e.innerText ?? e.tagName).trim().slice(0, 30);
      });
      stops.push(d);
      if (d === 'body' || d === 'Quay lại') break;
    }
    console.log(vp.width, stops.join(' | '));
    expect(stops.filter((s) => s === 'cell')).toHaveLength(1);
    for (const name of ['Quay lại', 'Lịch sử quay số', 'Cách chơi']) expect(stops.some((s) => s.includes(name)), name).toBe(true);
    // 2. arrows
    await cell(page, 1).focus();
    await page.keyboard.press('ArrowDown');
    expect(await focusedN(page)).toBe(1 + cols);
    await page.keyboard.press('ArrowRight');
    expect(await focusedN(page)).toBe(2 + cols);
    await page.keyboard.press('ArrowLeft');
    expect(await focusedN(page)).toBe(1 + cols);
    await page.keyboard.press('ArrowUp');
    expect(await focusedN(page)).toBe(1);
    await cell(page, cols + 3).focus();
    await page.keyboard.press('Home');
    expect(await focusedN(page)).toBe(cols + 1);
    await page.keyboard.press('End');
    expect(await focusedN(page)).toBe(2 * cols);
    // 3. Enter / Space
    await page.keyboard.press('Enter');
    await expect(cell(page, 2 * cols)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Space');
    await expect(cell(page, 2 * cols)).toHaveAttribute('aria-selected', 'false');
    await evidence(page, 'TC-071', vp.width);
  }
});
