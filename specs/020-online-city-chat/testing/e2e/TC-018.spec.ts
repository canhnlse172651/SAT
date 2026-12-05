import { expect, test } from '@playwright/test';
import { HD, PHONE, channelIcon, channelInput, channelTab, city, closeOpened, evidence, foldButton, menu, openCity, optionsButton, panel, sendButton } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.1] TC-018 "Kênh chung" round button bottom-left (tooltip on hover / focus) opens the panel with its tab, options, note, list, input, counter, "Gửi"; "Tùy chọn" → "Danh sách chặn" — 3D and 2D', async ({ browser }) => {
  test.setTimeout(240_000);
  const configs = [{ viewport: HD }, { viewport: PHONE }, { viewport: HD, noWebGL: true }];
  const { hvs } = await city(browser, ['', '', ''], configs);
  for (let i = 0; i < hvs.length; i++) {
    const page = hvs[i]!.page;
    const vp = configs[i]!.viewport;
    await openCity(page);
    // 1. round button
    const icon = channelIcon(page);
    await expect(icon).toBeVisible();
    await expect(icon).toHaveAccessibleName('Kênh chung');
    await expect(icon.locator('svg')).toHaveCount(1);
    const b = (await icon.boundingBox())!;
    expect(b.x, 'left edge').toBeLessThan(40);
    expect(vp.height - (b.y + b.height), 'bottom edge').toBeLessThan(40);
    const tip = icon.locator('.city-round__tip');
    await icon.hover();
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText('Kênh chung');
    await page.mouse.move(vp.width / 2, 10);
    await icon.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(icon).toBeFocused();
    await expect(tip).toBeVisible();
    await evidence(page, 'TC-018', `${i + 1}a`);
    // 2. open the panel
    await icon.click();
    await expect(panel(page)).toBeVisible();
    await expect(channelTab(page)).toHaveAttribute('aria-selected', 'true');
    await expect(channelTab(page)).toHaveAccessibleName('Kênh chung');
    await expect(optionsButton(page)).toBeVisible();
    await expect(foldButton(page)).toBeVisible();
    await expect(panel(page).getByText('Tin nhắn Kênh chung được giữ 24 giờ.', { exact: true })).toBeVisible();
    await expect(panel(page).getByRole('list', { name: 'Tin nhắn Kênh chung' })).toBeAttached();
    await expect(channelInput(page)).toHaveAttribute('placeholder', 'Nhập tin nhắn…');
    await expect(panel(page).getByText('0/200', { exact: true }).first()).toBeVisible();
    await expect(sendButton(page)).toHaveAccessibleName('Gửi');
    const sb = (await sendButton(page).boundingBox())!;
    expect(Math.abs(sb.width - sb.height), 'round').toBeLessThanOrEqual(2);
    // 3. "Tùy chọn"
    await optionsButton(page).click();
    await expect(menu(page).getByRole('menuitem', { name: 'Danh sách chặn' })).toBeVisible();
    await evidence(page, 'TC-018', `${i + 1}b`);
  }
});
