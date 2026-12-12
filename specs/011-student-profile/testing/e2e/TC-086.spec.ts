// Garment colours are never refused and never stored: two saves with different colours give the same figure and code.
import { expect, test } from '@playwright/test';
import { call } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, newHv, own } from './helpers';
import { body, encodeFigure, myFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.3] TC-086 the sent garment colour is ignored: same figure, same code', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  await own(page, ['top:hoodie']);
  const results: { figure: any; stored: string }[] = [];
  for (const topColor of ['pink', 'blue']) {
    const r = await call(page, 'PUT', '/api/me/figure', body('female', { top: 'hoodie', topColor }));
    expect(r.status, `topColor ${topColor}`).toBe(200);
    const f = (await myFigure(page)).figure;
    const stored = (await call(page, 'GET', `/api/dev/profile/${id}`)).body.figure as string;
    results.push({ figure: f, stored });
  }
  console.log('[TC-086]', JSON.stringify(results));
  expect(results[0]!.figure).toEqual(results[1]!.figure);
  expect(results[0]!.stored).toBe(results[1]!.stored);
  expect(results[0]!.figure.topColor).toBe('green');
  expect(results[0]!.stored).toBe(encodeFigure(body('female', { top: 'hoodie' }) as never));
});
