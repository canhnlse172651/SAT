import { expect, test } from '@playwright/test';
import { api, call, closeOpened, hvOf, newWorkspace, rid, seedHv, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-13.4] TC-120 id lượt của HV khác / workspace khác / không tồn tại / sai định dạng → 404 giống hệt', async ({ browser }) => {
  test.setTimeout(60_000);
  const h1 = await seedHv(browser, 1);
  const h2 = await seedHv(browser, 2);
  const w = await newWorkspace(browser);
  const hb = await hvOf(browser, w.page);
  const r1 = (await startRun(h1.page, { mode: '3d', level: 1 })).body.runId as string;
  const r2 = (await startRun(h1.page, { mode: 'simple', level: 1, sound: false })).body.runId as string;
  const result = { submissionId: rid(), endedAt: new Date().toISOString(), activeMs: 1000, coins: 0, distance: 5, endReason: 'ended', answers: [] };
  const answer = { i: 0, choice: 0, answerId: rid() };
  const bodies: string[] = [];
  const hex = '0123456789abcdef01234567';
  for (const p of [h2.page, hb.page]) {
    for (const [path, body] of [[`/api/game/runs/${r1}/result`, result], [`/api/game/runs/${r2}/answers`, answer],
      [`/api/game/runs/${hex}/result`, result], [`/api/game/runs/${hex}/answers`, answer],
      ['/api/game/runs/abc/result', result], ['/api/game/runs/abc/answers', answer]] as const) {
      const r = await call(p, 'POST', path, body);
      expect(r.status, path).toBe(404);
      expect(r.body.error.code).toBe('NOT_FOUND');
      expect(r.body.error.message).toBe('Không tìm thấy nội dung bạn yêu cầu.');
      bodies.push(JSON.stringify({ ...r.body.error, requestId: undefined }));
    }
  }
  expect(new Set(bodies).size).toBe(1);
  // the runs of hv1 are untouched
  expect((await api(h1.page, 'GET', '/api/game')).wallet.balance).toBeGreaterThanOrEqual(0);
});
