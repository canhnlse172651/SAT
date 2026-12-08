import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, api, closeOpened, hvOf, newWorkspace } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.5] TC-043 an empty Kho tự học (WS riêng): "Vào chơi" off with its line', async ({ browser }) => {
  test.setTimeout(120_000);
  const ws = await newWorkspace(browser);
  const { page } = await hvOf(browser, ws.page, { viewport: PHONE });
  const k = await api(page, 'POST', '/api/dev/game/vocabulary', { words: [], replace: true });
  console.log('[TC-043] counts', JSON.stringify(k));
  for (const n of Object.values(k)) expect(n).toBe(0);
  await page.goto(RUNNER);
  await expect(page.getByText('Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau.')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeDisabled();
});
