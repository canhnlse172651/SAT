import { expect, test } from '@playwright/test';
import { call, city, closeOpened, rawJoin } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-10.3] TC-066 the GV, another workspace\'s HV and a missing id all get the same 404 NOT_FOUND, no city data', async ({ browser }) => {
  test.setTimeout(150_000);
  const w1 = await city(browser, ['HV A']);
  const w2 = await city(browser, ['HV X']);
  const [a] = w1.hvs;
  const [x] = w2.hvs;
  await rawJoin(x!);
  const aCid = await rawJoin(a!);
  const answers: { status: number; code?: string }[] = [];
  const check = (r: { status: number; body: any }, what: string) => {
    expect(r.status, what).toBe(404);
    expect(r.body?.error?.code, what).toBe('NOT_FOUND');
    expect(JSON.stringify(r.body)).not.toMatch(/players|messages|hello/);
    answers.push({ status: r.status, code: r.body?.error?.code });
  };
  // 1. GV
  const gs = await w1.g.page.request.get('/api/city/stream?tab=gv');
  expect(gs.status()).toBe(404);
  const gBody = await gs.json();
  expect(gBody.error.code).toBe('NOT_FOUND');
  check(await call(w1.g.page, 'POST', '/api/city/channel', { cid: 'x', text: 'hi' }), 'GV channel');
  // 2. A → X (other workspace), A → missing id, A blocks X
  check(await call(a!.page, 'POST', '/api/city/invites', { cid: aCid, to: x!.id }), 'invite X');
  check(await call(a!.page, 'POST', '/api/city/invites', { cid: aCid, to: '0123456789abcdef01234567' }), 'invite missing');
  check(await call(a!.page, 'POST', '/api/city/blocks', { userId: x!.id }), 'block X');
  const msgs = new Set(answers.map((x) => JSON.stringify(x)));
  expect(msgs.size).toBe(1);
});
