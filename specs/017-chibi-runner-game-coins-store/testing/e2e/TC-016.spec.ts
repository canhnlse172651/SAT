/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, isolatedHv, makeWords, startRun, words } from './helpers';

test.afterAll(closeOpened);

const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;
const HAN = /\p{Script=Han}/u;

test('[017:AC-3.2] TC-016 lượt 3D có 144 câu, đủ ba dạng câu hỏi', async ({ browser }) => {
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: true }), true);
  const r = await startRun(h.page, { mode: '3d', level: 1, sound: true });
  expect(r.status).toBe(201);
  const qs = r.body.questions as any[];
  expect(qs.length).toBe(144);
  const types = new Set(qs.map((q) => q.type));
  expect([...types].sort()).toEqual(['hanziToPinyin', 'listenToHanzi', 'meaningToHanzi']);
  for (const q of qs) {
    expect(q.options.length).toBe(3);
    if (q.type === 'hanziToPinyin') for (const o of q.options) expect(o.pinyin).toMatch(TONE);
    else for (const o of q.options) expect(o.hanzi).toMatch(HAN);
  }
});
