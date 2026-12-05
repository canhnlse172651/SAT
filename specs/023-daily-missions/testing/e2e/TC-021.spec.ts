import { expect, test } from '@playwright/test';
import { PHONE, badge, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.5] TC-021 a stage learnt before S26 is opened counts: "Hoàn thành chủ đề Trà sữa & cà phê" 3/3, "Nhận thưởng", badge "1"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@tra-sua-ca-phe', 'temple', 'run-1'], [2, 0, 0]);
  // 1. without S26: stage 3 of a run of the story (stages 1 – 3 recorded so the story accepts stage 3)
  await stagesViaApi(page, 'tra-sua-ca-phe', 3);
  expect(await mission(page, 'topic@tra-sua-ca-phe')).toMatchObject({ progress: 3, target: 3, state: 'done' });
  // 2. S26 → "Nhiệm vụ"
  await openMap(page);
  await expect(badge(page)).toHaveAttribute('data-badge', '1');
  await openPanel(page);
  const r = row(page, 'topic@tra-sua-ca-phe');
  await expect(r.locator('.mission-row__name')).toHaveText('Hoàn thành chủ đề Trà sữa & cà phê');
  await expect(r.locator('.mission-row__count')).toHaveText('3/3');
  await expect(r.locator('.mission-row__state')).toHaveText('Hoàn thành');
  await expect(r.getByRole('button', { name: 'Nhận thưởng' })).toBeVisible();
  await evidence(page, 'TC-021', 1);
});
