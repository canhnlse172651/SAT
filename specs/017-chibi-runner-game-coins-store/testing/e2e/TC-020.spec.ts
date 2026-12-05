/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, isolatedHv, makeWords, startRun, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-3.5] TC-020 không có câu "Nghe" khi tắt âm thanh hoặc từ không có âm thanh', async ({ browser }) => {
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: (i) => i < 10 }), true);
  const off = await startRun(h.page, { mode: '3d', level: 1, sound: false });
  expect(off.status).toBe(201);
  expect((off.body.questions as any[]).filter((q) => q.type === 'listenToHanzi').length).toBe(0);
  const on = await startRun(h.page, { mode: '3d', level: 1, sound: true });
  expect(on.status).toBe(201);
  const listen = (on.body.questions as any[]).filter((q) => q.type === 'listenToHanzi');
  expect(listen.length).toBeGreaterThan(0);
  for (const q of listen) expect(q.word.audioUrl).not.toBeNull();
});
