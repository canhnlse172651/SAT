/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, isolatedHv, makeWords, startRun, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-3.4] TC-019 không hỏi lại một từ trước khi đủ mọi từ của cấp', async ({ browser }) => {
  const h = await isolatedHv(browser);
  const ten = makeWords(3, 10);
  await words(h.gvPage, ten, false);
  // V26-96: chỉ còn lượt 3D (144 câu)
  const r = await startRun(h.page, { level: 3, sound: false });
  expect(r.status).toBe(201);
  const qs = r.body.questions as any[];
  expect(qs.length).toBe(144);
  for (let b = 0; b + 10 <= Math.min(140, qs.length); b += 10) {
    const block = new Set(qs.slice(b, b + 10).map((q) => q.word.hanzi));
    expect(block.size, `khối ${b}–${b + 9}`).toBe(10);
  }
});
