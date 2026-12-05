import { expect, test } from '@playwright/test';
import { DESKTOP, call, closeOpened, gvPage, newHv, runId } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-12.2] TC-138 restaurant situations and GV calls answer 404 as A05; invalid stages 400 VALIDATION_ERROR', async ({ browser }) => {
  test.setTimeout(90_000);
  const hv = await newHv(browser, { viewport: DESKTOP });
  // reference: the A05 404 the HV gets for an unknown situation
  const ref = await call(hv.page, 'POST', '/api/conversation/progress/khong-co', { mistakes: 0 });
  expect(ref.status).toBe(404);
  // 1.
  const r1 = await call(hv.page, 'POST', '/api/conversation/progress/nha-hang-1', { mistakes: 0 });
  console.log('[TC-138] 1', r1.status, JSON.stringify(r1.body));
  expect(r1.status).toBe(404);
  expect(r1.body.error.code).toBe(ref.body.error.code);
  expect(r1.body.error.message).toBe(ref.body.error.message);
  // 2.
  const id = runId();
  for (const [stage, mistakes] of [[0, 0], [6, 0], [1, -1]] as const) {
    const r = await call(hv.page, 'POST', '/api/conversation/story/stages', { topic: 'nha-hang', runId: id, stage, mistakes });
    console.log('[TC-138] 2', stage, mistakes, r.status, JSON.stringify(r.body));
    expect(r.status, `stage ${stage} mistakes ${mistakes}`).toBe(400);
    expect(r.body.error.code).toBe('VALIDATION_ERROR');
  }
  // 3.
  const gv = await gvPage(browser);
  const r3 = await call(gv.page, 'GET', '/api/conversation/story');
  console.log('[TC-138] 3', r3.status, JSON.stringify(r3.body));
  expect(r3.status).toBe(404);
  expect(r3.body.error.code).toBe(ref.body.error.code);
  expect(r3.body.error.message, 'the same A05 message as the HV gets').toBe(ref.body.error.message);
});
