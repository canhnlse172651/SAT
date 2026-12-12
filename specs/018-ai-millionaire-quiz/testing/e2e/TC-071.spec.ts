import { expect, test } from '@playwright/test';
import { api, apiBet, apiNext, apiPlay, apiStatus, balanceOf, closeOpened, newHv, serverClock, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-11.5] TC-071 Quá 60 phút không thao tác kể từ thao tác cuối ("Câu tiếp" lúc t0+4\'): lượt thua, không cho chơi tiếp', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 50); // t0
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  const id = r.body.roundId as string;
  await serverClock(page, 10_000); // t0+10"
  const a = await apiPlay(page, id, 0, true);
  expect(a.status).toBe(200);
  expect(a.body.question.graded.result).toBe('correct');
  await serverClock(page, 4 * 60_000 - 10_000); // t0+4'
  const n = await apiNext(page, id);
  expect(n.status).toBe(200);
  expect(n.body.i).toBe(1); // câu 2 được đưa ra = thao tác cuối
  const txBefore = (await transactions(page)).length;
  // 1. t0+4' + 59'59"
  await serverClock(page, 59 * 60_000 + 59_000);
  expect(await apiStatus(page)).toBe(true);
  // 2. +2"
  await serverClock(page, 2_000);
  expect(await apiStatus(page)).toBe(false);
  expect(await balanceOf(page)).toBe(50);
  expect((await transactions(page)).length).toBe(txBefore);
  // 3. ?open=1
  const v = (await api(page, 'GET', '/api/game/quiz?open=1')).round;
  console.log('round after idle', JSON.stringify({ status: v?.status, endReason: v?.endReason, endedAway: v?.endedAway, hasResult: !!v?.result }));
  expect(v.status).toBe('lost');
  expect(v.endReason).toBe('idle');
  expect(v.endedAway).toBe(true);
  expect(v.result).not.toBeNull();
  // không cho chơi tiếp: "Câu tiếp" trên lượt đã kết thúc chỉ trả lại trạng thái đã kết thúc
  const again = await apiNext(page, id);
  console.log('next after end', again.status, again.body?.status, again.body?.i);
  if (again.status < 300) {
    expect(again.body.status).toBe('lost');
    expect(again.body.i).toBe(1);
  }
  expect(await apiStatus(page)).toBe(false);
});
