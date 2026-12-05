import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-21.2] TC-184 món có tiêu điểm bàn phím được làm nổi trong gian hàng 3D', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  let name = '';
  for (let k = 0; k < 30 && !/ xu, |Đã sở hữu/.test(name); k++) {
    await page.keyboard.press('Tab');
    name = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  }
  for (let k = 0; k < 10 && !name.startsWith('Mũ phù thủy,'); k++) {
    await page.keyboard.press('ArrowRight');
    name = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  }
  expect(name.startsWith('Mũ phù thủy,')).toBe(true);
  await expect(booth).toHaveAttribute('data-highlight', 'hat:witch');
  const ring = await page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement as HTMLElement);
    return { outline: `${cs.outlineStyle} ${cs.outlineWidth}`, shadow: cs.boxShadow };
  });
  console.log('focus', JSON.stringify(ring));
  expect(ring.outline.startsWith('none') && ring.shadow === 'none').toBe(false);
  await page.waitForTimeout(500);
  await evidence(page, 'TC-184');
});
