import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-13.5] TC-072 "Rời câu chuyện?" traps focus, Esc = "Ở lại" and returns focus to "Quay lại"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  const back = page.getByRole('button', { name: 'Quay lại' });
  await back.focus();
  await page.keyboard.press('Enter');
  const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog')).first();
  await expect(dlg).toBeVisible();
  await expect(dlg.getByText('Rời câu chuyện?')).toBeVisible();
  await expect(page.getByText('Rời tình huống?')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (document.activeElement?.textContent ?? '').trim())).toBe('Rời câu chuyện?');
  await evidence(page, 'TC-072', 1);
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    expect(await dlg.evaluate((d) => d.contains(document.activeElement)), `tab ${i}`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dlg).toHaveCount(0);
  await expect(back).toBeFocused();
  expect((await story(page)).phase).toBe('stage');
});
