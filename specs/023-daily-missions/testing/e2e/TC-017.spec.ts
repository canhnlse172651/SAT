import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, guide, mission, newHv, openMap, openPanel, preset, row, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.7] [023:AC-3.1] TC-017 old mission "Nghỉ chân ở chòi nghỉ mát": "Chỉ đường" → "Công viên" → "Chòi nghỉ mát" → 1/1 "Hoàn thành"', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['gazebo', 'run-10', 'run-20']);
  await openMap(page);
  await guide(page, 'Công viên', 'Chòi nghỉ mát');
  await waitWalk(page);
  await expect.poll(async () => (await mission(page, 'gazebo')).state, { timeout: 5000 }).toBe('done');
  await openPanel(page);
  const r = row(page, 'gazebo');
  await expect(r.locator('.mission-row__name')).toHaveText('Nghỉ chân ở chòi nghỉ mát');
  await expect(r.locator('.mission-row__count')).toHaveText('1/1');
  await expect(r.locator('.mission-row__state')).toHaveText('Hoàn thành');
  await evidence(page, 'TC-017', 1);
});
