import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, openPrayer, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.3] TC-041 empty / blank prayer: send off, "Hãy viết lời cầu nguyện trước khi gửi." once the field had the focus', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD });
  await openPrayer(page);
  const box = prayerBox(page);
  const send = box.getByRole('button', { name: 'Gửi lời cầu nguyện' });
  const hint = box.getByText('Hãy viết lời cầu nguyện trước khi gửi.', { exact: true });
  await expect(send).toBeDisabled();
  // 1. Nhấp ô rồi Tab ra
  await prayerField(page).click();
  await page.keyboard.press('Tab');
  await expect(send).toBeDisabled();
  await expect(hint).toBeVisible();
  await evidence(page, 'TC-041', 1);
  // 2. Gõ chỉ khoảng trắng / xuống dòng
  await prayerField(page).click();
  await page.keyboard.type('   ');
  await page.keyboard.press('Enter');
  await page.keyboard.type('  ');
  await page.keyboard.press('Enter');
  const v = await prayerField(page).inputValue();
  expect(v.trim()).toBe('');
  expect(v.length).toBeGreaterThan(0);
  await expect(send).toBeDisabled();
  await expect(hint).toBeVisible();
  await evidence(page, 'TC-041', 2);
});
