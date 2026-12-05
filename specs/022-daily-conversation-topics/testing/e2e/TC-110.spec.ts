/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-18.2] TC-110 "Nghe" beside option 2 reads it at rate 1 without choosing it; no voice → no button', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await setOption(page, 'Tự động đọc', false);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  const han = (await page.locator('.conv-option').nth(1).locator('.conv-option__han').innerText()).trim();
  const m0 = (await story(page)).mistakes;
  await page.evaluate(() => ((window as any).__spoken = []));
  await page.getByRole('button', { name: 'Nghe phương án 2' }).click();
  await page.waitForTimeout(600);
  const s = (await page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel');
  expect(s).toEqual([{ text: han, rate: 1, lang: 'zh-CN' }]);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3);
  expect((await story(page)).mistakes).toBe(m0);
  await evidence(page, 'TC-110', 1);
  // no voice
  const nv = await newHv(browser, { viewport: DESKTOP });
  await nv.page.addInitScript(() => {
    const s2 = window.speechSynthesis;
    if (s2) Object.defineProperty(s2, 'getVoices', { value: () => [], configurable: true });
  });
  await nv.page.goto('/giai-tri/nha-hang');
  await waitPhase(nv.page, ['await']);
  await nv.page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(nv.page, ['stage']);
  await expect(nv.page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  await expect(nv.page.getByRole('button', { name: /^Nghe phương án/ })).toHaveCount(0);
});
