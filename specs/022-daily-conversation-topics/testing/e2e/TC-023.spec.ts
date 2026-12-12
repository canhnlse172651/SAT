import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, historyText, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-4.3] TC-023 old S30 link 2.3: lines as one bubble above the speaker, history in "Lịch sử hội thoại"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/giao-tiep/khach-san/3');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').first().click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  await expect(page.locator('.story-bubble')).toHaveCount(1);
  await expect(page.locator('.story-bubble').first()).toHaveAttribute('data-speaker', /.+/);
  await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
  await evidence(page, 'TC-023', 1);
  const h = await historyText(page);
  expect(h.length).toBeGreaterThan(10);
  await evidence(page, 'TC-023', 2);
});
