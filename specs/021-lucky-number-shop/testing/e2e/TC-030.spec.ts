import { expect, test } from '@playwright/test';
import { addDays, buyUi, cell, closeOpened, dmy, evidence, lucky, newHv, openLucky, pause, setVnTime, vnDay, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-6.3] TC-030 at 0 the draw info moves to tomorrow, "Đã mua" leaves the grid, the choice stays, "Đang quay số…"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  await openLucky(page); // rules box closed beforehand
  await pause(page, true);
  try {
    const t = await setVnTime(page, '19:59:50');
    const day = vnDay(t);
    await openLucky(page);
    await buyUi(page, [1, 2]);
    await cell(page, 3).click();
    // wait for the countdown to reach 0 (the server clock runs on)
    await expect(page.locator('.lucky-draw__day')).toHaveText(`Ngày mai · ${dmy(addDays(day, 1))}`, { timeout: 25_000 });
    // "ngay khi": within a second of the 0
    await expect(cell(page, 1)).not.toHaveAttribute('data-state', 'bought', { timeout: 1500 });
    await expect(cell(page, 2)).not.toHaveAttribute('data-state', 'bought');
    await expect(cell(page, 3)).toHaveAttribute('aria-selected', 'true');
    const l = page.locator('.lucky-latest');
    await expect(l.getByText('Đang quay số…')).toBeVisible({ timeout: 5000 });
    await expect(l.getByText(`Quay số 20:00 · ${dmy(day)}`)).toBeVisible();
    expect(await l.locator('.lucky-list[aria-label="Số của bạn"] [lang="zh-Hans"]').allInnerTexts()).toEqual(['一', '二']);
    expect((await lucky(page)).latest).toEqual({ day, status: 'drawing' });
    await expect(page.locator('.lucky-mine').getByText('Bạn chưa mua số nào cho lần quay số này.')).toBeVisible();
    await evidence(page, 'TC-030');
  } finally {
    await pause(page, false);
  }
});
