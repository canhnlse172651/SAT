// PUT /api/me/figure refuses incomplete / unknown / not-owned / conflicting figures as a whole; the UI message; the log.
import { expect, test } from '@playwright/test';
import { call } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import { INVALID, body, myFigure, openDialog, radio, saveBtn, saveFigure, serverLogLines } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-17.4] [011:NFR-11] TC-048 invalid figures are refused whole (400 + details), X kept, UI message, log', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:cap']);
  const X = body('female', { hair: 'bun', hairColor: 'brown' });
  await saveFigure(page, X);
  const saved = await myFigure(page);
  const without = (k: string) => Object.fromEntries(Object.entries(X).filter(([key]) => key !== k));
  expect(Object.keys(X).sort()).toEqual(
    ['accessory', 'base', 'bottom', 'bottomColor', 'hair', 'hairColor', 'hat', 'outfit', 'outfitColor', 'shoes', 'skin', 'top', 'topColor'],
  );
  // 1. ten refused bodies
  const cases: [string, unknown, string, string?][] = [
    ['thiếu skin', without('skin'), 'invalid'],
    ['thiếu shoes', without('shoes'), 'invalid'],
    ['base "other"', { ...X, base: 'other' }, 'invalid'],
    ['skin "green"', { ...X, skin: 'green' }, 'invalid'],
    ['hat "cowboy"', { ...X, hat: 'cowboy' }, 'invalid'],
    ['hairColor "purple"', { ...X, hairColor: 'purple' }, 'invalid'],
    ['khóa thừa hatColor', { ...X, hatColor: 'red' }, 'invalid'],
    ['accessory "wings" (không sở hữu)', { ...X, accessory: 'wings' }, 'notOwned', 'accessory:wings'],
    ['hat "crown" (không sở hữu)', { ...X, hat: 'crown' }, 'notOwned', 'hat:crown'],
    ['outfit "dollDress" + top "jacket"', { ...X, outfit: 'dollDress', top: 'jacket' }, 'outfitConflict'],
  ];
  for (const [what, b, reason, itemId] of cases) {
    const r = await call(page, 'PUT', '/api/me/figure', b);
    console.log(`[TC-048] ${what}: ${r.status} ${JSON.stringify(r.body?.error?.details)}`);
    expect(r.status, what).toBe(400);
    const det = r.body.error.details;
    expect(typeof det.group, `${what}: details.group`).toBe('string');
    expect(det.group.length, `${what}: details.group`).toBeGreaterThan(0);
    expect(det.reason, `${what}: details.reason`).toBe(reason);
    if (itemId) expect(det.itemId, `${what}: details.itemId`).toBe(itemId);
    expect(await myFigure(page), `${what}: X kept`).toEqual(saved);
  }
  // 2. a valid save with hat "cap"
  const ok = await call(page, 'PUT', '/api/me/figure', { ...X, hat: 'cap' });
  expect(ok.status, '2: valid save').toBe(200);
  expect((await myFigure(page)).figure.hat).toBe('cap');
  // 3. S10: the save request rewritten to accessory "wings" → the UI message
  await openDialog(page);
  await page.route('**/api/me/figure', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    const sent = JSON.parse(route.request().postData() ?? '{}');
    await route.continue({ postData: JSON.stringify({ ...sent, accessory: 'wings' }) });
  });
  await radio(page, 'Màu tóc: Đỏ').click();
  await saveBtn(page).click();
  await expect(page.getByRole('alert').filter({ hasText: INVALID }).first()).toBeVisible();
  expect((await myFigure(page)).figure.hairColor, '3: nothing saved').toBe('brown');
  await evidence(page, 'TC-048', 3);
  // 4. the server log: profile.figure.save per request, rejected group / itemId, no name / e-mail
  const lines = serverLogLines().filter((l) => l.action === 'profile.figure.save' && String(l.userId) === id);
  expect(lines.length).toBeGreaterThanOrEqual(12);
  expect(lines.some((l) => l.reason === 'notOwned' && l.itemId === 'accessory:wings')).toBe(true);
  for (const l of lines) expect(JSON.stringify(l)).not.toMatch(/HV QA|@sat\.dev/);
});
