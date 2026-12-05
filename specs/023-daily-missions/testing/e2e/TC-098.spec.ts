import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.6] [023:AC-6.2] TC-098 "Hoàn thành chủ đề Sân bay": Chủ đề, target 4, +50 xu, description, "Đang làm" + "Đi tới"', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@san-bay', 'temple', 'quiz-1']);
  // 1. GET today.
  const m = await mission(page, 'topic@san-bay');
  expect(m).toMatchObject({ slot: 'easy', target: 4, xu: 50, progress: 0, state: 'doing' });
  // 2. The panel.
  await openMap(page);
  await openPanel(page);
  const r = row(page, 'topic@san-bay');
  await expect(r.locator('.mission-row__name')).toHaveText('Hoàn thành chủ đề Sân bay');
  await expect(r.locator('.mission-row__tier')).toHaveText(/^chủ đề$/i);
  await expect(r.locator('.mission-row__xu')).toHaveText('+50 xu');
  await expect(r.locator('.mission-row__count')).toHaveText('0/4');
  await expect(r.locator('.mission-row__desc')).toHaveText(
    'Vào Sân bay ở ngoại ô và học hết 4 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.',
  );
  await expect(r.locator('.mission-row__state')).toHaveText('Đang làm');
  await expect(r.getByRole('button', { name: 'Đi tới' })).toBeVisible();
  await evidence(page, 'TC-098', 1);
});
