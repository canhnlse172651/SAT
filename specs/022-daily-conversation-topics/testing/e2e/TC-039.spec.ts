/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, setOption, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.1] TC-039 "Nghe" / "Nghe chậm" read the Hanzi at rate 1 / 0.6 with the zh-CN voice, never zh-HK', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true, voiceHK: true });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await setOption(page, 'Tự động đọc', false);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const bubble = page.locator('.story-bubble');
  await expect(bubble).toBeVisible();
  await expect(bubble.getByRole('button', { name: 'Nghe', exact: true })).toBeVisible();
  await expect(bubble.getByRole('button', { name: 'Nghe chậm' })).toBeVisible();
  const han = (await bubble.locator('.story-line__han').innerText()).trim();
  await page.evaluate(() => ((window as any).__spoken = []));
  await bubble.getByRole('button', { name: 'Nghe', exact: true }).click();
  await page.waitForTimeout(600);
  await bubble.getByRole('button', { name: 'Nghe chậm' }).click();
  await page.waitForTimeout(600);
  const spoken = (await page.evaluate(() => (window as any).__spoken)).filter((s: any) => s !== 'cancel');
  console.log('[TC-039]', JSON.stringify(spoken));
  expect(spoken.length).toBe(2);
  expect(spoken[0]).toMatchObject({ text: han, rate: 1, lang: 'zh-CN' });
  expect(spoken[1]).toMatchObject({ text: han, lang: 'zh-CN' });
  expect(spoken[1].rate).toBeCloseTo(0.6, 2);
  await evidence(page, 'TC-039', 1);
});
