import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, guide, mission, newHv, openMap, openPanel, preset, row, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.7] [023:AC-3.1] TC-016 old mission "Dạo qua cầu gỗ": "Chỉ đường" → "Công viên" → "Hồ và cầu gỗ" → 1/1 "Hoàn thành" (row "Chủ đề", "+30 xu")', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'run-10', 'run-20']);
  await openMap(page);
  await guide(page, 'Công viên', 'Hồ và cầu gỗ');
  await waitWalk(page);
  await expect.poll(async () => (await mission(page, 'bridge')).state, { timeout: 5000 }).toBe('done');
  await openPanel(page);
  const r = row(page, 'bridge');
  await expect(r.locator('.mission-row__name')).toHaveText('Dạo qua cầu gỗ');
  expect((await r.locator('.mission-row__tier').innerText()).trim().toLowerCase()).toBe('chủ đề');
  await expect(r.locator('.mission-row__xu')).toHaveText('+30 xu');
  await expect(r.locator('.mission-row__count')).toHaveText('1/1');
  await expect(r.locator('.mission-row__state')).toHaveText('Hoàn thành');
  await evidence(page, 'TC-016', 1);
});
