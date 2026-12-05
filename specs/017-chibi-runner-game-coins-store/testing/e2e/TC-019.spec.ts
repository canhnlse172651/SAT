/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, isolatedHv, makeWords, startRun, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-3.4] TC-019 không hỏi lại một từ trước khi đủ mọi từ của cấp', async ({ browser }) => {
  const h = await isolatedHv(browser);
  const ten = makeWords(3, 10);
  await words(h.gvPage, ten, false);
  // lượt đơn giản: phản hồi không có đáp án → nhận từ qua lời nhắc (nghĩa hoặc chữ Hán, mỗi từ một nghĩa riêng)
  const s = await startRun(h.page, { mode: 'simple', level: 3, sound: false });
  expect(s.status).toBe(201);
  const byMeaning = new Map(ten.map((w) => [w.meaning, w.hanzi]));
  const simple = (s.body.questions as any[]).map((q) => q.prompt.hanzi ?? byMeaning.get(q.prompt.meaning));
  expect(simple.length).toBe(10);
  expect(new Set(simple).size).toBe(10);
  const r = await startRun(h.page, { mode: '3d', level: 3, sound: false });
  expect(r.status).toBe(201);
  const qs = r.body.questions as any[];
  for (let b = 0; b + 10 <= Math.min(140, qs.length); b += 10) {
    const block = new Set(qs.slice(b, b + 10).map((q) => q.word.hanzi));
    expect(block.size, `khối ${b}–${b + 9}`).toBe(10);
  }
});
