import { expect, test } from '@playwright/test';
import { call, closeOpened, gv, reqId } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.5] TC-007 GV gọi API trò chơi → 404 NOT_FOUND cùng thân, không trường xu / lượt', async () => {
  const { page } = await gv();
  const rs = [
    await call(page, 'GET', '/api/game/quiz'),
    await call(page, 'GET', '/api/game/quiz/status'),
    await call(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 10, sound: false, requestId: reqId() }),
  ];
  const strip = (b: any) => JSON.stringify({ ...b, error: { ...b.error, requestId: undefined } });
  for (const r of rs) {
    expect(r.status).toBe(404);
    expect(r.body.error.code).toBe('NOT_FOUND');
    expect(JSON.stringify(r.body)).not.toMatch(/balance|round|bet|xu/);
  }
  expect(new Set(rs.map((r) => strip(r.body))).size).toBe(1);
});
