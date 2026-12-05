/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, setOption, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.5] TC-135 one reading at a time: a new "Nghe" cancels the previous one; leaving S31 stops reading', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true, voiceEndMs: 5000 });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await setOption(page, 'Tự động đọc', false);
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ' }).click();
  await waitPhase(page, ['stage'], 30_000);
  // go to the second turn so the history holds an older line
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
  await page.waitForTimeout(1000);
  await expect.poll(async () => page.locator('.conv-option[data-state="open"]').count(), { timeout: 30_000 }).toBe(3);
  await page.evaluate(() => ((window as any).__spoken = []));
  // reading the bubble line (5 s), then "Nghe" on another line
  await page.locator('.story-bubble').getByRole('button', { name: 'Nghe', exact: true }).click();
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => (window as any).speechSynthesis.speaking)).toBe(true);
  await page.getByRole('button', { name: 'Nghe phương án 2' }).click();
  await page.waitForTimeout(400);
  // history: "Nghe" on an older line
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  const hist = page.locator('.story-history');
  await expect(hist).toBeVisible();
  await hist.getByRole('button', { name: 'Nghe', exact: true }).first().click();
  await page.waitForTimeout(400);
  const s1: any[] = await page.evaluate(() => (window as any).__spoken);
  console.log('[TC-135] spoken', JSON.stringify(s1));
  const reads = s1.map((x, i) => [x, i] as const).filter(([x]) => x !== 'cancel');
  expect(reads.length).toBe(3);
  for (let k = 1; k < reads.length; k++) {
    const between = s1.slice(reads[k - 1]![1] + 1, reads[k]![1]);
    expect(between, `reading ${k} cancelled before reading ${k + 1}`).toContain('cancel');
  }
  await evidence(page, 'TC-135', 1);
  await page.keyboard.press('Escape');
  // "Quay lại": leaving stops the reading
  await page.locator('.story-bubble').getByRole('button', { name: 'Nghe', exact: true }).click();
  await page.waitForTimeout(300);
  await page.evaluate(() => ((window as any).__spoken = []));
  await page.getByRole('button', { name: 'Quay lại' }).click();
  const leave = page.getByRole('button', { name: 'Rời đi' });
  await leave.waitFor({ timeout: 3000 }).then(() => leave.click()).catch(() => undefined);
  await expect(page).toHaveURL(/\/giai-tri$/);
  const s2: any[] = await page.evaluate(() => (window as any).__spoken ?? []);
  console.log('[TC-135] after leaving', JSON.stringify(s2));
  expect(s2).toContain('cancel');
});
