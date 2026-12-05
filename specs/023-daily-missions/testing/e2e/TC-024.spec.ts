import { expect, test } from '@playwright/test';
import { PHONE, badge, claim, closeOpened, evidence, missionsButton, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-4.3] TC-024 badge and name: dot "còn 3 nhiệm vụ đang làm" → "1" → "4" → none "đã nhận hết phần thưởng hôm nay"', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  const ids: [string, string, string] = ['topic@sieu-thi-cho', 'temple', 'run-1'];
  await preset(page, ids, [0, 0, 0]);
  await openMap(page);
  await expect(badge(page)).toHaveAttribute('data-badge', 'dot');
  await expect(missionsButton(page)).toHaveAccessibleName('Nhiệm vụ, còn 3 nhiệm vụ đang làm');
  await evidence(page, 'TC-024', 1);
  await preset(page, ids, [1, 0, 1]);
  await openMap(page);
  await expect(badge(page)).toHaveAttribute('data-badge', '1');
  await expect(badge(page)).toHaveText('1');
  await expect(missionsButton(page)).toHaveAccessibleName('Nhiệm vụ, 1 phần thưởng chờ nhận');
  await evidence(page, 'TC-024', 2);
  await preset(page, ids, [3, 2, 1]);
  await openMap(page);
  await expect(badge(page)).toHaveText('4');
  await expect(missionsButton(page)).toHaveAccessibleName('Nhiệm vụ, 4 phần thưởng chờ nhận');
  await evidence(page, 'TC-024', 3);
  for (const s of ['easy', 'medium', 'hard', 'bonus']) expect((await claim(page, s)).status).toBe(200);
  await openMap(page);
  await expect(badge(page)).toHaveCount(0);
  await expect(missionsButton(page)).toHaveAccessibleName('Nhiệm vụ, đã nhận hết phần thưởng hôm nay');
  await evidence(page, 'TC-024', 4);
});
