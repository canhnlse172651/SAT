import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-27.1] [022:AC-27.2] TC-192 Khách sạn opens S31 from the map and from old S29 / S30 links', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const noOld = async () => expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
  // 1. On S26 tap "Khách sạn": the chibi walks to the door, then S31 opens.
  await openMap(page);
  const item = page.getByRole('button', { name: /^Khách sạn Hôm nay/ });
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('khach-san')}$`), { timeout: 30_000 });
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Khách sạn · 酒店 jiǔdiàn' })).toBeVisible();
  await expect(page.getByText('Chặng 1/5', { exact: true })).toBeVisible();
  await noOld();
  await evidence(page, 'TC-192', 1);
  // 2. Back, then the old S29 link.
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await page.goto(TOPIC('khach-san'));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Khách sạn · 酒店 jiǔdiàn' })).toBeVisible();
  await noOld();
  // 3. The old S30 link of situation 2.2.
  await page.goto(`${TOPIC('khach-san')}/2`);
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Khách sạn · 酒店 jiǔdiàn' })).toBeVisible();
  await expect(page.getByText('Chặng 1/5', { exact: true })).toBeVisible();
  await noOld();
  await evidence(page, 'TC-192', 2);
});
