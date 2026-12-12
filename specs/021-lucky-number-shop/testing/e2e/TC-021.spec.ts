import { expect, test } from '@playwright/test';
import { DESKTOP, buyButton, buyUi, choose, closeOpened, evidence, newHv, openLucky, selectBar, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-4.4] TC-021 the selection bar: "Đã chọn {n}/{m}", "Tổng: … xu", "Mua"; docked at the bottom below 1024 px', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await wallet(page, 2000);
  await openLucky(page);
  const bar = selectBar(page);
  await expect(bar.locator('.lucky-select__count')).toHaveText('Đã chọn 0/10');
  await expect(bar.locator('.lucky-select__total')).toHaveText('Tổng: 0 xu');
  await expect(buyButton(page)).toBeDisabled();
  await choose(page, [1, 2, 3]);
  await expect(bar.locator('.lucky-select__count')).toHaveText('Đã chọn 3/10');
  await expect(bar.locator('.lucky-select__total')).toHaveText('Tổng: 300 xu');
  await choose(page, [4, 5, 6, 7, 8, 9, 10]);
  await expect(bar.locator('.lucky-select__total')).toHaveText('Tổng: 1.000 xu');
  await evidence(page, 'TC-021', 'ten');
  await choose(page, [5, 6, 7, 8, 9, 10]); // back to 4 chosen
  await buyButton(page).click();
  await page.getByRole('dialog', { name: 'Xác nhận mua số' }).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toContainText('Đã mua 4 số');
  await expect(bar.locator('.lucky-select__count')).toHaveText('Đã chọn 0/6');
  void buyUi;
  for (const w of [390, 1023]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.waitForTimeout(300);
    for (const pos of ['top', 'bottom']) {
      await page.evaluate((p) => window.scrollTo(0, p === 'top' ? 0 : document.documentElement.scrollHeight), pos);
      await page.locator('.lucky-main').evaluate((m, p) => { m.scrollTop = p === 'top' ? 0 : m.scrollHeight; }, pos);
      await page.waitForTimeout(300);
      const b = (await bar.boundingBox())!;
      expect(Math.abs(b.y + b.height - 800), `${w}px ${pos}: bar bottom`).toBeLessThanOrEqual(2);
      await expect(buyButton(page)).toBeInViewport();
      await evidence(page, 'TC-021', `${w}-${pos}`);
    }
  }
});
