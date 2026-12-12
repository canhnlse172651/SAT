import { expect, test } from '@playwright/test';
import { GV_VIEW, T07, addItem, evidence, gvPage, mcq, newCurriculum, newLesson, saveItem, set, setBlock } from './helpers';

// Precondition as written in the test case: 10 sets, 300 questions, one set with 250 questions (created through the API).
// Run 2026-12-12-0146: the API refuses the 250-question set (422 INVALID_CONTENT "Mỗi bộ bài tập có tối đa 100 câu hỏi",
// AC-2.5 / AC-12.3) — the case is blocked at its precondition until the test case is corrected.
test('[005:NFR-12] TC-157 T09 stays fast with 10 sets / 300 questions (BUG-02)', async ({ browser }) => {
  test.setTimeout(180_000);
  expect(GV_VIEW.viewport).toEqual({ width: 1280, height: 800 });
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const q = (k: number) => mcq(`Câu ${k} 你好?`, [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]);
  const sizes = [250, 6, 6, 6, 6, 6, 6, 6, 6, 2];
  for (const [s, n] of sizes.entries()) {
    const id = await addItem(page, les.id, 'exercise');
    const r = await saveItem(page, les.id, id, s === 0 ? 'Bộ lớn' : `Bộ ${s + 1}`, set(Array.from({ length: n }, (_, k) => q(k))));
    expect(r.status, `precondition: set ${s + 1} with ${n} questions — ${JSON.stringify(r.body)}`).toBe(200);
  }

  // 1. Open the "Bài tập" tab: complete within 3 s.
  await page.goto(T07(cur.id, les.id));
  const tab = page.getByRole('tab', { name: /^Bài tập/ });
  await tab.waitFor();
  const t0 = Date.now();
  await tab.click();
  await setBlock(page, 10).getByRole('region', { name: 'Câu 2', exact: true }).waitFor();
  await expect(page.getByRole('tabpanel').getByRole('region', { name: /^Câu \d+$/ })).toHaveCount(300);
  expect(Date.now() - t0).toBeLessThanOrEqual(3000);

  // 2. 20 characters into the 250-question set's title: each shown within 100 ms (p95), keydown → next paint.
  const big = setBlock(page, 1);
  const title = big.getByLabel('Tiêu đề', { exact: true });
  await title.click();
  await page.keyboard.press('End');
  await page.evaluate(() => {
    const el = document.activeElement as HTMLInputElement;
    const w = window as unknown as { __lat: number[] };
    w.__lat = [];
    let s = 0;
    el.addEventListener('keydown', () => (s = performance.now()));
    el.addEventListener('input', () => {
      const from = s;
      requestAnimationFrame(() => setTimeout(() => w.__lat.push(performance.now() - from), 0));
    });
  });
  for (const ch of 'abcdefghijklmnopqrst') {
    await page.keyboard.type(ch);
    await page.waitForFunction((v) => (document.activeElement as HTMLInputElement).value.endsWith(v), ch);
  }
  await expect(title).toHaveValue('Bộ lớnabcdefghijklmnopqrst');
  await page.waitForFunction(() => (window as unknown as { __lat: number[] }).__lat.length === 20);
  const lat = await page.evaluate(() => (window as unknown as { __lat: number[] }).__lat);
  const p95 = [...lat].sort((x, y) => x - y)[Math.ceil(0.95 * lat.length) - 1]!;
  expect(p95).toBeLessThanOrEqual(100);

  // 3. "Thêm câu hỏi" → "Trắc nghiệm" on that set: the new question shown within 500 ms.
  await big.getByRole('button', { name: 'Thêm câu hỏi' }).click();
  const t1 = Date.now();
  await page.getByRole('menuitem', { name: 'Trắc nghiệm', exact: true }).click();
  await big.getByRole('region', { name: 'Câu 251', exact: true }).waitFor();
  expect(Date.now() - t1).toBeLessThanOrEqual(500);
  await evidence(page, 'TC-157');
});
