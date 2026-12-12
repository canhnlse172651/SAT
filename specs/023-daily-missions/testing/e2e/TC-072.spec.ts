import { expect, test } from '@playwright/test';
import { balanceOf, call, closeOpened, hvOf, newHv, newWorkspace, preset, today } from './helpers';

test.afterEach(closeOpened);

// V26-97 Q6: a strange field is invalid input → 400 VALIDATION_ERROR (as TC-085 step 3); an unknown path → the A05 404.
test('[023:AC-14.3] [023:NFR-6] TC-072 an HV of workspace B: a claim with a strange "userId" → 400, an unknown path → 404 NOT_FOUND, nothing of A changes', async ({ browser }) => {
  // the other HV (workspace A) with a reward ready
  const a = await newHv(browser);
  const ta = await preset(a.page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  const balA = await balanceOf(a.page);
  const b = await hvOf(browser, (await newWorkspace(browser)).page);
  // 1. a hand-made claim with a valid day and a strange field pointing at the HV of A
  const r1 = await call(b.page, 'POST', '/api/missions/claims', { day: ta.day, slot: 'hard', userId: a.id });
  // 2. an unknown path
  const r2 = await call(b.page, 'POST', '/api/missions/x', { day: ta.day, slot: 'hard' });
  console.log(r1.status, JSON.stringify(r1.body), '|', r2.status, JSON.stringify(r2.body));
  expect(r1.status).toBe(400);
  expect(r1.body.error.code).toBe('VALIDATION_ERROR');
  expect(r2.status).toBe(404);
  expect(r2.body.error.code).toBe('NOT_FOUND');
  expect.soft(r2.body.error.message, 'the A05 sentence').toBe('Không tìm thấy nội dung bạn yêu cầu.');
  // 3. nothing of A changed: "run-1" still done, not claimed, same balance
  const after = await today(a.page);
  expect(after.missions[2]).toMatchObject({ id: 'run-1', state: 'done' });
  expect(await balanceOf(a.page)).toBe(balA);
  // B's own missions are untouched as well (nothing was claimed)
  for (const m of (await today(b.page)).missions) expect(m.state).not.toBe('claimed');
});
