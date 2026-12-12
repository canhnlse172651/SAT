import { expect, test } from '@playwright/test';
import { api, apiBet, apiNext, apiQuit, apiSkip, closeOpened, hvOf, newHv, setWallet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

const snap = (v: any) => JSON.stringify({ i: v.i, wrong: v.wrong, right: v.right, status: v.status, skipUsed: v.skipUsed, g: v.question.graded, o: v.question.options });

test('[018:AC-17.3] TC-115 "Bỏ qua câu hỏi" lần 2, câu đã bỏ qua, câu chưa đưa ra, sau "Dừng chơi": trả trạng thái hiện tại, không đổi gì', async () => {
  const h = await newHv({ balance: 100 });
  const r = await apiBet(h.page, 10);
  const id = r.body.roundId;
  expect((await apiSkip(h.page, id, 0)).body.question.graded.result).toBe('skipped');
  await apiNext(h.page, id);
  const cur = (await api(h.page, 'GET', '/api/game/quiz')).round;
  const s1 = await apiSkip(h.page, id, 1);
  expect(s1.status).toBeLessThan(300);
  expect(snap(s1.body)).toBe(snap(cur));
  const s0 = await apiSkip(h.page, id, 0);
  expect(s0.status).toBeLessThan(300);
  expect(snap(s0.body)).toBe(snap(cur));
  // another new HV: question 4 not shown yet
  const h2 = await hvOf(h.gvPage);
  await setWallet(h2.page, 100);
  const r2 = await apiBet(h2.page, 10);
  const s3 = await apiSkip(h2.page, r2.body.roundId, 3);
  expect(s3.status).toBeLessThan(300);
  expect(snap(s3.body)).toBe(snap(r2.body));
  // after "Dừng chơi"
  const q = (await apiQuit(h.page, id)).body;
  const s4 = await apiSkip(h.page, id, q.i);
  expect(s4.status).toBeLessThan(300);
  expect(snap(s4.body)).toBe(snap(q));
});
