import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, missionsButton, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-15.1] TC-075 keyboard: "Nhiệm vụ" right after "Lịch sử xu"; Tab goes "Đóng" → row buttons in order; Enter claims; Esc closes', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(page);
  // 1. Tab to "Lịch sử xu", then Tab
  const hist = page.getByRole('button', { name: 'Lịch sử xu' });
  await hist.focus();
  await expect(hist).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(missionsButton(page)).toBeFocused();
  // 2. Enter
  await page.keyboard.press('Enter');
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  await expect(panel).toBeVisible();
  // 3. Tab inside the panel
  const order: string[] = [];
  for (let k = 0; k < 4; k++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      const row = e?.closest('[data-mission]')?.getAttribute('data-mission') ?? '';
      return `${e?.getAttribute('aria-label') ?? e?.innerText.trim()}${row ? `@${row}` : ''}`;
    }));
  }
  console.log('tab order', order.join(' → '));
  expect(order.slice(0, 4)).toEqual(['Đóng', 'Đi tới@topic@khach-san', 'Đi tới@temple', 'Nhận thưởng@run-1']);
  // 4. Enter on "Nhận thưởng"
  await page.keyboard.press('Enter');
  await expect(panel.locator('.missions-panel__line')).toHaveText('+30 xu đã được cộng vào ví.');
  await evidence(page, 'TC-075', 1);
  // Space works as well: "Đóng" by Space after Shift+Tab back to it
  // 5. Esc
  console.log('focus after the claim:', await page.evaluate(() => { const e = document.activeElement as HTMLElement | null; return e ? `${e.tagName}.${e.className} in panel=${!!e.closest('.missions-panel')}` : 'none'; }));
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await page.keyboard.press(' ');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
});
