import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-5.5] TC-032 only "Quy tắc trò chuyện" first, the missions box right after it closes, never 2 boxes; "Lịch sử xu" open → the box waits', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  await page.goto('/giai-tri');
  const rules = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await expect(rules).toBeVisible({ timeout: 15_000 });
  const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  for (let k = 0; k < 6; k++) {
    await expect(box).toHaveCount(0);
    await page.waitForTimeout(1000);
  }
  await evidence(page, 'TC-032', 1);
  await rules.click();
  await expect(box).toBeVisible({ timeout: 3000 });
  await expect(rules).toHaveCount(0);
  await evidence(page, 'TC-032', 2);
  // "Lịch sử xu" open: a second new HV whose rules were seen; the box waits until the sheet closes
  const b = await newHv(browser, { viewport: PHONE });
  await b.page.goto('/giai-tri');
  await b.page.getByRole('button', { name: 'Tôi đã hiểu' }).click({ timeout: 15_000 });
  await b.page.getByRole('button', { name: 'Để sau' }).click({ timeout: 8000 });
  await preset(b.page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  // 020 answers late (the box waits ≤ 4 s for it): the HV opens "Lịch sử xu" before the box can show
  await b.page.route('**/api/city/me', async (r) => { await new Promise((res) => setTimeout(res, 3500)); await r.continue().catch(() => undefined); });
  await b.page.reload();
  await b.page.getByRole('button', { name: 'Lịch sử xu' }).click({ timeout: 30_000 });
  const sheet = b.page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(sheet).toBeVisible();
  await b.page.waitForTimeout(6000);
  await expect(b.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
  await evidence(b.page, 'TC-032', 3);
  await b.page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(b.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toBeVisible({ timeout: 3000 });
  await evidence(b.page, 'TC-032', 4);
});
