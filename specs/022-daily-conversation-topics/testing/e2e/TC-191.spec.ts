import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, playAll, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-11.10] TC-191 Siêu thị & chợ: "Tổng kết" → "Từ mới" grouped by stage, no "Mở đầu" part', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('sieu-thi-cho'));
  await waitPhase(page, ['await']);
  await playAll(page);
  const review = page.locator('.story-review');
  await expect(review.getByText('Từ mới').first()).toBeVisible();
  const wordParts = review.locator('.story-review__part').filter({ has: page.locator('.conv-review__words') });
  const heads = (await wordParts.locator('.story-review__h').allInnerTexts()).map((s) => s.trim());
  console.log('[TC-191] new-word parts', JSON.stringify(heads));
  expect(heads.length).toBeGreaterThan(0);
  for (const h of heads) expect(h).toMatch(/^Chặng [1-3] · /);
  expect([...new Set(heads)].length).toBe(heads.length);
  await expect(review.getByText(/Mở đầu/)).toHaveCount(0);
  await evidence(page, 'TC-191', 1);
});
