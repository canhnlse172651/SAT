import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, mission, newHv, openTopic, preset, resetClock, run3d, wallet } from './helpers';

test.afterEach(closeOpened);

// V26-96: the run is a 3D run (4 right answers) sent through the API.
test('[023:AC-3.4] TC-020 a capped run (+0 xu) still counts "run-1"; "Bắt đầu lại từ đầu" never lowers "Hoàn thành chủ đề Nhà hàng" 2/5', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  try {
    await wallet(page, 0, 300);
    await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [2, 0, 0]);
    // 1. a 3D run, 4 right answers
    const { result } = await run3d(page, 4);
    console.log('run result', JSON.stringify(result.body));
    expect(result.status).toBe(200);
    expect(result.body.credited ?? 0).toBe(0);
    // 2. GET
    expect(await mission(page, 'run-1')).toMatchObject({ progress: 1, state: 'done' });
    // 3. S31 Nhà hàng: "Tùy chọn" → "Bắt đầu lại từ đầu"
    await openTopic(page, 'nha-hang');
    await page.getByRole('button', { name: 'Tùy chọn' }).click();
    await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
    const confirm = page.getByRole('alertdialog').or(page.getByRole('dialog')).filter({ hasText: 'Bắt đầu lại từ đầu?' });
    if (await confirm.isVisible().catch(() => false)) await confirm.getByRole('button', { name: 'Bắt đầu lại', exact: true }).click();
    await expect(page.getByText('Chặng 1/5', { exact: true })).toBeVisible();
    await evidence(page, 'TC-020', 1);
    expect(await mission(page, 'topic@nha-hang')).toMatchObject({ progress: 2, target: 5 });
    expect((await api(page, 'GET', '/api/game')).wallet.earnedToday).toBe(300);
  } finally {
    await resetClock(page);
  }
});
