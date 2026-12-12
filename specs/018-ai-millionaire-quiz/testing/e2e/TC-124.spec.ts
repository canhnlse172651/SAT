import { expect, test } from '@playwright/test';
import { api, apiBet, apiSeq, apiStatus, closeOpened, hvOf, newHv, serverClock, setWallet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

const quiz1 = async (page: import('@playwright/test').Page) => {
  const t = await api(page, 'GET', '/api/missions/today');
  const m = t.missions.find((x: any) => x.id === 'quiz-1');
  expect(m, JSON.stringify(t.missions)).toBeTruthy();
  return m;
};
const doneOf = (m: any) => ({ progress: m.progress, target: m.target, state: m.state ?? m.status });

test('[018:AC-18.1] TC-124 Lượt thua (cả lượt bị kết toán vì quá 60 phút) vẫn tính "Chơi 1 lượt AI là triệu phú", báo một lần', async () => {
  const a = await newHv({ balance: 100 });
  await api(a.page, 'POST', '/api/dev/missions', { ids: ['topic@khach-san', 'temple', 'quiz-1'], boxSeen: true });
  const r = await apiBet(a.page, 10);
  expect((await apiSeq(a.page, r.body.roundId, 0, 'www')).status).toBe('lost');
  const m1 = await quiz1(a.page);
  console.log('A', JSON.stringify(m1));
  expect(doneOf(m1)).toEqual({ progress: 1, target: 1, state: 'done' });
  // another HV: one answer, then away for 60 min 1 s
  const b = await hvOf(a.gvPage);
  await setWallet(b.page, 100);
  await api(b.page, 'POST', '/api/dev/missions', { ids: ['topic@khach-san', 'temple', 'quiz-1'], boxSeen: true });
  const r2 = await apiBet(b.page, 10);
  await apiSeq(b.page, r2.body.roundId, 0, 'r');
  await serverClock(b.page, 60 * 60_000 + 1_000);
  expect(await apiStatus(b.page)).toBe(false);
  const m2 = await quiz1(b.page);
  console.log('B', JSON.stringify(m2));
  expect(doneOf(m2)).toEqual({ progress: 1, target: 1, state: 'done' });
  expect(await apiStatus(b.page)).toBe(false);
  expect(doneOf(await quiz1(b.page))).toEqual(doneOf(m2));
  expect(doneOf(await quiz1(a.page))).toEqual(doneOf(m1));
});
