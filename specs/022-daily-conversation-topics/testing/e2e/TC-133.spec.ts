/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, playStage, setOption, waitPhase, watchBubbles } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.3] TC-133 "Tự động đọc" on: every new line, interlude line and right reply is read; off: nothing is read', async ({ browser }) => {
  test.setTimeout(300_000);
  // on (default)
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Tự động đọc' })).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await watchBubbles(page);
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ' }).click();
  await playStage(page);
  await waitPhase(page, ['await'], 90_000);
  await page.waitForTimeout(1000);
  const bubbles: any[] = await page.evaluate(() => (window as any).__bubbles);
  const spoken: string[] = (await page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel').map((x: any) => x.text);
  console.log('[TC-133] bubbles', bubbles.length, JSON.stringify(bubbles.map((b) => `${b.who}:${b.han}`)));
  console.log('[TC-133] spoken', spoken.length, JSON.stringify(spoken));
  expect(bubbles.length).toBeGreaterThan(5);
  const norm = (s: string) => s.replace(/\s+/g, '');
  for (const b of bubbles) expect(spoken.map(norm), `read: ${b.who} ${b.han}`).toContain(norm(b.han));
  expect(bubbles.some((b) => b.who === 'you'), 'right replies of the HV').toBe(true);
  await evidence(page, 'TC-133', 1);
  // off
  const off = await newHv(browser, { viewport: DESKTOP, voice: true });
  await off.page.goto('/giai-tri/nha-hang');
  await waitPhase(off.page, ['await']);
  expect(await setOption(off.page, 'Tự động đọc', false)).toBe(true);
  await off.page.evaluate(() => ((window as any).__spoken = []));
  await off.page.getByRole('button', { name: 'Nói chuyện với Phục vụ' }).click();
  await playStage(off.page);
  await waitPhase(off.page, ['await'], 90_000);
  const spokenOff = (await off.page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel');
  expect(spokenOff, 'nothing read automatically').toEqual([]);
  await evidence(off.page, 'TC-133', 2);
});
