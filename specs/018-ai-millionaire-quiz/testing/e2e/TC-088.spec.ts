import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.2] TC-088 Trình đọc màn hình: trường quay ẩn, lời MC role="status", "Đáp án A: …", chữ Hán / pinyin lang="zh-Hans", "Còn 10 giây"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  const studioHidden = await page.locator('section[aria-label="Trường quay"]').evaluate((e) => {
    const own = e.getAttribute('aria-hidden') === 'true';
    const inner = Array.from(e.querySelectorAll('canvas, svg, img, .quiz-stage')).every((x) => x.closest('[aria-hidden="true"]'));
    return { own, inner };
  });
  console.log('studio', JSON.stringify(studioHidden));
  await expect(page.getByRole('status', { name: 'Lời MC' })).toBeVisible();
  const names = await page.getByRole('group', { name: 'Đáp án' }).locator('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  names.forEach((n, k) => expect(n).toMatch(new RegExp(`^Đáp án ${'ABCD'[k]}: \\S`)));
  const langs = await page.locator('.quiz-answers .quiz-han, .quiz-answers .quiz-pinyin, .quiz-bar .quiz-han, .quiz-bar [lang]').evaluateAll((els) =>
    els.map((e) => `${e.className}=${e.getAttribute('lang')}`),
  );
  console.log('langs', langs.join(' '));
  // the announcement at 10 s
  await expect(page.getByText('Còn 10 giây', { exact: true })).toBeAttached({ timeout: 30_000 });
  await evidence(page, 'TC-088', 1);
  expect(studioHidden.own || studioHidden.inner, 'trường quay aria-hidden').toBe(true);
  for (const l of langs) expect(l.split('=')[1], l).toBe('zh-Hans');
});
