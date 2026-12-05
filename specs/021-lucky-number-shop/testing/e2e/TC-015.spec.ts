import { type Page, expect, test } from '@playwright/test';
import {
  buyApi, buyButton, choose, closeOpened, confirmBox, drawNow, evidence, historyBox, newHv, openLucky, preset, resultBox, visibleText, waitLoaded, wallet,
} from './helpers';

test.afterEach(closeOpened);

/** Digits left once balance / price / count / date / time are taken out: they could only be lucky numbers. */
function strayDigits(text: string): string[] {
  const rest = text
    .replace(/\d{2}\/\d{2}\/\d{4}/g, ' ')
    .replace(/\d{2}:\d{2}(:\d{2})?/g, ' ')
    .replace(/[+−-]?[\d.]+ xu/g, ' ')
    .replace(/\d+\/\d+/g, ' ')
    .replace(/\d+ số/g, ' ');
  return rest.match(/\d+/g) ?? [];
}
async function titlesWithDigits(page: Page, sel: string) {
  return page.evaluate((s) => [...document.querySelectorAll(`${s} [title]`)].map((e) => e.getAttribute('title') ?? '').filter((t) => /\d/.test(t)), sel);
}

test('[021:AC-3.3] TC-015 no Arabic digits for lucky numbers anywhere on S28; balance, price, counts, dates, times stay digits', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await wallet(page, 1000);
  await openLucky(page);
  // precondition: 一, 十一 bought, Preset(1–10), the draw held
  expect((await buyApi(page, [1, 11])).status).toBe(201);
  await preset(page, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  await drawNow(page);
  await buyApi(page, [5, 50]); // tickets of the new open draw for "Vé của tôi"
  await page.reload();
  await waitLoaded(page);
  // the result box opens by itself
  await expect(resultBox(page)).toBeVisible({ timeout: 10_000 });
  const found: Record<string, string[]> = {};
  found.resultBox = strayDigits(await visibleText(page, '[role="dialog"]'));
  found.resultBoxTitles = await titlesWithDigits(page, '[role="dialog"]');
  await evidence(page, 'TC-015', 'result');
  await resultBox(page).getByRole('button', { name: 'Đóng' }).click();
  found.grid = strayDigits(await visibleText(page, '.lucky-grid'));
  found.gridTitles = await titlesWithDigits(page, '.lucky-grid');
  found.mine = strayDigits(await visibleText(page, '.lucky-mine'));
  found.latest = strayDigits(await visibleText(page, '.lucky-latest'));
  found.whole = strayDigits(await visibleText(page, '.lucky-main'));
  // hover / focus a cell: no tooltip with digits
  await page.locator('.lucky-grid [data-n="38"]').hover();
  await page.locator('.lucky-grid [data-n="38"]').focus();
  await page.waitForTimeout(800);
  found.tooltip = await page.locator('[role="tooltip"]').allInnerTexts().then((ts) => ts.filter((t) => /\d/.test(t)));
  await choose(page, [38, 7]);
  await buyButton(page).click();
  await expect(confirmBox(page)).toBeVisible();
  found.confirm = strayDigits(await visibleText(page, '[role="dialog"] .lucky-list'));
  const confirmAll = await visibleText(page, '[role="dialog"]');
  expect(confirmAll).toContain('2 số × 100 xu = 200 xu');
  await evidence(page, 'TC-015', 'confirm');
  await confirmBox(page).getByRole('button', { name: 'Hủy' }).click();
  await page.getByRole('button', { name: 'Lịch sử quay số' }).click();
  await expect(historyBox(page).locator('.lucky-history__item').first()).toBeVisible({ timeout: 10_000 });
  found.history = strayDigits(await visibleText(page, '[role="dialog"]'));
  await evidence(page, 'TC-015', 'history');
  console.log('stray digits', JSON.stringify(found));
  for (const [where, list] of Object.entries(found)) expect(list, where).toEqual([]);
  // balance, prices, counts, dates and times are still digits
  await expect(page.getByText(/^Số dư: [\d.]+ xu$/)).toBeVisible();
});
