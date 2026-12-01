import { expect, test } from '@playwright/test';
import { PHONE, TEMPLE, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.4] TC-011 "Chùa" is the last item of the equivalent list and opens S32 at once', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  // 1. the equivalent list (keyboard)
  const list = page.getByRole('list', { name: 'Công trình trên bản đồ' });
  const items = list.getByRole('button');
  const n = await items.count();
  const last = items.nth(n - 1);
  await expect(last).toHaveAccessibleName('Chùa. Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô.');
  // reach it with the keyboard: from the first item, Tab through the list
  await items.first().focus();
  for (let i = 1; i < n; i++) await page.keyboard.press('Tab');
  await expect(last).toBeFocused();
  const before = (await village(page)).player;
  await evidence(page, 'TC-011', 1);
  // 2. Chọn mục "Chùa" → S32 at once (no walk)
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`));
  expect(Date.now() - t0).toBeLessThan(3000);
  expect(before.walking).toBe(false);
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  await evidence(page, 'TC-011', 2);
});
