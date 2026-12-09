// A different legacy code stored after a conversion (rollback / rolling deploy) is converted again — by GET /api/me/figure or the batch.
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, newHv } from './helpers';
import { myFigure, myItems, ownedEntries } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.1] TC-073 another legacy code is converted again (on read and by the batch)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  // precondition: converted 1303043300 (as TC-070)
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: '1303043300' }, 204);
  await api(page, 'POST', '/api/dev/profile/convert-figures');
  expect((await api<any>(page, 'GET', `/api/dev/profile/${id}`)).figureGiftCode).toBe('1303043300');
  const xu = (await api<any>(page, 'GET', '/api/game')).wallet.balance;
  // 1. another legacy code (clears the marker)
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: '0001050000' }, 204);
  // 2. the next GET /api/me/figure converts it
  const f = (await myFigure(page)).figure;
  expect(f).toMatchObject({ base: 'male', hair: 'spiky', hairColor: 'black', hat: 'cap', top: 'tee', bottom: 'shorts' });
  expect((await api<any>(page, 'GET', `/api/dev/profile/${id}`)).figureGiftCode).toBe('0001050000');
  expect(await myItems(page)).toContain('hat:cap');
  expect((await ownedEntries(id)).find((o) => o.itemId === 'hat:cap')?.source, 'source "Quà chuyển đổi"').toBe('conversion');
  expect((await api<any>(page, 'GET', '/api/game')).wallet.balance, 'no xu taken').toBe(xu);
  // 3. again, this time the batch converts it
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: '0001050000' }, 204);
  expect((await api<any>(page, 'GET', `/api/dev/profile/${id}`)).figureGiftCode).toBeNull();
  const sum = await api<any>(page, 'POST', '/api/dev/profile/convert-figures');
  console.log('[TC-073] batch', JSON.stringify(sum));
  expect(sum.converted).toBeGreaterThanOrEqual(1);
  expect(sum.granted, 'granted ≥ 1').toBeGreaterThanOrEqual(1);
  expect((await api<any>(page, 'GET', `/api/dev/profile/${id}`)).figureGiftCode).toBe('0001050000');
});
