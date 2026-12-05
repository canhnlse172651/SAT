import { expect, test } from '@playwright/test';
import { PHONE, TEMPLE, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

// V26-95: "Chùa" is item #17 — right after "Sân bay" (#15), "Ga tàu" (#16), right before "Nhà sinh hoạt cộng đồng" (#18),
// "Trang trại bò sữa" (#19).
test('[024:AC-2.4] TC-011 "Chùa" is item #17 of the equivalent list (after Sân bay, Ga tàu; before Nhà sinh hoạt cộng đồng, Trang trại bò sữa) and opens S32 at once', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  // 1. the equivalent list (keyboard), read the order of the items
  const list = page.getByRole('list', { name: 'Công trình trên bản đồ' });
  const items = list.getByRole('button');
  const names = await items.evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim()));
  console.log('items', JSON.stringify(names.map((n, i) => `${i + 1}:${n.split('.')[0]}`)));
  const idx = names.findIndex((n) => n.startsWith('Chùa'));
  expect(idx + 1, 'position of "Chùa"').toBe(17);
  expect(names[idx - 2]?.startsWith('Sân bay')).toBe(true);
  expect(names[idx - 1]?.startsWith('Ga tàu')).toBe(true);
  expect(names[idx + 1]?.startsWith('Nhà sinh hoạt cộng đồng')).toBe(true);
  expect(names[idx + 2]?.startsWith('Trang trại bò sữa')).toBe(true);
  const item = items.nth(idx);
  await expect(item).toHaveAccessibleName('Chùa. Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô.');
  // reach it with the keyboard: from the first item, Tab through the list
  await items.first().focus();
  for (let i = 0; i < idx; i++) await page.keyboard.press('Tab');
  await expect(item).toBeFocused();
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
