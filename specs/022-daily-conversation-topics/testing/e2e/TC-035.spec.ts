/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase, watchBubbles } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-6.5] TC-035 a fast double tap on the right reply then a wrong one: one HV bubble, no extra mistake', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('san-bay'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]').first()).toBeVisible({ timeout: 30_000 });
  await watchBubbles(page);
  const m0 = (await story(page)).mistakes;
  const right = page.locator('.conv-option[data-right="true"]');
  const wrong = page.locator('.conv-option:not([data-right="true"])').first();
  const rb = (await right.boundingBox())!;
  const wb = (await wrong.boundingBox())!;
  await page.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2);
  await page.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2);
  await page.mouse.click(wb.x + wb.width / 2, wb.y + wb.height / 2);
  await page.waitForTimeout(1500);
  const b = await page.evaluate(() => (window as any).__bubbles);
  expect(b.filter((x: any) => x.who === 'you').length).toBe(1);
  expect((await story(page)).mistakes).toBe(m0);
  await evidence(page, 'TC-035', 1);
});
