import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, key, mcBubble, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-6.4] TC-042 Trước khi chấm: không chỉ số / nhãn / lời thoại / data-* nào cho biết đáp án đúng', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  const view = (await api(page, 'GET', '/api/game/quiz')).round;
  const q = view.question;
  expect(q.graded).toBeNull();
  const json = JSON.stringify(view);
  expect(json).not.toMatch(/"correct(Index)?"|"answer"|"right(Index|Answer)"/);
  const k = await key(page);
  const c = k.questions[0]!.correct;
  // DOM: the 4 answer buttons differ only by their letter / text
  const attrs = await page.getByRole('group', { name: 'Đáp án' }).locator('button').evaluateAll((els) =>
    els.map((e) => {
      const a: Record<string, string> = {};
      for (const at of Array.from(e.attributes)) if (at.name !== 'aria-label') a[at.name] = at.value;
      return { a: JSON.stringify(a), inner: Array.from(e.querySelectorAll('*')).map((x) => x.className).join(',') };
    }),
  );
  expect(new Set(attrs.map((x) => x.a)).size).toBe(1);
  expect(new Set(attrs.map((x) => x.inner)).size).toBe(1);
  // every data-* of the page and the MC line
  const data = await page.evaluate(() =>
    Array.from(document.querySelectorAll('*')).flatMap((e) => Array.from(e.attributes).filter((a) => a.name.startsWith('data-')).map((a) => `${a.name}=${a.value}`)),
  );
  const state = data.find((d) => d.startsWith('data-quiz-state='))!;
  expect(state).not.toMatch(/correct/);
  expect(data.join('\n')).not.toMatch(/data-(correct|answer|right)/);
  await expect(mcBubble(page)).toHaveText('Xin chào! Chúng ta bắt đầu với câu hỏi số 1.');
  console.log('correct index (dev only)', c);
  await evidence(page, 'TC-042', 1);
});
