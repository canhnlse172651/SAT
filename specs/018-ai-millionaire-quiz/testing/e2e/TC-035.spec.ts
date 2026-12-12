import { expect, test } from '@playwright/test';
import { apiAnswer, apiBet, apiNext, closeOpened, key, makeWords, newHv, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-5.3] TC-035 4 đáp án A–D, vị trí đáp án đúng ngẫu nhiên, Chữ Hán và Pinyin (không phân biệt hoa thường) khác nhau', async () => {
  const h = await newHv({ vocab: false, balance: 1000 });
  const list = [
    { level: 1, hanzi: '好', pinyin: 'hǎo', meaning: 'tốt' },
    { level: 1, hanzi: '郝', pinyin: 'Hǎo', meaning: 'họ Hách' },
    ...makeWords(1, 28),
  ];
  await words(h.gvPage, list, true);
  const byHanzi = new Map(list.map((w) => [w.hanzi, w]));
  const byPinyin = new Map(list.map((w) => [w.pinyin, w]));
  const positions = new Set<number>();
  let checked = 0;
  for (let round = 0; round < 3; round++) {
    const r = await apiBet(h.page, 10);
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    const id = r.body.roundId;
    const k = await key(h.page);
    k.questions.forEach((q) => positions.add(q.correct));
    let view = r.body;
    for (let i = 0; i < 20; i++) {
      if (i > 0) view = (await apiNext(h.page, id)).body;
      const opts: string[] = view.question.options;
      expect(opts).toHaveLength(4);
      const ws = opts.map((o) => byHanzi.get(o) ?? byPinyin.get(o));
      expect(ws.every(Boolean), `${view.question.type} ${opts}`).toBe(true);
      expect(new Set(ws.map((w) => w!.hanzi)).size).toBe(4);
      expect(new Set(ws.map((w) => w!.pinyin.toLowerCase())).size, `${opts}`).toBe(4);
      checked++;
      await apiAnswer(h.page, id, i, k.questions[i]!.correct);
    }
  }
  expect(checked).toBe(60);
  expect([...positions].sort()).toEqual([0, 1, 2, 3]);
});
