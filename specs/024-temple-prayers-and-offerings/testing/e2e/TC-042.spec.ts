import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, myPrayers, openPrayer, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.4] TC-042 leaving a written prayer asks "Bỏ lời cầu nguyện đang viết?"; "Tiếp tục viết" keeps it, "Bỏ" drops it', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD });
  await openPrayer(page);
  await prayerField(page).fill('Bình an');
  const ask = page.getByRole('alertdialog', { name: 'Bỏ lời cầu nguyện đang viết?' });
  // 1. "Hủy"
  await prayerBox(page).getByRole('button', { name: 'Hủy' }).click();
  await expect(ask).toBeVisible();
  await expect(ask.getByRole('button', { name: 'Tiếp tục viết' })).toBeVisible();
  await expect(ask.getByRole('button', { name: 'Bỏ', exact: true })).toBeVisible();
  await evidence(page, 'TC-042', 1);
  // 2. "Tiếp tục viết"
  await ask.getByRole('button', { name: 'Tiếp tục viết' }).click();
  await expect(ask).toHaveCount(0);
  await expect(prayerField(page)).toHaveValue('Bình an');
  await evidence(page, 'TC-042', 2);
  // 3. Esc
  await prayerField(page).focus();
  await page.keyboard.press('Escape');
  await expect(ask).toBeVisible();
  await evidence(page, 'TC-042', 3);
  // 4. "Bỏ"
  await ask.getByRole('button', { name: 'Bỏ', exact: true }).click();
  await expect(ask).toHaveCount(0);
  await expect(prayerBox(page)).toHaveCount(0);
  expect(await myPrayers(page)).toEqual([]);
  await evidence(page, 'TC-042', 4);
});
