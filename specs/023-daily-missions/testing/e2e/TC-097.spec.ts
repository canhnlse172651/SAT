import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, mission, newHv, openMap, openPanel, preset, row, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.7] TC-097 old mission "Học tình huống «Báo phòng có vấn đề» ở Khách sạn" counts hotel stage 3', async ({ browser }) => {
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'run-10', 'street-2@khach-san-2']);
  // 1. Learn stage 3 of Khách sạn (the phone call) — stages 1 – 2 first, as the story requires.
  const id = await stagesViaApi(page, 'khach-san', 2);
  expect((await mission(page, 'street-2@khach-san-2')).progress).toBe(0);
  await stagesViaApi(page, 'khach-san', 3, 3, id);
  // 2. GET today.
  const m = await mission(page, 'street-2@khach-san-2');
  expect(m).toMatchObject({ progress: 1, target: 1, state: 'done' });
  await openMap(page);
  await openPanel(page);
  await expect(row(page, 'street-2@khach-san-2').locator('.mission-row__name')).toHaveText('Học tình huống «Báo phòng có vấn đề» ở Khách sạn');
  await expect(row(page, 'street-2@khach-san-2').locator('.mission-row__count')).toHaveText('1/1');
});
