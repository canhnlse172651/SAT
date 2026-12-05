import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-26.5] TC-184 keys 1 – 3 only pick the turn options; no option has data-branch or a choice-turn name', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  await expect(page.locator('.conv-option[data-branch]')).toHaveCount(0);
  const names = await page.locator('.conv-option').evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ')));
  for (const n of names) expect(n).not.toMatch(/chọn việc|hỏi thêm|Ra về/i);
  const opts = page.locator('.conv-option');
  let right = -1;
  let wrong = -1;
  for (let k = 0; k < 3; k++) {
    if ((await opts.nth(k).getAttribute('data-right')) === 'true') right = k;
    else if (wrong < 0) wrong = k;
  }
  const m0 = (await story(page)).mistakes;
  await page.keyboard.press(String(wrong + 1));
  await expect(opts.nth(wrong)).toHaveAttribute('data-state', 'wrong');
  expect((await story(page)).mistakes).toBe(m0 + 1);
  const t0 = (await story(page)).turn;
  await page.keyboard.press(String(right + 1));
  await expect(opts.nth(right)).toHaveAttribute('data-state', 'right');
  await expect.poll(async () => (await story(page)).turn, { timeout: 20_000 }).toBeGreaterThan(t0);
  await evidence(page, 'TC-184', 1);
});
