/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, isolatedHv, makeWords, startRun, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-3.3] TC-018 3 đáp án: 1 đúng + 2 nhiễu khác Chữ Hán và Pinyin (không phân biệt hoa thường)', async ({ browser }) => {
  const h = await isolatedHv(browser, { vocab: false });
  await words(
    h.gvPage,
    [
      { level: 1, hanzi: '好', pinyin: 'hǎo', meaning: 'tốt' },
      { level: 1, hanzi: '郝', pinyin: 'Hǎo', meaning: 'họ Hách' },
      ...makeWords(1, 18),
    ],
    true,
  );
  const positions = new Set<number>();
  for (let k = 0; k < 3; k++) {
    const r = await startRun(h.page, { mode: '3d', level: 1, sound: true });
    expect(r.status).toBe(201);
    for (const q of r.body.questions as any[]) {
      expect(q.options.length).toBe(3);
      positions.add(q.correct);
      const right = q.options[q.correct];
      expect(right.hanzi).toBe(q.word.hanzi);
      expect(right.pinyin).toBe(q.word.pinyin);
      q.options.forEach((o: any, j: number) => {
        if (j === q.correct) return;
        expect(o.hanzi, `câu ${q.i}`).not.toBe(q.word.hanzi);
        expect(o.pinyin.toLowerCase(), `câu ${q.i}: ${o.pinyin} vs ${q.word.pinyin}`).not.toBe(q.word.pinyin.toLowerCase());
      });
      expect(new Set(q.options.map((o: any) => o.hanzi)).size).toBe(3);
      expect(new Set(q.options.map((o: any) => o.pinyin)).size).toBe(3);
    }
  }
  expect([...positions].sort()).toEqual([0, 1, 2]);
});
