/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, closeOpened, makeWords, newHv, newWorkspace, startRun, words } from './helpers';

test.afterAll(closeOpened);

const hanziOf = (run: any) => {
  const s = new Set<string>();
  for (const q of run.questions) {
    s.add(q.word.hanzi);
    for (const o of q.options) s.add(o.hanzi);
  }
  return s;
};

test('[017:AC-3.1] TC-015 câu hỏi chỉ dùng từ đúng cấp của workspace của HV', async ({ browser }) => {
  const b = await newWorkspace(browser);
  const bWords = makeWords(1, 12, { prefix: '乙' });
  await words(b.page, bWords, true);
  const a = await newHv(browser);
  const home = await api(a.page, 'GET', '/api/game');
  const lv2 = home.levels.find((l: any) => l.level === 2).published;
  const r2 = await startRun(a.page, { level: 2 });
  expect(r2.status).toBe(201);
  const r1 = await startRun(a.page, { level: 1 });
  expect(r1.status).toBe(201);
  const s2 = hanziOf(r2.body);
  const s1 = hanziOf(r1.body);
  expect(s2.size, 'HSK 2: đúng 12 từ của preset').toBe(lv2);
  expect(lv2).toBe(12);
  for (const h of s2) expect(s1.has(h), `${h} thuộc HSK 1?`).toBe(false);
  for (const w of bWords) {
    expect(s1.has(w.hanzi)).toBe(false);
    expect(s2.has(w.hanzi)).toBe(false);
  }
  for (const run of [r1.body, r2.body])
    for (const q of run.questions) {
      expect(q.word.hanzi).toBeTruthy();
      expect(q.word.pinyin).toMatch(/^[^\d]+$/);
      expect(q.word.meaning).toBeTruthy();
      expect(q.word).toHaveProperty('audioUrl');
    }
  // pinyin có dấu thanh: mọi từ trừ thanh nhẹ đều có ít nhất một nguyên âm mang dấu
  const toned = r1.body.questions.filter((q: any) => /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(q.word.pinyin)).length;
  expect(toned / r1.body.questions.length).toBeGreaterThan(0.8);
});
