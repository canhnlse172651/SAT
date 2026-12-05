/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, historyText, newHv, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.2] TC-040 "Nghe" on line 3 while line 1 is read: cancel first, one line at a time', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true, voiceEndMs: 3000 });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await setOption(page, 'Tự động đọc', false);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  for (let i = 0; i < 100 && (await page.locator('.story-history__line').count().catch(() => 0)) < 3; i++) {
    if ((await story(page)).turn >= 3) break;
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
    if (await right.isVisible().catch(() => false)) await right.click();
    await page.waitForTimeout(250);
  }
  await historyText(page);
  const lines = page.locator('.story-history__line');
  expect(await lines.count()).toBeGreaterThanOrEqual(3);
  await page.evaluate(() => ((window as any).__spoken = []));
  await lines.nth(0).getByRole('button', { name: 'Nghe', exact: true }).click();
  await lines.nth(2).getByRole('button', { name: 'Nghe', exact: true }).click();
  await page.waitForTimeout(300);
  const s = await page.evaluate(() => (window as any).__spoken);
  console.log('[TC-040]', JSON.stringify(s));
  const i1 = s.findIndex((x: any) => x !== 'cancel');
  const i3 = s.findIndex((x: any, i: number) => i > i1 && x !== 'cancel');
  expect(i1).toBeGreaterThanOrEqual(0);
  expect(i3).toBeGreaterThan(i1);
  expect(s.slice(i1 + 1, i3), 'cancel before line 3').toContain('cancel');
  await evidence(page, 'TC-040', 1);
});
