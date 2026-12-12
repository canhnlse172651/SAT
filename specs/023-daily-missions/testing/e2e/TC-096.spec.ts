import { expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, closeOpened, evidence, mission, newHv, openMap, openPanel, openTopic, playStage, preset, row, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.6] TC-096 hotel stages count once per day: restart does not count stage 1 twice; 5/5 → "Nhận thưởng"', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@khach-san', 'temple', 'run-1']);
  // 1. Learn stage 1 of Khách sạn.
  await openTopic(page, 'khach-san');
  await playStage(page);
  await expect.poll(async () => (await mission(page, 'topic@khach-san')).progress).toBe(1);
  await afterInterlude(page);
  // 2. "Bắt đầu lại từ đầu", learn stage 1 again: still 1/5.
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).filter({ hasText: 'Bắt đầu lại từ đầu?' }).getByRole('button', { name: 'Bắt đầu lại', exact: true }).click();
  await expect(page.getByText('Chặng 1/5', { exact: true })).toBeVisible();
  await waitPhase(page, ['await']);
  await playStage(page);
  await afterInterlude(page);
  expect((await mission(page, 'topic@khach-san')).progress).toBe(1);
  // 3. Stages 2 – 5: "Hoàn thành"; the notice on S31.
  for (let s = 2; s <= 5; s++) {
    await playStage(page);
    if (s < 5) await afterInterlude(page);
  }
  const notice = page.locator('.mission-notice__text');
  await expect(notice).toBeVisible({ timeout: 3000 });
  await expect(notice).toHaveText('Hoàn thành nhiệm vụ "Hoàn thành chủ đề Khách sạn"! Mở Nhiệm vụ trên bản đồ để nhận +50 xu.');
  await evidence(page, 'TC-096', 1);
  const m = await mission(page, 'topic@khach-san');
  expect(m).toMatchObject({ progress: 5, state: 'done' });
  await openMap(page);
  await openPanel(page);
  const r = row(page, 'topic@khach-san');
  await expect(r).toHaveAttribute('data-state', 'done');
  await expect(r.locator('.mission-row__state')).toHaveText('Hoàn thành');
  await expect(r.getByRole('button', { name: 'Nhận thưởng' })).toBeVisible();
  await evidence(page, 'TC-096', 2);
});
