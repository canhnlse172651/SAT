import { expect, test } from '@playwright/test';
import { call, closeOpened, myPrayers, newHv, prayApi } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.1] [024:NFR-7] TC-092 another HV reads only their own prayers and gets 404 on the GV list', async ({ browser }) => {
  test.setTimeout(60_000);
  // Học viên Một có lời X
  const mot = await newHv(browser);
  const hai = await newHv(browser);
  const x = await prayApi(mot.page, `Lời X của Một ${Date.now()}`);
  expect(x.status).toBe(201);
  expect((await prayApi(hai.page, 'Lời của Hai')).status).toBe(201);
  // 1. Học viên Hai gọi GET /api/temple/prayers
  const mine = await myPrayers(hai.page);
  expect(mine.map((p) => p.text)).toEqual(['Lời của Hai']);
  expect(mine.some((p) => p.id === x.body.prayer.id)).toBe(false);
  // 2. Học viên Hai gọi GET /api/temple-prayers
  const r = await call(hai.page, 'GET', '/api/temple-prayers');
  console.log(r.status, JSON.stringify(r.body));
  expect(r.status).toBe(404);
  expect(r.body.error.code).toBe('NOT_FOUND');
  expect(JSON.stringify(r.body)).not.toContain('Lời X');
});
