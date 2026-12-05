import { expect, test } from '@playwright/test';
import { answerBtn, answerUi, btn, closeOpened, evidence, key, lifeline, mcBubble, newHv, nextUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-9.1] TC-053 "50:50" bỏ đúng 2 đáp án sai, giữ vị trí; câu sau "50:50" là "Đã dùng"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  const before = await page.getByRole('group', { name: 'Đáp án' }).locator('button').allInnerTexts();
  const boxes = [];
  for (let x = 0; x < 4; x++) boxes.push(await answerBtn(page, x).boundingBox());
  await lifeline(page, 'fifty');
  await expect(page.getByRole('dialog', { name: 'Trợ giúp' })).toHaveCount(0);
  const c = (await key(page)).questions[0]!.correct;
  const hidden: number[] = [];
  for (let x = 0; x < 4; x++) {
    const h = await answerBtn(page, x).evaluate((e) => e.classList.contains('quiz-answer--hidden') || e.getAttribute('aria-hidden') === 'true');
    if (h) hidden.push(x);
  }
  expect(hidden).toHaveLength(2);
  expect(hidden).not.toContain(c);
  const kept = [0, 1, 2, 3].filter((x) => !hidden.includes(x));
  for (const x of kept) {
    await expect(answerBtn(page, x)).toBeVisible();
    await expect(answerBtn(page, x)).toHaveText(before[x]!);
    expect(await answerBtn(page, x).boundingBox()).toEqual(boxes[x]);
  }
  for (const x of hidden) await expect(answerBtn(page, x)).not.toBeVisible().catch(async () => expect(await answerBtn(page, x).evaluate((e) => getComputedStyle(e).visibility)).toBe('hidden'));
  await expect(mcBubble(page)).toHaveText('Tôi đã bỏ đi hai đáp án sai. Chúc bạn may mắn!');
  await evidence(page, 'TC-053', 1);
  await answerUi(page, true);
  await nextUi(page);
  await btn(page, 'Trợ giúp').click();
  const item = page.getByRole('dialog', { name: 'Trợ giúp' }).locator('button[data-lifeline="fifty"]');
  await expect(item).toContainText('Đã dùng');
  await expect(item).toBeDisabled();
  await evidence(page, 'TC-053', 2);
});
