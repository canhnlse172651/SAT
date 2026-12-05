import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-16.2] TC-106 Hộp "Trợ giúp": "50:50" rồi "Bỏ qua câu hỏi", mô tả nguyên văn, "Còn", nút "Đóng"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await btn(page, 'Trợ giúp').click();
  const d = page.getByRole('dialog', { name: 'Trợ giúp' });
  await expect(d).toBeVisible();
  const items = d.locator('.quiz-help__item');
  await expect(items).toHaveCount(2);
  const rows = await items.evaluateAll((els) =>
    els.map((e) => [e.querySelector('.quiz-help__name')?.textContent, e.querySelector('.quiz-help__desc')?.textContent, e.querySelector('.quiz-help__state')?.textContent]),
  );
  expect(rows).toEqual([
    ['50:50', 'Bỏ đi 2 đáp án sai của câu đang hỏi.', 'Còn'],
    ['Bỏ qua câu hỏi', 'Bỏ qua câu đang hỏi: không tính đúng, không tính sai và không có câu thay thế.', 'Còn'],
  ]);
  await expect(d.getByRole('button', { name: 'Đóng' })).toBeVisible();
  await evidence(page, 'TC-106', 1);
});
