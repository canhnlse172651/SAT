/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, newHv, playAll, story, village, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-9.1] [022:AC-9.2] [022:AC-9.3] [022:AC-9.4] [022:AC-9.5] TC-045 TC-046 TC-047 TC-048 TC-049 the story summary replaces the S30 summary', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  // TC-045: old S30 link → S31, learn 3 stages → "Xem tổng kết"
  await page.goto('/giai-tri/giao-tiep/ngan-hang-buu-dien/1');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await waitPhase(page, ['await']);
  await playAll(page);
  const review = page.locator('.story-review');
  await expect(review.getByText('Bạn đã hoàn thành câu chuyện Ngân hàng & bưu điện!')).toBeVisible();
  await expect(page.getByText(/Bạn đã hoàn thành tình huống/)).toHaveCount(0);
  await evidence(page, 'TC-045', 1);
  // TC-046: "Câu mẫu" by stage
  const parts = review.locator('.story-review__part');
  const heads = (await review.locator('.story-review__h').allInnerTexts()).map((s) => s.trim());
  console.log('[TC-046]', heads);
  expect(heads.slice(0, 3)).toEqual(heads.slice(0, 3).map((_, i) => expect.stringMatching(new RegExp(`^Chặng ${i + 1} · .+`))) as any);
  expect(heads.filter((h) => /^Chặng \d · /.test(h)).length).toBe(6);
  await evidence(page, 'TC-046', 1);
  // TC-047: "Từ mới" by stage, each word Hanzi + pinyin + meaning
  const words = review.locator('.conv-review__words li');
  const nw = await words.count();
  expect(nw).toBeGreaterThan(0);
  for (let i = 0; i < nw; i++) {
    await expect(words.nth(i).locator('.conv-review__han')).not.toBeEmpty();
    await expect(words.nth(i).locator('.conv-review__py')).not.toBeEmpty();
    await expect(words.nth(i).locator('.conv-review__vi')).not.toBeEmpty();
  }
  expect(await parts.count()).toBe(6);
  await evidence(page, 'TC-047', 1);
  // TC-048: "Nghe" on a model line and a word
  await page.evaluate(() => ((window as any).__spoken = []));
  const pair = review.locator('.conv-review__pair').first().locator('.conv-review__item').first();
  const pHan = (await pair.locator('.conv-review__han').innerText()).trim();
  await pair.getByRole('button', { name: 'Nghe' }).click();
  await page.waitForTimeout(600);
  const word = words.first();
  const wHan = (await word.locator('.conv-review__han').innerText()).trim();
  await word.getByRole('button', { name: 'Nghe' }).click();
  await page.waitForTimeout(600);
  const spoken = (await page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel').map((x: any) => x.text);
  expect(spoken).toEqual([pHan, wHan]);
  await evidence(page, 'TC-048', 1);
  // TC-049: only "Học lại" and "Về bản đồ"
  const actions = (await review.locator('.conv-review__actions').getByRole('button').allInnerTexts()).map((s) => s.trim());
  expect(actions).toEqual(['Học lại', 'Về bản đồ']);
  await expect(page.getByRole('button', { name: /Tình huống tiếp theo|Về chủ đề/ })).toHaveCount(0);
  await review.getByRole('button', { name: 'Về bản đồ' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  const v = await village(page);
  const d = v.doors.conv7;
  expect(Math.hypot(v.player.x - d[0], v.player.z - d[1]), 'before the bank door').toBeLessThan(1.5);
  await evidence(page, 'TC-049', 'map');
  // another time: "Học lại" → a new run "Chặng 1/3"
  await page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(page, ['await', 'finished', 'review']);
  const ph = (await story(page)).phase;
  if (ph === 'finished') await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  else if (ph !== 'review') await playAll(page);
  await page.locator('.story-review').getByRole('button', { name: 'Học lại' }).click();
  await waitPhase(page, ['await']);
  expect((await story(page)).stage).toBe(1);
  await expect(page.locator('.story-bar .conv-bar__turn')).toHaveText('Chặng 1/3');
  await evidence(page, 'TC-049', 'again');
});
