/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-10.2] [022:AC-10.3] TC-051 TC-052 leaving mid-stage: "Rời câu chuyện?" (never "Rời tình huống?"), nothing recorded', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/giao-tiep/khach-san/3');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog'));
  await expect(dlg.getByText('Rời câu chuyện?')).toBeVisible();
  await expect(page.getByText('Rời tình huống?')).toHaveCount(0);
  await expect(page.getByText('Lần học này sẽ không được lưu.')).toHaveCount(0);
  await evidence(page, 'TC-052', 1);
  await dlg.getByRole('button', { name: 'Rời đi' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  const p = await api(page, 'GET', '/api/conversation/progress');
  console.log('[TC-051]', JSON.stringify(p));
  const items = Array.isArray(p) ? p : (p.situations ?? p.items ?? []);
  expect(items.length).toBe(0);
  const s = await api(page, 'GET', '/api/conversation/story?topic=khach-san');
  expect(s.run?.stages ?? []).toEqual([]);
  await evidence(page, 'TC-051', 1);
});
