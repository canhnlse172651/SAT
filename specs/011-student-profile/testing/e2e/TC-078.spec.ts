// NFR-11: every figure save / refusal / reset / conversion is logged with the HV id and the outcome, never a name or e-mail.
import { expect, test } from '@playwright/test';
import { api, call } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, newHv, own } from './helpers';
import { body, serverLogLines } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:NFR-11] [011:AC-17.1] [011:AC-17.2] [011:AC-17.4] TC-078 figure actions in the server log (profile.*), no PII', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id, name } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:cap']);
  // 1 – 5. the actions
  expect((await call(page, 'PUT', '/api/me/figure', body('male', { hat: 'cap' }))).status).toBe(200);
  expect((await call(page, 'PUT', '/api/me/figure', body('male', { accessory: 'wings' }))).status).toBe(400);
  expect((await call(page, 'PUT', '/api/me/figure', body('male', { skin: 'green' }))).status).toBe(400);
  expect((await call(page, 'PUT', '/api/me/figure', body('female', { outfit: 'aoDai', top: 'jacket' }))).status).toBe(400);
  expect((await call(page, 'DELETE', '/api/me/figure')).status).toBe(200);
  // 6. a legacy conversion
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: '1303043300' }, 204);
  await api(page, 'POST', '/api/dev/profile/convert-figures');
  // the log lines
  const all = serverLogLines();
  const mine = all.filter((l) => String(l.action ?? '').startsWith('profile.figure') && (l.userId === id || l.action === 'profile.figure.conversion_batch'));
  const saves = mine.filter((l) => l.action === 'profile.figure.save');
  expect(saves.map((l) => l.result)).toEqual(['ok', 'rejected', 'rejected', 'rejected']);
  expect(saves[1]).toMatchObject({ group: 'accessory', reason: 'notOwned', itemId: 'accessory:wings' });
  expect(saves[2]).toMatchObject({ group: 'skin', reason: 'invalid' });
  expect(saves[3]).toMatchObject({ reason: 'outfitConflict' });
  expect(mine.some((l) => l.action === 'profile.figure.reset')).toBe(true);
  expect(mine.some((l) => l.action === 'profile.figure.conversion_gift' && l.result === 'converted')).toBe(true);
  expect(mine.some((l) => l.action === 'profile.figure.conversion_batch')).toBe(true);
  for (const l of mine) {
    expect(l.time ?? l.ts ?? l.timestamp, 'a time').toBeTruthy();
    expect(JSON.stringify(l)).not.toContain(name);
    expect(JSON.stringify(l)).not.toMatch(/@sat\.dev/);
  }
});
