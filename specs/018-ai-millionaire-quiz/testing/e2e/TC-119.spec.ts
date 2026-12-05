import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, key, newHv, playUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.5] TC-119 "Ôn lại từ trong lượt": 3 từ sai trước, rồi từ bỏ qua, rồi từ đúng', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await playUi(page, 'wsrww');
  await btn(page, 'Xem kết quả').click();
  const rows = page.locator('.quiz-review__row');
  await expect(rows).toHaveCount(5);
  const k = await key(page);
  const q = k.questions.map((x) => x.hanzi);
  const data = await rows.evaluateAll((els) =>
    els.map((e) => ({ hanzi: e.querySelector('.quiz-han')?.textContent ?? '', chips: Array.from(e.querySelectorAll('.quiz-chip')).map((c) => c.textContent) })),
  );
  expect(new Set(data.slice(0, 3).map((d) => d.hanzi))).toEqual(new Set([q[0], q[3], q[4]]));
  expect(data.slice(0, 3).every((d) => d.chips.join() === 'Sai')).toBe(true);
  expect(data[3]).toEqual({ hanzi: q[1], chips: ['Bỏ qua'] });
  expect(data[4]).toEqual({ hanzi: q[2], chips: [] });
  await evidence(page, 'TC-119', 1);
});
