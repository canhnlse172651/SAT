import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, missionsButton, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-15.1] [023:AC-15.6] TC-075 keyboard: "Nhiệm vụ" right after "Lịch sử xu"; Tab goes "Đóng" → row buttons in order; Enter claims and the focus stays in the panel; Esc closes back to "Nhiệm vụ"',async ({ browser }) => {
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
  // AC-15.6: the focus moves to the next button in the panel (or its title when none is left), never to the page
  const where = () =>
    page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      return { tag: e?.tagName ?? 'none', text: (e?.getAttribute('aria-label') ?? e?.innerText ?? '').trim().slice(0, 40), inPanel: !!e?.closest('.missions-panel') };
    });
  const f1 = await where();
  console.log('focus after the claim:', JSON.stringify(f1));
  expect(f1.inPanel, 'focus stays in the panel after the claim').toBe(true);
  // 5. Tab: still inside the panel
  for (let k = 0; k < 6; k++) {
    await page.keyboard.press('Tab');
    expect((await where()).inPanel, `Tab ${k + 1} stays in the panel`).toBe(true);
  }
  // 6. Esc closes the panel, the focus returns to "Nhiệm vụ"
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(missionsButton(page)).toBeFocused();
  // Space activates as well
  await page.keyboard.press(' ');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(missionsButton(page)).toBeFocused();
});
