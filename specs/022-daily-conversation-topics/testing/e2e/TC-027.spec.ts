import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-5.2] TC-027 a turn: Vietnamese prompt, exactly 3 options (1 right), Hanzi + pinyin buttons, order changes between runs', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  const orders: string[] = [];
  for (let k = 0; k < 4; k++) {
    await waitPhase(page, ['await']);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage']);
    const opts = page.locator('.conv-option');
    await expect(opts.first()).toBeVisible({ timeout: 30_000 });
    await expect(opts).toHaveCount(3);
    await expect(page.locator('.conv-option[data-right="true"]')).toHaveCount(1);
    for (let i = 0; i < 3; i++) {
      await expect(opts.nth(i)).toHaveJSProperty('tagName', 'BUTTON');
      await expect(opts.nth(i).locator('.conv-option__han')).not.toBeEmpty();
      await expect(opts.nth(i).locator('.conv-option__py')).not.toBeEmpty();
    }
    if (k === 0) {
      // a prompt only when the script has one (turn 1 follows the receptionist's line)
      await evidence(page, 'TC-027', 1);
    }
    orders.push((await opts.locator('.conv-option__han').allInnerTexts()).join('|'));
    // restart from the start
    await page.getByRole('button', { name: 'Tùy chọn' }).click();
    await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
    const ok = page.getByRole('button', { name: 'Bắt đầu lại', exact: true });
    if (await ok.isVisible().catch(() => false)) await ok.click();
  }
  console.log('[TC-027]', orders);
  expect(new Set(orders.map((o) => o.split('|').sort().join('|'))).size, 'same 3 options').toBe(1);
  expect(new Set(orders).size, 'the order changes').toBeGreaterThan(1);
});
