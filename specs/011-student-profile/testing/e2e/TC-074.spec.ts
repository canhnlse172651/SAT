// An unreadable legacy code: marked, nothing gifted, the default figure is shown; the log says "unreadable".
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv } from './helpers';
import { DEFAULT_ALT, area, drawn, myItems, serverLogLines } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.1] [011:NFR-11] TC-074 an unreadable legacy code: marked, nothing gifted, default figure', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  // 1. unreadable legacy code
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: 'z000000000' }, 204);
  // 2. the batch
  const sum = await api<any>(page, 'POST', '/api/dev/profile/convert-figures');
  console.log('[TC-074] batch', JSON.stringify(sum));
  expect(sum.unreadable).toBe(1);
  expect(sum.granted).toBe(0);
  // 3. marker, items, S10
  expect((await api<any>(page, 'GET', `/api/dev/profile/${id}`)).figureGiftCode).toBe('z000000000');
  expect(await myItems(page)).toEqual([]);
  await page.goto(S10);
  await drawn(area(page));
  await expect(area(page)).toHaveAttribute('data-figure', DEFAULT_ALT);
  await evidence(page, 'TC-074', 3);
  // 4. the log
  const lines = serverLogLines().filter((l) => l.action === 'profile.figure.conversion_gift' && l.userId === id);
  expect(lines.map((l) => l.result)).toContain('unreadable');
  for (const l of lines) expect(JSON.stringify(l)).not.toMatch(/HV QA|@sat\.dev/);
});
