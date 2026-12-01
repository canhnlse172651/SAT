import { expect, test } from '@playwright/test';
import { call, closeOpened, gv, newHv, newWorkspace, prayApi } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.3] TC-096 a missing id, a malformed id and another workspace\'s prayer: the same 404 NOT_FOUND with the same message', async ({ browser }) => {
  test.setTimeout(60_000);
  // Lời X của workspace 1
  const hv = await newHv(browser);
  const x = await prayApi(hv.page, `Lời X ${Date.now()}`);
  expect(x.status).toBe(201);
  const gv1 = await gv(browser);
  const gv2 = await newWorkspace(browser);
  // 1. GV workspace 1 PATCH …/000000000000000000000000  2. PATCH …/abc  3. GV2 với X
  const r = [
    await call(gv1.page, 'PATCH', '/api/temple-prayers/000000000000000000000000', { read: true }),
    await call(gv1.page, 'PATCH', '/api/temple-prayers/abc', { read: true }),
    await call(gv2.page, 'PATCH', `/api/temple-prayers/${x.body.prayer.id}`, { read: true }),
  ];
  console.log(JSON.stringify(r));
  for (const a of r) {
    expect(a.status).toBe(404);
    expect(a.body.error.code).toBe('NOT_FOUND');
    expect(a.body.error.message).toBe(r[0]!.body.error.message);
    expect(Object.keys(a.body.error).sort()).toEqual(Object.keys(r[0]!.body.error).sort());
  }
});
