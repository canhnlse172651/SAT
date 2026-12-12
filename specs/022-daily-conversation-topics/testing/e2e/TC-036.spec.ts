import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, historyText, newHv, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-7.1] TC-036 "Pinyin" off / "Nghĩa" on apply at once to the bubble, the history and the options', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  // reach turn 3
  for (let i = 0; i < 200; i++) {
    const st = await story(page);
    if (st.turn >= 3 && (await page.locator('.conv-option[data-state="open"]').count()) === 3) break;
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
    if (await right.isVisible().catch(() => false)) await right.click();
    await page.waitForTimeout(200);
  }
  await historyText(page);
  await expect(page.locator('.story-history .story-line__py').first()).toBeVisible();
  // 1. Pinyin off
  await setOption(page, 'Pinyin', false);
  await expect(page.locator('.story-bubble .story-line__py')).toHaveCount(0);
  await expect(page.locator('.story-history .story-line__py')).toHaveCount(0);
  await expect(page.locator('.conv-option__py')).toHaveCount(0);
  await evidence(page, 'TC-036', 1);
  // 2. Nghĩa on
  await setOption(page, 'Nghĩa', true);
  const hl = await page.locator('.story-history__line').count();
  await expect(page.locator('.story-history__line .story-line__vi')).toHaveCount(hl);
  await expect(page.locator('.conv-option__vi')).toHaveCount(3);
  if (await page.locator('.story-bubble').isVisible().catch(() => false)) await expect(page.locator('.story-bubble .story-line__vi')).toHaveCount(1);
  await evidence(page, 'TC-036', 2);
});
