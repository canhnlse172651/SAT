import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-18.3] TC-111 "Tùy chọn": Pinyin, Nghĩa, Tự động đọc (voice only), "Bắt đầu lại từ đầu"; closes outside / Esc; applies at once', async ({ browser }) => {
  test.setTimeout(150_000);
  for (const voice of [true, false]) {
    const { page, ctx } = await newHv(browser, { viewport: DESKTOP, voice });
    if (!voice)
      await page.addInitScript(() => {
        const s = window.speechSynthesis;
        if (s) Object.defineProperty(s, 'getVoices', { value: () => [], configurable: true });
      });
    await page.goto('/giai-tri/nha-hang');
    await waitPhase(page, ['await']);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage']);
    await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
    await page.getByRole('button', { name: 'Tùy chọn' }).click();
    const box = page.locator('.story-menu__box');
    await expect(box).toBeVisible();
    await expect(box.getByRole('switch', { name: 'Pinyin' })).toBeVisible();
    await expect(box.getByRole('switch', { name: 'Nghĩa' })).toBeVisible();
    await expect(box.getByRole('switch', { name: 'Tự động đọc' })).toHaveCount(voice ? 1 : 0);
    await expect(box.getByRole('button', { name: 'Bắt đầu lại từ đầu' })).toBeVisible();
    // applies at once
    await box.getByRole('switch', { name: 'Pinyin' }).click();
    await expect(page.locator('.story-bubble .story-line__py, .conv-option__py')).toHaveCount(0);
    await box.getByRole('switch', { name: 'Nghĩa' }).click();
    await expect(page.locator('.conv-option__vi')).toHaveCount(3);
    await evidence(page, 'TC-111', voice ? 'voice' : 'novoice');
    await page.mouse.click(5, 300);
    await expect(box).toHaveCount(0);
    await page.getByRole('button', { name: 'Tùy chọn' }).click();
    await expect(box).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(box).toHaveCount(0);
    await ctx.close();
  }
});
