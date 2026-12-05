import { expect, test } from '@playwright/test';
import { closeOpened, evidence, LOBBY, newHv, openLobby, startRun } from './helpers';

test.afterAll(closeOpened);

const MSG = 'Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.';

test('[017:AC-7.10] TC-062 đã bắt đầu 120 lượt: ở lại sảnh chờ với thông báo', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  for (let k = 0; k < 12; k++)
    await Promise.all(Array.from({ length: 10 }, () => startRun(page, { mode: 'simple', level: 1, sound: false })));
  await openLobby(page);
  const starts: number[] = [];
  page.on('response', (r) => {
    if (r.url().endsWith('/api/game/runs') && r.request().method() === 'POST') starts.push(r.status());
  });
  for (const mode of ['3D', 'Chế độ đơn giản']) {
    await page.getByRole('radio', { name: mode, exact: true }).check();
    await page.getByRole('button', { name: 'Vào chơi' }).click();
    await expect(page.getByRole('alert')).toHaveText(MSG);
    await expect(page).toHaveURL(new RegExp(LOBBY + '$'));
    await expect(page.getByRole('radio', { name: mode, exact: true })).toBeChecked();
    await expect(page.getByLabel('Cấp HSK')).toHaveValue('1');
    await evidence(page, 'TC-062', mode === '3D' ? 1 : 2);
  }
  expect(starts).toEqual([429, 429]);
});
