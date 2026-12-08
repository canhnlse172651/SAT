import { expect, test } from '@playwright/test';
import { api, apiAnswer, apiBet, apiFifty, apiNext, apiPlay, apiSkip, apiStatus, balanceOf, closeOpened, key, newHv, serverClock, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-11.10] [018:AC-11.5] TC-129 Yêu cầu không làm thay đổi lượt (câu hết giờ, "Câu tiếp" lặp, câu khác) không tính lại mốc 60 phút', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10); // t0
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  const id = r.body.roundId as string;
  await serverClock(page, 5_000); // t0+5"
  expect((await apiPlay(page, id, 0, true)).body.question.graded.result).toBe('correct');
  await serverClock(page, 55_000); // t0+1'
  const n = await apiNext(page, id);
  expect(n.status).toBe(200);
  expect(n.body.i).toBe(1);
  const txBefore = (await transactions(page)).length;
  // 1. t0+1'5": "Câu tiếp" lần nữa
  await serverClock(page, 5_000);
  const n2 = await apiNext(page, id);
  console.log('next again', n2.status, n2.body?.i ?? JSON.stringify(n2.body));
  if (n2.status < 300) expect(n2.body.i).toBe(1);
  // 2. t0+30'
  await serverClock(page, 28 * 60_000 + 55_000);
  const k = await key(page);
  const c = k.questions[1]!.correct;
  const res = [
    await apiAnswer(page, id, 1, c),
    await apiAnswer(page, id, 1, null),
    await apiFifty(page, id, 1),
    await apiSkip(page, id, 1),
    await apiAnswer(page, id, 5, 0),
  ];
  console.log('t0+30 statuses', res.map((x) => `${x.status}:${x.body?.question?.graded?.result ?? x.body?.error?.code ?? ''}`).join(' '));
  if (res[0]!.status < 300) expect(res[0]!.body.question.graded.result).toBe('timeout');
  const view = (await api(page, 'GET', '/api/game/quiz')).round;
  console.log('view', JSON.stringify({ i: view.i, wrong: view.wrong, fiftyUsed: view.fiftyUsed, skipUsed: view.skipUsed, graded: view.question?.graded?.result }));
  expect(view.i).toBe(1);
  expect(view.wrong).toBe(1);
  expect(view.question.graded?.result).toBe('timeout');
  expect(view.fiftyUsed).toBe(false);
  expect(view.skipUsed).toBe(false);
  const k2 = await key(page);
  expect(k2.current).toBe(1);
  // 3. t0+60'50"
  await serverClock(page, 30 * 60_000 + 50_000);
  expect(await apiStatus(page)).toBe(true);
  // 4. t0+61'3"
  await serverClock(page, 13_000);
  expect(await apiStatus(page)).toBe(false);
  expect(await balanceOf(page)).toBe(90);
  expect((await transactions(page)).length).toBe(txBefore);
});
