// Saving an item of the other gender is refused (genderMismatch) and logged; the dialog shows the invalid message on a 400.
import { expect, test } from '@playwright/test';
import { call } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import { INVALID, body, myFigure, openDialog, radio, saveBtn, saveFigure, serverLogLines } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-17.4] TC-085 an item of the other gender is refused; the dialog message on a 400', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:bow', 'top:vest']);
  await saveFigure(page, body('male'));
  const saved = await myFigure(page);
  // 1. Nam + Nơ cài tóc
  const a = await call(page, 'PUT', '/api/me/figure', body('male', { hat: 'bow' }));
  console.log('[TC-085] 1', a.status, JSON.stringify(a.body?.error));
  expect(a.status).toBe(400);
  expect(a.body.error.code).toBe('VALIDATION_ERROR');
  expect(a.body.error.details).toMatchObject({ group: 'hat', reason: 'genderMismatch' });
  // 2. Nữ + Áo vest
  const b = await call(page, 'PUT', '/api/me/figure', body('female', { top: 'vest' }));
  console.log('[TC-085] 2', b.status, JSON.stringify(b.body?.error));
  expect(b.status).toBe(400);
  expect(b.body.error.code).toBe('VALIDATION_ERROR');
  expect(b.body.error.details).toMatchObject({ group: 'top', reason: 'genderMismatch' });
  // 3. unchanged
  expect(await myFigure(page)).toEqual(saved);
  // 4. (E2E) the save answered 400 → the message
  await openDialog(page);
  await page.route('**/api/me/figure', (route) =>
    route.request().method() === 'PUT'
      ? route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: { code: 'VALIDATION_ERROR', message: INVALID, details: { group: 'hat', reason: 'genderMismatch' }, requestId: 'qa' } }) })
      : route.continue(),
  );
  await radio(page, 'Màu tóc: Nâu').click();
  await saveBtn(page).click();
  await expect(page.getByRole('alert').filter({ hasText: INVALID }).first()).toBeVisible();
  await evidence(page, 'TC-085', 4);
  // the log of 1 – 2
  const lines = serverLogLines().filter((l) => l.action === 'profile.figure.save' && l.reason === 'genderMismatch' && l.userId === id);
  expect(lines.map((l) => l.group).sort()).toEqual(['hat', 'top']);
});
