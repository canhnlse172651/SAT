import { expect, test } from '@playwright/test';
import { api, apiBet, apiNext, apiPlay, apiStatus, closeOpened, evidence, newHv, S25, samePerson, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.8] TC-128 Mở S25 trên thiết bị không chạy được 3D không phải là thao tác: không gửi ?open=1, mốc 60 phút không đổi', async () => {
  const { ctx, page } = await newHv({ balance: 100 }); // context A, WebGL
  const r = await apiBet(page, 10); // t0
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  const id = r.body.roundId as string;
  await serverClock(page, 10_000);
  expect((await apiPlay(page, id, 0, true)).body.question.graded.result).toBe('correct');
  await serverClock(page, 50_000); // t0+1'
  expect((await apiNext(page, id)).body.i).toBe(1);
  // the dev clock is an offset on the real clock: real time keeps flowing between the steps (QA 2026-12-09: ~10 s of real
  // time during step 1 pushed step 2 past t0+61') — the step-2 advance subtracts it so the server is at t0+60'50" as written
  const tNext = Date.now();
  // context B: same HV, WebGL off, requests recorded
  const { page: b } = await samePerson(ctx, { noWebGL: true });
  const reqs: string[] = [];
  b.on('request', (q) => {
    if (q.url().includes('/api/')) reqs.push(`${q.method()} ${new URL(q.url()).pathname}${new URL(q.url()).search}`);
  });
  // 1. t0+30'
  await serverClock(page, 29 * 60_000);
  await b.goto(S25);
  await expect(b.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 30_000 });
  await expect(b.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
  await expect(b.locator('[data-quiz-state]')).toHaveCount(0);
  await expect(b.getByText(/^Câu \d+\/20$/)).toHaveCount(0);
  await b.waitForTimeout(3000);
  console.log('B requests', JSON.stringify(reqs));
  await evidence(b, 'TC-128', 1);
  expect(reqs.filter((x) => x.startsWith('GET /api/game/quiz?open=1'))).toEqual([]);
  // 2. t0+60'50"
  const real = Date.now() - tNext;
  console.log("real ms since t0+1'", real);
  await serverClock(page, 30 * 60_000 + 50_000 - real);
  expect(await apiStatus(page)).toBe(true);
  // 3. t0+61'5"
  await serverClock(page, 15_000);
  expect(await apiStatus(page)).toBe(false);
  const v = (await api(page, 'GET', '/api/game/quiz?open=1')).round; // after the end: read the result
  console.log('round', JSON.stringify({ status: v?.status, endReason: v?.endReason }));
  expect(v.status).toBe('lost');
  expect(v.endReason).toBe('idle');
});
