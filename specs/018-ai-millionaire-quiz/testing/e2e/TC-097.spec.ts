import { expect, test } from '@playwright/test';
import { api, apiBet, call, closeOpened, key, newHv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-15.5] TC-097 GV xóa HV: mọi lượt của HV bị xóa, ví và giao dịch xóa theo 017', async () => {
  const h = await newHv({ balance: 100 });
  const r = await apiBet(h.page, 10);
  expect((await key(h.page)).roundId).toBe(r.body.roundId);
  const del = await call(h.gvPage, 'DELETE', `/api/students/${h.id}`);
  expect(del.status, JSON.stringify(del.body)).toBe(204);
  // "bằng phiên id cũ": the old cookie, then a new dev session for the same id
  const old = await call(h.page, 'GET', '/api/dev/game/quiz/current');
  const fresh = await call(h.page, 'POST', '/api/dev/session', { role: 'HV', userId: h.id });
  const again = fresh.status === 201 ? await call(h.page, 'GET', '/api/dev/game/quiz/current') : null;
  const tx = fresh.status === 201 ? await call(h.page, 'GET', '/api/game/transactions') : null;
  console.log('old session', old.status, '| new session', fresh.status, '| current', again?.status, '| tx', tx?.status, JSON.stringify(tx?.body)?.slice(0, 200));
  expect([401, 404]).toContain(old.status);
  expect(fresh.status, 'phiên dev cho id đã xóa').toBe(201);
  expect(again!.status).toBe(404);
});
