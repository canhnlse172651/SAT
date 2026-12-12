import { expect, test } from '@playwright/test';
import { closeOpened, evidence, freezeClock, newHv, openLobby, playButton } from './helpers';

test.afterAll(closeOpened);

// V26-96: không còn "Chế độ chơi"; giảm chuyển động vẫn chơi lượt 3D.
test('[017:AC-12.6] TC-109 giảm chuyển động: sảnh không có "Chế độ chơi"; "Vào chơi" mở lượt 3D đếm 3-2-1', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { reducedMotion: true });
  await openLobby(page);
  await expect(page.getByText('Chế độ chơi')).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản' })).toHaveCount(0);
  await expect(playButton(page)).toBeEnabled();
  await freezeClock(page);
  await playButton(page).click();
  await expect(page).toHaveURL(/luot-choi/);
  await expect(page.locator('[data-testid="run-stage"]')).toBeAttached({ timeout: 30_000 });
  for (let k = 0; k < 200 && !(await page.locator('[data-game-state]').count()); k++) {
    await page.waitForTimeout(100);
    await page.clock.runFor(16);
  }
  await expect(page.locator('[data-testid="run-stage"] canvas')).toBeAttached();
  const cd = page.locator('.run-hud__countdown');
  const seen: string[] = [];
  for (let k = 0; k < 3; k++) {
    await page.clock.runFor(100);
    await page.waitForTimeout(150);
    seen.push((await cd.innerText()).trim());
    if (k === 0) await evidence(page, 'TC-109');
    await page.clock.runFor(900);
  }
  expect(seen).toEqual(['3', '2', '1']);
  await expect(page.getByText('Câu 1/10')).toHaveCount(0);
});
