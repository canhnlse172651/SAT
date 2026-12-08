import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, newHv, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.6] TC-044 a refused run start keeps the HV in the lobby with the 017 message', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await page.route('**/api/game/runs', (r) =>
    r.request().method() === 'POST'
      ? r.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: { code: 'RATE_LIMITED', message: 'Too many', requestId: 'qa' } }) })
      : r.continue(),
  );
  await page.goto(RUNNER);
  await expect(page.getByLabel('Cấp HSK')).toBeVisible({ timeout: 20_000 });
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' });
  const sound = page.getByRole('switch', { name: 'Âm thanh' });
  const soundBefore = await sound.getAttribute('aria-checked', { timeout: 2000 }).catch(() => null);
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page.getByText(/Bạn đã bắt đầu quá nhiều lượt/)).toBeVisible();
  await expect(page).toHaveURL(/\/giai-tri\/chay-cung-chibi$/);
  await expect(page.getByLabel('Cấp HSK')).toHaveValue('1');
  if (soundBefore !== null) await expect(sound).toHaveAttribute('aria-checked', soundBefore);
});
