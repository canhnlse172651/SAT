import { expect, test } from '@playwright/test';
import { closeOpened, evidence, openLucky, seedHv, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:NFR-2] TC-076 a cell reacts ≤ 100 ms, a purchase shows "Đã mua …" ≤ 1 s, a box opens ≤ 100 ms (one user)', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2);
  await wallet(page, 500);
  await openLucky(page);
  // 1. tap → state (measured in the page: click to the frame that shows the change)
  const cellMs: number[] = await page.evaluate(async () => {
    const out: number[] = [];
    for (const n of [41, 42, 43, 42, 41, 43]) {
      const el = document.querySelector(`.lucky-grid [data-n="${n}"]`) as HTMLElement;
      const was = el.getAttribute('aria-selected');
      const t0 = performance.now();
      el.click();
      while (el.getAttribute('aria-selected') === was) await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => requestAnimationFrame(r));
      out.push(performance.now() - t0);
    }
    return out;
  });
  // 3. a box opens
  const boxMs: number = await page.evaluate(async () => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Cách chơi')!;
    const t0 = performance.now();
    btn.click();
    while (!document.querySelector('[role="dialog"]')) await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => requestAnimationFrame(r));
    return performance.now() - t0;
  });
  await page.getByRole('dialog', { name: 'Cách chơi' }).getByRole('button', { name: 'Tôi đã hiểu' }).click();
  // 2. "Xác nhận mua" → "Đã mua …"
  await page.locator('.lucky-grid [data-n="44"]').click();
  await page.getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Xác nhận mua số' })).toBeVisible();
  const buyMs: number = await page.evaluate(async () => {
    const btn = [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent?.trim() === 'Xác nhận mua') as HTMLElement;
    const t0 = performance.now();
    btn.click();
    while (!/^Đã mua/.test(document.querySelector('.lucky-select__msg')?.textContent ?? '')) await new Promise((r) => requestAnimationFrame(r));
    return performance.now() - t0;
  });
  console.log('cell ms', cellMs.map(Math.round), 'box ms', Math.round(boxMs), 'buy ms', Math.round(buyMs));
  await evidence(page, 'TC-076');
  expect(Math.max(...cellMs)).toBeLessThanOrEqual(100);
  expect(boxMs).toBeLessThanOrEqual(100);
  expect(buyMs).toBeLessThanOrEqual(1000);
});
