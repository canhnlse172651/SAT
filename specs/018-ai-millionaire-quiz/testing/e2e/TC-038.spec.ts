import { expect, test } from '@playwright/test';
import { apiAnswer, apiBet, apiNext, closeOpened, key, makeWords, newHv, voc30Words, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-5.6] TC-038 Kho đổi giữa lượt: câu 5 vẫn là từ cũ (snapshot), lượt sau chỉ dùng từ mới', async () => {
  const h = await newHv({ balance: 100 });
  const r = await apiBet(h.page, 10);
  expect(r.status).toBe(201);
  const id = r.body.roundId;
  const k = await key(h.page);
  const word5 = k.questions[4]!.hanzi;
  const fresh = makeWords(1, 30, { tag: 'n' });
  await words(h.gvPage, fresh, true);
  for (let i = 0; i < 4; i++) {
    await apiAnswer(h.page, id, i, k.questions[i]!.correct);
    await apiNext(h.page, id);
  }
  const a = await apiAnswer(h.page, id, 4, k.questions[4]!.correct);
  expect(a.body.question.graded.word.hanzi).toBe(word5);
  expect(voc30Words().some((w) => w.hanzi === word5)).toBe(true);
  expect((await key(h.page)).questions[4]!.hanzi).toBe(word5);
  // next round
  await (await import('./helpers')).apiQuit(h.page, id);
  const r2 = await apiBet(h.page, 10);
  expect(r2.status).toBe(201);
  const k2 = await key(h.page);
  const newSet = new Set(fresh.map((w) => w.hanzi));
  expect(k2.questions.every((q) => newSet.has(q.hanzi))).toBe(true);
});
