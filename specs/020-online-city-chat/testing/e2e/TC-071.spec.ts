import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { dismissBoxes, api, blockedDialog, channelIcon, channelInput, channelTab, chatIcon, chatTab, city, closeOpened, evidence, foldButton, inviteBox, menu, onlineButton, openCity, optionsButton, panel, postAll, rawJoin, row, state } from './helpers';

test.afterEach(closeOpened);

/** Presses Tab (or Shift+Tab) until `loc` has the focus — keyboard only. */
async function tabTo(page: Page, loc: Locator, max = 300, back = false) {
  for (let i = 0; i < max; i++) {
    if (await loc.evaluate((el) => el === document.activeElement).catch(() => false)) return;
    await page.keyboard.press(back ? 'Shift+Tab' : 'Tab');
  }
  throw new Error(`could not reach ${loc} with Tab`);
}
/** The focused element shows a focus ring. */
async function ringed(loc: Locator) {
  const s = await loc.evaluate((el) => {
    const c = getComputedStyle(el);
    return { o: c.outlineStyle, w: c.outlineWidth, b: c.boxShadow };
  });
  expect(s.o !== 'none' && s.w !== '0px' ? true : s.b !== 'none', `focus ring ${JSON.stringify(s)}`).toBe(true);
}

test('[020:AC-11.1] TC-071 everything works from the keyboard with a visible focus and readable names: list → invite, round button with its badge count, tabs with arrows, "Tùy chọn" menu (Esc closes only it), "Thu gọn", round private button, "Danh sách chặn", rules box', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  await api(a!.page, 'POST', '/api/dev/city/rules/reset').catch(() => undefined);
  await openCity(b!.page);
  const C = { hv: c!, cid: await rawJoin(c!) };
  // 4b. rules box from the keyboard (A has not accepted yet)
  await openCity(a!.page, { keepRules: true });
  const rules = a!.page.getByRole('dialog', { name: 'Quy tắc trò chuyện' });
  await expect(rules).toBeVisible();
  const ok = rules.getByRole('button', { name: 'Tôi đã hiểu' });
  await tabTo(a!.page, ok);
  await ringed(ok);
  await a!.page.keyboard.press('Enter');
  await expect(rules).toHaveCount(0);
  await expect.poll(async () => (await state(a!.page)).rules).toBe('ok');
  await dismissBoxes(a!.page); // 023's daily box follows the rules box
  // B (well, C) sends 2 channel messages while A's panel is closed
  await postAll([C], ['Kênh 1']);
  await postAll([C], ['Kênh 2']);
  // 2. round "Kênh chung": name with the badge count, Enter opens with focus on the tab
  await tabTo(a!.page, channelIcon(a!.page));
  await ringed(channelIcon(a!.page));
  await expect(channelIcon(a!.page)).toHaveAccessibleName('Kênh chung, 2 tin nhắn mới');
  await a!.page.keyboard.press('Enter');
  await expect(panel(a!.page)).toBeVisible();
  await expect(channelTab(a!.page)).toBeFocused();
  await tabTo(a!.page, channelInput(a!.page));
  await a!.page.keyboard.type('Gõ bằng bàn phím');
  await a!.page.keyboard.press('Enter');
  await expect(channelInput(a!.page)).toHaveValue('');
  await a!.page.keyboard.press('Escape');
  await expect(panel(a!.page)).toBeHidden();
  await expect(channelIcon(a!.page)).toBeFocused();
  await a!.page.keyboard.press('Space');
  await expect(panel(a!.page)).toBeVisible();
  await a!.page.keyboard.press('Escape');
  await evidence(a!.page, 'TC-071', 1);
  // 1. "Đang online" → list → "Trò chuyện" with B
  await tabTo(a!.page, onlineButton(a!.page), 300, true);
  await ringed(onlineButton(a!.page));
  await a!.page.keyboard.press('Enter');
  const chatB = row(a!.page, b!.id).getByRole('button', { name: 'Trò chuyện', exact: true });
  await tabTo(a!.page, chatB);
  await a!.page.keyboard.press('Enter');
  await expect(inviteBox(b!.page)).toBeVisible();
  await expect(inviteBox(b!.page).getByRole('button', { name: 'Đồng ý' })).toBeFocused(); // AC-11.2: focus moves to "Đồng ý"
  await b!.page.keyboard.press('Enter');
  await expect.poll(async () => (await state(a!.page)).chat?.with).toBe(b!.id);
  // 3. tabs with arrows
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await chatTab(a!.page).focus();
  await a!.page.keyboard.press('ArrowLeft');
  await expect(channelTab(a!.page)).toBeFocused();
  await expect(channelTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await a!.page.keyboard.press('ArrowRight');
  await expect(chatTab(a!.page)).toBeFocused();
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await expect(chatTab(a!.page)).toHaveAccessibleName(/^Trò chuyện với Lê Bích/);
  // "Tùy chọn": Enter, ArrowDown, Esc closes only the menu
  await tabTo(a!.page, optionsButton(a!.page));
  await ringed(optionsButton(a!.page));
  await a!.page.keyboard.press('Enter');
  await expect(menu(a!.page)).toBeVisible();
  await a!.page.keyboard.press('ArrowDown');
  await expect(menu(a!.page).getByRole('menuitem').nth(1)).toBeFocused();
  await a!.page.keyboard.press('Escape');
  await expect(menu(a!.page)).toHaveCount(0);
  await expect(panel(a!.page)).toBeVisible();
  await expect(optionsButton(a!.page)).toBeFocused();
  // "Thu gọn" by Enter
  await tabTo(a!.page, foldButton(a!.page));
  await a!.page.keyboard.press('Enter');
  await expect(panel(a!.page)).toBeHidden();
  // round private button
  await tabTo(a!.page, chatIcon(a!.page));
  await expect(chatIcon(a!.page)).toHaveAccessibleName(/^Trò chuyện với Lê Bích/);
  await a!.page.keyboard.press('Enter');
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  // 4a. "Danh sách chặn" through "Tùy chọn" (on the channel tab)
  await channelTab(a!.page).focus();
  await a!.page.keyboard.press('Enter');
  await tabTo(a!.page, optionsButton(a!.page));
  await a!.page.keyboard.press('Enter');
  await expect(menu(a!.page).getByRole('menuitem', { name: 'Danh sách chặn' })).toBeFocused();
  await a!.page.keyboard.press('Enter');
  await expect(blockedDialog(a!.page)).toBeVisible();
  await evidence(a!.page, 'TC-071', 2);
});
