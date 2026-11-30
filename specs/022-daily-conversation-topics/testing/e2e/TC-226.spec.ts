import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, afterInterlude, closeOpened, evidence, historyText, newHv, openTopic, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

/** Learn stage 1, leave in the middle of stage 2 (after one answer), open again. */
async function leaveAndResume(page: Page, topic: string, n: number, stage2: string) {
  await openTopic(page, topic);
  await playStage(page);
  await afterInterlude(page);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const right = page.locator('.conv-option[data-right="true"][data-state="open"]').first();
  await expect(right).toBeVisible({ timeout: 15_000 });
  await right.click();
  await expect(page.locator('.story-bubble')).toHaveAttribute('data-speaker', 'you');
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page.getByRole('alertdialog').or(page.getByRole('dialog'))).toContainText('Rời câu chuyện?');
  await page.getByRole('button', { name: 'Rời đi' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await page.goto(TOPIC(topic));
  await expect(page.getByText(`Tiếp tục từ chặng 2/${n}: ${stage2}`)).toBeVisible({ timeout: 15_000 });
}

test('[022:AC-27.5] TC-226 Ga tàu and Sân bay follow the restaurant rules: resume, restart, history, 2D', async ({ browser }) => {
  test.setTimeout(600_000);
  // 1. Ga tàu (3D): learn stage 1, leave mid stage 2, open again.
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await leaveAndResume(page, 'ga-tau-san-bay', 3, 'Tàu bị trễ');
  await evidence(page, 'TC-226', 1);
  // 3. "Lịch sử hội thoại": stage 1 in order.
  const h = await historyText(page);
  expect(h.indexOf('Chặng 1')).toBeGreaterThanOrEqual(0);
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  // 2. "Tùy chọn" → "Bắt đầu lại từ đầu" → "Bắt đầu lại".
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog')).filter({ hasText: 'Bắt đầu lại từ đầu?' });
  await expect(dlg).toBeVisible();
  await dlg.getByRole('button', { name: 'Bắt đầu lại', exact: true }).click();
  await expect(page.getByText('Chặng 1/3', { exact: true })).toBeVisible();
  await waitPhase(page, ['await']);
  expect((await story(page)).done).toEqual([]);
  await evidence(page, 'TC-226', 2);
  // 4. The same in 2D …
  const d2 = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  await leaveAndResume(d2.page, 'ga-tau-san-bay', 3, 'Tàu bị trễ');
  expect((await story(d2.page)).view).toBe('2d');
  await evidence(d2.page, 'TC-226', 3);
  // … and with Sân bay.
  const sb = await newHv(browser, { viewport: DESKTOP });
  await leaveAndResume(sb.page, 'san-bay', 4, 'Đổi tiền');
  await evidence(sb.page, 'TC-226', 4);
});
