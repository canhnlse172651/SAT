import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row, stagesViaApi, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.7] [023:AC-13.1] TC-102 old topic-8 missions count airport stage 1 (8.2) and station stage 2 (8.3)', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'run-10', 'street-2@ga-tau-san-bay-2']);
  // 1. GET, panel, "Đi tới".
  const m = await mission(page, 'street-2@ga-tau-san-bay-2');
  expect(m).toMatchObject({ target: 1, progress: 0 });
  await openMap(page);
  await openPanel(page);
  const r = row(page, 'street-2@ga-tau-san-bay-2');
  await expect(r.locator('.mission-row__name')).toHaveText('Học tình huống «Làm thủ tục bay» ở Ga tàu');
  await evidence(page, 'TC-102', 1);
  await r.getByRole('button', { name: 'Đi tới' }).click();
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('station');
  // 2. Airport stage 1 → 1/1 "Hoàn thành".
  await stagesViaApi(page, 'san-bay', 1);
  expect(await mission(page, 'street-2@ga-tau-san-bay-2')).toMatchObject({ progress: 1, state: 'done' });
  // 3. Second time: «Tàu bị trễ» — station stage 1 (8.1) does not count, stage 2 (8.3) does.
  const p2 = await newHv(browser, { viewport: DESKTOP });
  await preset(p2.page, ['bridge', 'run-10', 'street-2@ga-tau-san-bay-3']);
  const id = await stagesViaApi(p2.page, 'ga-tau-san-bay', 1);
  expect((await mission(p2.page, 'street-2@ga-tau-san-bay-3')).progress, 'station stage 1 (8.1) not counted').toBe(0);
  await stagesViaApi(p2.page, 'ga-tau-san-bay', 2, 2, id);
  expect(await mission(p2.page, 'street-2@ga-tau-san-bay-3')).toMatchObject({ progress: 1, target: 1, state: 'done' });
  await openMap(p2.page);
  await openPanel(p2.page);
  await expect(row(p2.page, 'street-2@ga-tau-san-bay-3').locator('.mission-row__name')).toHaveText('Học tình huống «Tàu bị trễ» ở Ga tàu');
  await expect(row(p2.page, 'street-2@ga-tau-san-bay-3').locator('.mission-row__count')).toHaveText('1/1');
  await evidence(p2.page, 'TC-102', 2);
});
