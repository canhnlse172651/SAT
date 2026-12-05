/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, MAIN_ROWS, closeExtra, closeOpened, guideButton, newHv, openMap, quizRound, setBalance, village, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.4] TC-082 the menu by keyboard: arrows, Home / End, Enter, Space, Escape, Tab, roles', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await voc30(page);
  await setBalance(page, 100);
  await quizRound(page);
  await openMap(page);
  const g = guideButton(page);
  await g.focus();
  await page.keyboard.press('Enter');
  const item = (n: string) => page.getByRole('menuitem', { name: n, exact: true });
  await expect(item('Khu trò chơi')).toBeFocused();
  for (const n of [...MAIN_ROWS.slice(1), MAIN_ROWS[0]!]) {
    await page.keyboard.press('ArrowDown');
    await expect(item(n)).toBeFocused();
  }
  await page.keyboard.press('ArrowUp');
  await expect(item('Trang trại bò sữa')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(item('Khu trò chơi')).toBeFocused();
  await page.keyboard.press('End');
  await expect(item('Trang trại bò sữa')).toBeFocused();
  // 6. roles and names (read while the menu is open)
  const menu = page.getByRole('menu', { name: 'Chỉ đường' });
  await expect(menu).toBeVisible();
  const items = menu.getByRole('menuitem');
  await expect(items).toHaveCount(8);
  for (let i = 0; i < 8; i++) {
    await expect(items.nth(i)).toHaveAccessibleName(MAIN_ROWS[i]!);
    const pos = await items.nth(i).evaluate((e) => [e.getAttribute('aria-posinset'), e.getAttribute('aria-setsize'), e.closest('li')?.parentElement?.children.length]);
    console.log('[TC-082] row', i + 1, JSON.stringify(pos));
  }
  for (const n of ['Công viên', 'Giao tiếp']) {
    await expect(item(n)).toHaveAttribute('aria-haspopup', 'menu');
    await expect(item(n)).toHaveAttribute('aria-expanded', 'false');
  }
  // 3. Home, down to "Số may mắn", Enter
  await page.keyboard.press('Home');
  for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowDown');
  await expect(item('Số may mắn')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  const d = (await village(page)).doors.lucky as number[];
  await expect.poll(async () => { const g = (await village(page)).goal; return g ? Math.hypot(g.x - d[0]!, g.z - d[1]!) : 99; }, { timeout: 3000 }).toBeLessThan(0.05);
  // 4. Space opens, Escape closes, focus back on the button
  await g.focus();
  await page.keyboard.press('Space');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(g).toBeFocused();
  // 5. Tab / Shift+Tab close the menu and move on in the Tab order
  const order = await page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex]:not([tabindex="-1"])')].filter((e) => !e.hasAttribute('disabled') && e.offsetParent !== null && e.tabIndex >= 0);
    const i = all.findIndex((e) => e.getAttribute('aria-label') === 'Chỉ đường');
    return [all[i - 1]?.getAttribute('aria-label') ?? all[i - 1]?.textContent, all[i + 1]?.getAttribute('aria-label') ?? all[i + 1]?.textContent];
  });
  console.log('[TC-082] tab neighbours', JSON.stringify(order));
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(menu).toBeHidden();
  const after = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent);
  expect(after).toBe(order[1]);
  await g.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(menu).toBeHidden();
  const before = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent);
  expect(before).toBe(order[0]);
});
