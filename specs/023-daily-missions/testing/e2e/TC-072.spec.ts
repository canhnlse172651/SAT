import { expect, test } from '@playwright/test';
import { call, closeOpened, hvOf, newHv, newWorkspace, preset, today } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-14.3] TC-072 an HV of workspace B: a claim aimed at another HV and an unknown path → the same 404 NOT_FOUND, nothing changes', async ({ browser }) => {
  // the other HV (workspace A) with a reward ready
  const a = await newHv(browser);
  const ta = await preset(a.page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  const b = await hvOf(browser, (await newWorkspace(browser)).page);
  // 1. a hand-made claim with a valid day and a strange field pointing at the HV of A
  const r1 = await call(b.page, 'POST', '/api/missions/claims', { day: ta.day, slot: 'hard', userId: a.id });
  // 2. an unknown path
  const r2 = await call(b.page, 'POST', '/api/missions/x', { day: ta.day, slot: 'hard' });
  console.log(r1.status, JSON.stringify(r1.body), '|', r2.status, JSON.stringify(r2.body));
  expect(r2.status).toBe(404);
  expect(r1.status).toBe(404);
  expect(r1.body.error.code).toBe('NOT_FOUND');
  expect(r1.body.error.message).toBe(r2.body.error.message);
  // nothing of A changed
  const after = await today(a.page);
  expect(after.missions[2]).toMatchObject({ id: 'run-1', state: 'done' });
});
