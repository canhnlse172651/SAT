import { expect, test } from '@playwright/test';
import { api, apiBet, call, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-15.3] TC-095 HV workspace khác: mọi thao tác trên lượt của A, id sai định dạng, id không tồn tại → 404 giống hệt', async () => {
  const A = await newHv({ balance: 100 });
  const r = await apiBet(A.page, 10);
  const id = r.body.roundId;
  const C = await newHv({ balance: 100 });
  const reqs: [string, unknown][] = [
    [`${id}/answers`, { i: 0, choice: 0 }],
    [`${id}/fifty`, { i: 0 }],
    [`${id}/quit`, {}],
    [`${id}/next`, { sound: false }],
    ['abc/answers', { i: 0, choice: 0 }],
    ['0123456789abcdef01234567/answers', { i: 0, choice: 0 }],
  ];
  const bodies = new Set<string>();
  for (const [p, b] of reqs) {
    const res = await call(C.page, 'POST', `/api/game/quiz/rounds/${p}`, b);
    expect(res.status, p).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    bodies.add(JSON.stringify({ ...res.body.error, requestId: undefined }));
  }
  expect(bodies.size).toBe(1);
  const a = (await api(A.page, 'GET', '/api/game/quiz')).round;
  expect({ status: a.status, i: a.i, wrong: a.wrong, fiftyUsed: a.fiftyUsed }).toEqual({ status: 'active', i: 0, wrong: 0, fiftyUsed: false });
});
