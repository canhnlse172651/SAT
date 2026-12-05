import { expect, test } from '@playwright/test';
import { closeOpened, evidence, isolatedHv, makeWords, openLobby, play, simpleAnswer, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-3.6] TC-022 GV đổi từ giữa lượt: lượt đang chơi giữ từ cũ, lượt mới dùng từ mới', async ({ browser }) => {
  test.setTimeout(180_000);
  const h = await isolatedHv(browser);
  const page = h.page;
  const fresh = makeWords(1, 15, { prefix: '新' });
  const freshText = new Set(fresh.flatMap((w) => [w.hanzi, w.meaning]));
  const isFresh = (t: string) => [...freshText].some((x) => t.includes(x));
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simpleAnswer(page, 0, true); // câu 1
  const q2 = await page.locator('.simple-run__prompt').innerText();
  // 2. GV thay toàn bộ từ HSK 1 bằng 15 từ khác
  await words(h.gvPage, fresh, true);
  for (let i = 2; i <= 10; i++) {
    const prompt = await page.locator('.simple-run__prompt').innerText();
    if (i === 2) expect(prompt).toBe(q2);
    expect(isFresh(prompt), `câu ${i}: ${prompt}`).toBe(false);
    for (const o of await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').allInnerTexts())
      expect(isFresh(o)).toBe(false);
    await simpleAnswer(page, 0, false);
    const fb = await page.locator('.simple-run__feedback').innerText();
    expect(isFresh(fb), `dòng từ câu ${i}: ${fb}`).toBe(false);
    await page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ }).click();
  }
  await evidence(page, 'TC-022', 1);
  // 4. "Chơi lại": lượt mới chỉ dùng 15 từ mới
  await page.getByRole('button', { name: 'Chơi lại' }).click();
  await expect(page.locator('.simple-run__prompt')).toBeVisible({ timeout: 20_000 });
  for (let i = 1; i <= 3; i++) {
    const prompt = await page.locator('.simple-run__prompt').innerText();
    const opts = await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').allInnerTexts();
    const hanziPrompt = prompt.split(' · ')[0]!.trim();
    expect(isFresh(prompt) || isFresh(hanziPrompt), `lượt mới câu ${i}: ${prompt}`).toBe(true);
    if (!/pinyin/.test(prompt)) for (const o of opts) expect(isFresh(o), o).toBe(true);
    await simpleAnswer(page, 0, true);
  }
  await evidence(page, 'TC-022', 2);
});
