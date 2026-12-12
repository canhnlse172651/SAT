// AC-19.1 conversion of a legacy (10-character) figure: items gifted as "Quà chuyển đổi", no xu, marker set, figure kept, log.
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, newHv } from './helpers';
import { myFigure, myItems, ownedEntries, serverLogLines } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.1] [011:AC-19.2] [011:NFR-11] TC-070 converting a legacy figure gifts its items, keeps the figure, sets the marker', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  const before = (await api<any>(page, 'GET', '/api/game')).wallet.balance;
  // 1. the legacy code of the old Nữ starter set
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: '1303043300' }, 204);
  // 2. the batch
  const sum = await api<any>(page, 'POST', '/api/dev/profile/convert-figures');
  console.log('[TC-070] batch', JSON.stringify(sum));
  expect(Object.keys(sum).sort()).toEqual(['converted', 'granted', 'scanned', 'unreadable']);
  expect(sum.converted).toBeGreaterThanOrEqual(1);
  expect(sum.granted).toBeGreaterThanOrEqual(2);
  // 3. the marker
  expect((await api<any>(page, 'GET', `/api/dev/profile/${id}`)).figureGiftCode).toBe('1303043300');
  // 4. hv1: figure unchanged, items gifted, no xu, no ledger row
  const f = (await myFigure(page)).figure;
  console.log('[TC-070] GET /api/me/figure', JSON.stringify(f));
  expect(f).toMatchObject({ base: 'female', skin: 'light', hair: 'long', hairColor: 'black', hat: 'bow', top: 'tee', bottom: 'skirt', outfit: 'none' });
  const items = await myItems(page);
  expect(items).toEqual(expect.arrayContaining(['hat:bow', 'bottom:skirt']));
  expect((await api<any>(page, 'GET', '/api/game')).wallet.balance, 'xu unchanged').toBe(before);
  const tx = await api<any>(page, 'GET', '/api/game/transactions');
  console.log('[TC-070] transactions', JSON.stringify(tx).slice(0, 200));
  expect(JSON.stringify(tx), 'no ledger row').not.toMatch(/"kind"/);
  const src = await ownedEntries(id);
  expect(src.filter((o) => ['hat:bow', 'bottom:skirt'].includes(o.itemId)).map((o) => o.source).sort(), 'source "Quà chuyển đổi"').toEqual(['conversion', 'conversion']);
  // AC-19.3: the old code's garment colours (Áo phông hồng, Váy ngắn đỏ) are ignored — not returned as a choice
  console.log('[TC-070] colours in the answer', f.topColor, f.bottomColor, f.outfitColor);
  expect(f.topColor, 'the old pink top colour is ignored').not.toBe('pink');
  expect(f.bottomColor, 'the old red skirt colour is ignored').not.toBe('red');
  // 5. the log: profile.figure.conversion_gift with the HV id, items, result converted; no name / e-mail
  const lines = serverLogLines().filter((l) => l.action === 'profile.figure.conversion_gift' && l.userId === id);
  expect(lines.length).toBeGreaterThanOrEqual(1);
  expect(lines[0].result).toBe('converted');
  expect(lines[0].items).toEqual(expect.arrayContaining(['hat:bow', 'bottom:skirt']));
  for (const l of lines) expect(JSON.stringify(l)).not.toMatch(/HV QA|@sat\.dev/);
});
