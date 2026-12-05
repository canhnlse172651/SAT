import { expect, test } from '@playwright/test';
import { api, apiBet, key, apiSeq, closeOpened, newHv, passwordOf, serverClock, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-15.4] TC-096 HV bị khóa: lượt kết thúc là thua sau 60 phút, lượt cũ và giao dịch còn nguyên', async () => {
  const h = await newHv({ balance: 100 });
  // the HV signs in once at A01 (account "Đang hoạt động", so the GV can lock it)
  await api(h.page, 'POST', '/api/auth/login', { email: h.email, password: await passwordOf(h.gvPage, h.email) });
  const r = await apiBet(h.page, 10);
  await apiSeq(h.page, r.body.roundId, 0, 'r');
  const txBefore = await transactions(h.page);
  await api(h.gvPage, 'POST', `/api/students/${h.id}/lock`, {});
  await serverClock(h.gvPage, 61 * 60_000);
  await api(h.gvPage, 'POST', `/api/students/${h.id}/unlock`, {});
  // the lock ended the HV's sessions: sign in again (dev session)
  await api(h.page, 'POST', '/api/dev/session', { role: 'HV', userId: h.id }, 201);
  const lobby = await api(h.page, 'GET', '/api/game/quiz');
  console.log('round after unlock', JSON.stringify({ s: lobby.round?.status, r: lobby.round?.endReason, id: lobby.round?.roundId }));
  const k = await key(h.page);
  console.log('dev current', k.roundId === r.body.roundId, k.status);
  expect(k.roundId).toBe(r.body.roundId);
  expect(k.status).toBe('lost');
  // opening S25 (?open=1) returns the round that ended while away, with its end reason
  const opened = (await api(h.page, 'GET', '/api/game/quiz?open=1')).round;
  expect(opened?.roundId).toBe(r.body.roundId);
  expect(opened.status).toBe('lost');
  expect(opened.endReason).toBe('idle');
  const txAfter = await transactions(h.page);
  expect(txAfter).toEqual(txBefore);
  expect(lobby.balance).toBe(90);
});
