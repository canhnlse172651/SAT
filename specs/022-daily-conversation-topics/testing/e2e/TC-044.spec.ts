import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.6] TC-044 a reading error: "Không đọc được câu này. Hãy thử lại." beside the line, learning goes on', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true, voiceError: true });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await setOption(page, 'Tự động đọc', false);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const bubble = page.locator('.story-bubble');
  await bubble.getByRole('button', { name: 'Nghe', exact: true }).click();
  await expect(bubble.locator('.story-line__err')).toHaveText('Không đọc được câu này. Hãy thử lại.');
  await evidence(page, 'TC-044', 1);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
});
