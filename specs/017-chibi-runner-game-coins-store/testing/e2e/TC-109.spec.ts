import { expect, test } from '@playwright/test';
import { chooseMode, closeOpened, evidence, newHv, openLobby, playButton } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.6] TC-109 giảm chuyển động: "3D" và "Chế độ đơn giản" đều chọn được; "Vào chơi" mở lượt 3D', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { reducedMotion: true });
  await openLobby(page);
  await expect(page.getByRole('radio', { name: '3D', exact: true })).toBeEnabled();
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản', exact: true })).toBeEnabled();
  await chooseMode(page, 'Chế độ đơn giản');
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản', exact: true })).toBeChecked();
  await chooseMode(page, '3D');
  await expect(page.getByRole('radio', { name: '3D', exact: true })).toBeChecked();
  await expect(playButton(page)).toBeEnabled();
  const started = page.waitForResponse((r) => r.url().endsWith('/api/game/runs') && r.request().method() === 'POST');
  await playButton(page).click();
  expect((await started).request().postDataJSON().mode).toBe('3d');
  await expect(page).toHaveURL(/luot-choi/);
  await expect(page.locator('[data-testid="run-stage"]')).toBeAttached({ timeout: 30_000 });
  await expect(page.locator('[data-game-state]')).toBeAttached({ timeout: 30_000 });
  await expect(page.getByText('Câu 1/10')).toHaveCount(0);
  await evidence(page, 'TC-109');
});
