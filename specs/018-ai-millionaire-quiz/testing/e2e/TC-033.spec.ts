import { expect, test } from '@playwright/test';
import { apiBet, apiNext, closeOpened, hvOf, key, makeWords, newWorkspace, setWallet, voc30, voc30Words, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-5.1] TC-033 20 câu = 20 từ khác nhau HSK 1 của workspace A, dòng từ đủ Chữ Hán / Pinyin có dấu / nghĩa', async () => {
  const A = await newWorkspace();
  await voc30(A.page);
  const B = await newWorkspace();
  const bWords = makeWords(1, 30, { tag: 'B' });
  await words(B.page, bWords, true);
  const hv = await hvOf(A.page);
  await setWallet(hv.page, 100);
  const r = await apiBet(hv.page, 10, 1);
  expect(r.status).toBe(201);
  const id = r.body.roundId;
  const k = await key(hv.page);
  const v1 = voc30Words().filter((w) => w.level === 1);
  const hsk1 = new Set(v1.map((w) => w.hanzi));
  const other = new Set([...voc30Words().filter((w) => w.level !== 1).map((w) => w.hanzi), ...bWords.map((w) => w.hanzi)]);
  expect(k.questions).toHaveLength(20);
  expect(new Set(k.questions.map((q) => q.hanzi)).size).toBe(20);
  for (const q of k.questions) {
    expect(hsk1.has(q.hanzi), q.hanzi).toBe(true);
    expect(other.has(q.hanzi), q.hanzi).toBe(false);
  }
  // play all 20 right; the word line after grading
  for (let i = 0; i < 20; i++) {
    if (i > 0) expect((await apiNext(hv.page, id)).status).toBeLessThan(300);
    const a = await (await import('./helpers')).apiAnswer(hv.page, id, i, k.questions[i]!.correct);
    expect(a.status, JSON.stringify(a.body)).toBeLessThan(300);
    const w = a.body.question.graded.word;
    const src = v1.find((x) => x.hanzi === w.hanzi)!;
    expect(src, w.hanzi).toBeTruthy();
    expect(w.hanzi).toBe(k.questions[i]!.hanzi);
    expect(w.pinyin).toBe(src.pinyin);
    expect(w.pinyin).toMatch(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/);
    expect(w.meaning).toBe(src.meaning);
  }
});
