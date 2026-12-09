// The batch is idempotent: a second run converts and gifts nothing, the marker stays.
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, newHv } from './helpers';
import { myItems } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.1] TC-075 a second batch run changes nothing', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: '1303043300' }, 204);
  const first = await api<any>(page, 'POST', '/api/dev/profile/convert-figures');
  expect(first.converted).toBeGreaterThanOrEqual(1);
  const items = await myItems(page);
  // 1. second run
  const second = await api<any>(page, 'POST', '/api/dev/profile/convert-figures');
  console.log('[TC-075] runs', JSON.stringify(first), JSON.stringify(second));
  expect(second).toEqual({ scanned: 0, converted: 0, unreadable: 0, granted: 0 });
  // 2. items unchanged
  expect(await myItems(page)).toEqual(items);
  // 3. marker unchanged
  expect((await api<any>(page, 'GET', `/api/dev/profile/${id}`)).figureGiftCode).toBe('1303043300');
});
