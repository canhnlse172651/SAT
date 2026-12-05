import { expect, test } from '@playwright/test';
import { api, apiBet, call, closeOpened, hvOf, newHv, setWallet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-15.1] TC-093 HV B cùng workspace không thấy và không thao tác được lượt của HV A (404)', async () => {
  const A = await newHv({ balance: 100 });
  const r = await apiBet(A.page, 10);
  const id = r.body.roundId;
  const B = await hvOf(A.gvPage);
  await setWallet(B.page, 100);
  const lobby = await api(B.page, 'GET', '/api/game/quiz');
  expect(lobby.round).toBeNull();
  expect(JSON.stringify(lobby)).not.toContain(id);
  const ans = await call(B.page, 'POST', `/api/game/quiz/rounds/${id}/answers`, { i: 0, choice: 0 });
  const quit = await call(B.page, 'POST', `/api/game/quiz/rounds/${id}/quit`, {});
  expect([ans.status, quit.status]).toEqual([404, 404]);
  expect(ans.body.error.code).toBe('NOT_FOUND');
  expect((await api(A.page, 'GET', '/api/game/quiz')).round.status).toBe('active');
});
