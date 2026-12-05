import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, openMap3d, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-5] TC-078 without colour: "Đúng", "Chưa đúng", "Đã hoàn thành", "Hôm nay {k}/{n}" in words; focus visible', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = 'html { filter: grayscale(1) !important; }';
      document.head.appendChild(s);
    });
  });
  await stagesViaApi(page, 'ga-tau-san-bay', 3);
  await openMap3d(page);
  await expect(page.locator('.village-label[data-item="station"] .village-label__count')).toHaveText('Hôm nay 3/3');
  await evidence(page, 'TC-078', 'map');
  await page.goto(TOPIC('ga-tau-san-bay'));
  await waitPhase(page, ['await', 'finished', 'review']);
  await expect(page.getByText(/Đã hoàn thành · Lần tốt nhất: \d+ lỗi/)).toBeVisible();
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  // keyboard through the turn: focus ring visible
  const talk = page.getByRole('button', { name: /^Nói chuyện với / }).last();
  await talk.focus();
  await page.keyboard.press('Enter');
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  const ring = await page.evaluate(() => {
    const e = document.activeElement as HTMLElement;
    const cs = getComputedStyle(e);
    return { cls: e.className, outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, shadow: cs.boxShadow !== 'none' };
  });
  console.log('[TC-078] focus', JSON.stringify(ring));
  expect(ring.outline || ring.shadow, 'focus visible').toBe(true);
  const wrongIdx = await page.locator('.conv-option').evaluateAll((els) => els.findIndex((e) => e.getAttribute('data-right') !== 'true'));
  await page.keyboard.press(String(wrongIdx + 1));
  await expect(page.locator('.conv-option__mark--wrong')).toContainText('Chưa đúng');
  const rightIdx = await page.locator('.conv-option').evaluateAll((els) => els.findIndex((e) => e.getAttribute('data-right') === 'true'));
  await page.keyboard.press(String(rightIdx + 1));
  await expect(page.locator('.conv-option__mark--right')).toContainText('Đúng');
  await evidence(page, 'TC-078', 'turn');
  expect((await story(page)).phase).toBe('stage');
  await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
});
