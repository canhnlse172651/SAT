import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, myPrayers, openPrayer, panelMessage, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-8.1] TC-047 Hanzi, emoji and a line break are kept; spaces at both ends dropped', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD });
  await openPrayer(page);
  // 1. Gõ "  南无阿弥陀佛 🙏\nCầu cho mẹ khỏe  "
  await prayerField(page).click();
  await page.keyboard.type('  南无阿弥陀佛 ');
  await page.keyboard.insertText('🙏');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Cầu cho mẹ khỏe  ');
  await expect(prayerField(page)).toHaveValue('  南无阿弥陀佛 🙏\nCầu cho mẹ khỏe  ');
  await evidence(page, 'TC-047', 1);
  // 2. Gửi
  await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  await expect(panelMessage(page)).toHaveText('Lời cầu nguyện của bạn đã được gửi.');
  const mine = await myPrayers(page);
  expect(mine.map((p) => p.text)).toEqual(['南无阿弥陀佛 🙏\nCầu cho mẹ khỏe']);
  // read back in "Lời cầu nguyện của tôi" with its line break
  await page.getByRole('button', { name: 'Lời cầu nguyện của tôi' }).click();
  const item = page.locator('.temple-mine__text').first();
  await expect(item).toHaveText('南无阿弥陀佛 🙏\nCầu cho mẹ khỏe', { useInnerText: true });
  await evidence(page, 'TC-047', 2);
});
