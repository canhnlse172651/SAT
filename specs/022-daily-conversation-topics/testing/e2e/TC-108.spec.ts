/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, historyText, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-17.5] TC-108 restaurant stage 1 under the S30 rules: order, wrong + hint + retry, auto reading, last line 不客气，菜马上就来。', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  let turn = 0;
  let last = -1;
  for (let i = 0; i < 300; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== 1) break;
    if (await page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\// }).isVisible().catch(() => false)) break;
    if ((await page.locator('.conv-option[data-state="open"]').count()) === 3 && st.turn !== last) {
      last = st.turn;
      turn++;
      if (turn === 2) {
        await page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first().click();
        await expect(page.locator('.conv-hint .conv-hint__title')).toContainText('Chưa đúng');
        await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(2);
      }
      await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
    }
    await page.waitForTimeout(150);
  }
  const h = await historyText(page);
  const lines = await page.locator('.story-history__line .story-line__han').allInnerTexts();
  expect(lines[lines.length - 1]?.trim()).toBe('不客气，菜马上就来。');
  const spoken = (await page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel').map((x: any) => x.text);
  const npc = await page.locator('.story-history__line--other .story-line__han').allInnerTexts();
  for (const l of npc) expect(spoken, `read: ${l}`).toContain(l.trim());
  expect(h.length).toBeGreaterThan(0);
  await evidence(page, 'TC-108', 1);
});
