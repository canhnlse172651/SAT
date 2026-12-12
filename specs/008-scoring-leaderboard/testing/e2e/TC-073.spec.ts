import { expect, test } from '@playwright/test';
import { DUNG_FIGURE, DUNG_ITEMS, closeOpened, decodeFigure, evidence, gvPage, openS09, refresh, saveFigure, stageFigures, tc073Data } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-7.8] [008:AC-7.15] TC-073 the stage draws each saved figure, a new one only after the next load', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page: gv } = await gvPage(browser);
  const d = await tc073Data(browser, gv);
  const an = d.pages.An;

  // 1. An opens S09 of class A and reads the stage's `data-figures`: podium An, Bình, Chi; crowd Dũng.
  await openS09(an);
  const codes = await stageFigures(an);
  expect(codes).toHaveLength(4);
  // An (1st) has saved nothing: the default figure.
  expect(codes[0]).toBe('-');
  const dung = decodeFigure(codes[3]!);
  expect(dung).toMatchObject(DUNG_FIGURE);
  await evidence(an, 'TC-073', 1);

  // 2. Dũng changes the hat to "Vương miện" and saves while An's S09 is open.
  const crowned = { ...DUNG_FIGURE, hat: 'crown' };
  const saved = await saveFigure(d.pages.Dũng, crowned, [...DUNG_ITEMS, 'hat:crown']);
  expect(saved.status, `Dũng (Nam) saves "Vương miện": ${JSON.stringify(saved.body)}`).toBe(200);

  // 3. 30 s later the open S09 is unchanged; after "Làm mới" Dũng wears "Vương miện".
  await an.waitForTimeout(30_000);
  expect(await stageFigures(an)).toEqual(codes);
  await refresh(an);
  const after = await stageFigures(an);
  expect(decodeFigure(after[3]!)).toMatchObject({ hat: 'crown' });
  await evidence(an, 'TC-073', 2);
});
