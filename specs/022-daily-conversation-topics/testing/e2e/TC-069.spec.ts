import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, historyText, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

/** The accessible name as computed by Chromium (the accessibility tree). */
async function accName(o: import('@playwright/test').Locator): Promise<string> {
  const snap = await o.ariaSnapshot();
  const m = snap.match(/button "(.*)"/);
  return (m?.[1] ?? snap).replace(/\s+/g, ' ').trim();
}

test('[022:AC-13.2] TC-069 lang of Hanzi / pinyin, accessible names of the options before and after a choice', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  await expect(page.locator('.story-bubble .story-line__han')).toHaveAttribute('lang', 'zh-Hans');
  await expect(page.locator('.story-bubble .story-line__py')).toHaveAttribute('lang', 'zh-Latn-pinyin');
  for (const o of await page.locator('.conv-option').all()) {
    await expect(o.locator('.conv-option__han')).toHaveAttribute('lang', 'zh-Hans');
    await expect(o.locator('.conv-option__py')).toHaveAttribute('lang', 'zh-Latn-pinyin');
  }
  const names: string[] = [];
  for (let k = 0; k < 3; k++) {
    const o = page.locator('.conv-option').nth(k);
    const han = (await o.locator('.conv-option__han').innerText()).trim();
    const py = (await o.locator('.conv-option__py').innerText()).trim();
    names.push(han);
    await expect.poll(async () => (await accName(o)).replace(/\s+,/g, ',')).toBe(`Phương án ${k + 1}, ${han}, ${py}`);
  }
  const wrong = page.locator('.conv-option:not([data-right="true"])').first();
  await wrong.click();
  await expect(wrong).toHaveAccessibleName(/, Chưa đúng$/);
  const right = page.locator('.conv-option[data-right="true"]');
  await right.click();
  await expect(right).toHaveAccessibleName(/, Đúng$/, { timeout: 2000 });
  await historyText(page);
  await expect(page.locator('.story-history .story-line__han').first()).toHaveAttribute('lang', 'zh-Hans');
  await expect(page.locator('.story-history .story-line__py').first()).toHaveAttribute('lang', 'zh-Latn-pinyin');
  await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
  await evidence(page, 'TC-069', 1);
});
