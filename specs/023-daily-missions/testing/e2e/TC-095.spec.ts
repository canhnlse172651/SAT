import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.6] TC-095 "Hoàn thành chủ đề Khách sạn": Vừa, +40 xu, 0/5, description; "Đi tới" walks to Khách sạn', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'street-1@khach-san', 'quiz-5']);
  // 1. GET today.
  const m = await mission(page, 'street-1@khach-san');
  expect(m).toMatchObject({ slot: 'medium', progress: 0, target: 5, xu: 40, state: 'doing' });
  // 2. The panel.
  await openMap(page);
  await openPanel(page);
  const r = row(page, 'street-1@khach-san');
  await expect(r.locator('.mission-row__name')).toHaveText('Hoàn thành chủ đề Khách sạn');
  await expect(r.locator('.mission-row__tier')).toHaveText('Vừa');
  await expect(r.locator('.mission-row__xu')).toHaveText('+40 xu');
  await expect(r.locator('.mission-row__count')).toHaveText('0/5');
  await expect(r.locator('.mission-row__desc')).toHaveText(
    'Vào Khách sạn ở Phố giao tiếp và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.',
  );
  await evidence(page, 'TC-095', 1);
  // "Đi tới" walks the chibi to the Khách sạn door.
  await r.getByRole('button', { name: 'Đi tới' }).click();
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('conv2');
  await expect
    .poll(async () => { const v = await village(page); const d = v.doors.conv2; return Math.hypot(v.player.x - d[0], v.player.z - d[1]); }, { timeout: 30_000 })
    .toBeLessThan(2);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-095', 2);
});
