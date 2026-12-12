/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { api, banner, Bot, closeOpened, evidence, isolatedHv, makeWords, newPage, start3d, words } from './helpers';

test.afterAll(closeOpened);

async function bannersOf(page: Page, n: number) {
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const texts: string[] = [];
  for (let i = 0; i < n; i++) {
    await bot.until((s) => s.question?.i === i, 40_000, 100);
    await page.waitForTimeout(200);
    texts.push((await banner(page).innerText()).replace(/\s+/g, ' ').trim());
    await bot.until((s) => !s.question, 15_000, 100);
  }
  return texts;
}

// V26-96: "Âm thanh" tắt → không câu nghe dù mọi từ có âm thanh; bật → có câu nghe.
test('[017:AC-3.5] TC-104 "Âm thanh" tắt: không câu "Nghe và chọn chữ Hán"; bật thì có', async ({ browser }) => {
  test.setTimeout(600_000);
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: true }), true);
  // 1 – 2. "Âm thanh" tắt (mặc định thiết bị mới)
  const page = h.page;
  const run = await start3d(page, { sound: false });
  const types = (run.questions as any[]).map((q) => q.type);
  expect(types.filter((t) => t === 'listenToHanzi').length, 'câu nghe khi âm thanh tắt').toBe(0);
  const off = await bannersOf(page, 3);
  for (const t of off) expect(t).not.toContain('Nghe và chọn chữ Hán');
  await evidence(page, 'TC-104', 1);
  // 3. "Âm thanh" bật (thiết bị khác của cùng HV)
  const d2 = await newPage(browser);
  await api(d2.page, 'POST', '/api/dev/session', { role: 'HV', userId: h.id }, 201);
  const run2 = await start3d(d2.page, { sound: true });
  const types2 = (run2.questions as any[]).map((q) => q.type);
  const firstListen = types2.indexOf('listenToHanzi');
  console.log('câu nghe đầu tiên khi bật âm thanh:', firstListen, types2.slice(0, 10).join(','));
  expect(firstListen, 'có câu listenToHanzi').toBeGreaterThanOrEqual(0);
  if (firstListen < 8) {
    const on = await bannersOf(d2.page, firstListen + 1);
    expect(on[firstListen]).toContain('Nghe và chọn chữ Hán');
    await evidence(d2.page, 'TC-104', 2);
  }
});
