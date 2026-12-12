import { expect, test } from '@playwright/test';
import { apiBet, apiNext, apiPlay, apiSkip, apiStatus, closeOpened, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-11.8] TC-121 "Bỏ qua câu hỏi" trong 30 giây của câu 2 là thao tác: mốc 60 phút tính lại từ lúc bỏ qua', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10); // t0
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  const id = r.body.roundId as string;
  await serverClock(page, 10_000); // t0+10"
  expect((await apiPlay(page, id, 0, true)).body.question.graded.result).toBe('correct');
  // 1. t0+50': "Câu tiếp"
  await serverClock(page, 50 * 60_000 - 10_000);
  const n = await apiNext(page, id);
  expect(n.status).toBe(200);
  expect(n.body.i).toBe(1);
  // 2. t0+50'20": skip câu 2
  await serverClock(page, 20_000);
  const s = await apiSkip(page, id, 1);
  console.log('skip', s.status, JSON.stringify({ result: s.body?.question?.graded?.result, skipUsed: s.body?.skipUsed, status: s.body?.status }));
  expect(s.status).toBe(200);
  expect(s.body.question.graded.result).toBe('skipped');
  expect(s.body.skipUsed).toBe(true);
  // 3. t0+110'10"
  await serverClock(page, 59 * 60_000 + 50_000);
  expect(await apiStatus(page)).toBe(true);
  // 4. t0+110'25"
  await serverClock(page, 15_000);
  expect(await apiStatus(page)).toBe(false);
});
