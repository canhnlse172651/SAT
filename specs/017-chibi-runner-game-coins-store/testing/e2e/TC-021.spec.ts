/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { banner, Bot, closeOpened, evidence, isolatedHv, makeWords, start3d, words } from './helpers';

test.afterAll(closeOpened);

// V26-96: chỉ lượt 3D — 144 câu không có listenToHanzi, ≥ 3 biểu ngữ không có "Nghe và chọn chữ Hán".
test('[017:AC-3.5] TC-021 từ không có âm thanh → không có biểu ngữ "Nghe và chọn chữ Hán"', async ({ browser }) => {
  test.setTimeout(300_000);
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: false }), true);
  const page = h.page;
  const run = await start3d(page, { sound: true });
  const types = (run.questions as any[]).map((q) => q.type);
  expect(types.length).toBe(144);
  expect(types.filter((t) => t === 'listenToHanzi').length).toBe(0);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  for (let n = 0; n < 3; n++) {
    await bot.until((x) => !!x.question, 40_000, 100);
    await page.waitForTimeout(200);
    await expect(banner(page)).toBeVisible();
    expect(await banner(page).innerText()).not.toContain('Nghe và chọn chữ Hán');
    if (n === 0) await evidence(page, 'TC-021', 1);
    await bot.until((x) => !x.question, 15_000, 100);
  }
  await evidence(page, 'TC-021', 2);
});
