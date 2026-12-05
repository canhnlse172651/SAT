import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, newHv, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.1] TC-039 the runner lobby: today, record, "Cách chơi", HSK levels, modes', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  // one simple run played (a result of 017)
  await page.goto(RUNNER);
  await page.getByRole('radio', { name: 'Chế độ đơn giản' }).check();
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' });
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await page.getByRole('button', { name: 'Kết thúc lượt' }).click();
  const c = page.getByRole('dialog').getByRole('button', { name: 'Kết thúc lượt' });
  if (await c.isVisible().catch(() => false)) await c.click();
  await page.getByRole('button', { name: 'Về Trò chơi' }).click();
  await page.goto(RUNNER);
  await expect(page.getByText(/^Hôm nay: \d+\/300 xu$/)).toBeVisible();
  await expect(page.getByText(/^Kỷ lục: (\d+ m|chưa có)$/)).toBeVisible();
  console.log('[TC-039] record line:', await page.getByText(/^Kỷ lục/).innerText());
  await page.getByRole('button', { name: 'Cách chơi' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  const opts = await page.getByLabel('Cấp HSK').locator('option').evaluateAll((o) => o.map((e) => ({ t: (e as HTMLOptionElement).text, d: (e as HTMLOptionElement).disabled, s: (e as HTMLOptionElement).selected })));
  console.log('[TC-039] levels', JSON.stringify(opts));
  expect(opts).toHaveLength(7);
  expect(opts[1]).toMatchObject({ t: 'HSK 2 — Chưa đủ từ', d: true });
  expect(opts.find((o) => o.s)?.t).toBe('HSK 1');
  await expect(page.getByRole('radiogroup', { name: 'Chế độ chơi' }).getByRole('radio')).toHaveCount(2);
});
