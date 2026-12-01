import { expect, test } from '@playwright/test';
import { HD, closeOpened, enterHall, evidence, newHv, openTemple, panelMessage, pixelDiff, sitOn } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-15.5] TC-104 a scene under 20 fps for 5 s: decorative motion stops, no error message, every function usable', async ({ browser }) => {
  test.setTimeout(150_000);
  const { ctx, page } = await newHv(browser, { viewport: HD });
  // Giả lập khung hình thấp: window.__templeFps = 10
  await ctx.addInitScript(() => {
    (window as unknown as { __templeFps: number }).__templeFps = 10;
  });
  // 1. Mở S32 (the courtyard at first moves: smoke, lanterns, bamboo), chờ 6 giây
  await openTemple(page);
  const a0 = await page.screenshot();
  await page.waitForTimeout(1000);
  const a1 = await page.screenshot();
  const early = await pixelDiff(page, a0, a1, 8);
  await page.waitForTimeout(6000);
  const b0 = await page.screenshot();
  await page.waitForTimeout(2000);
  const b1 = await page.screenshot();
  const late = await pixelDiff(page, b0, b1, 8);
  await evidence(page, 'TC-104', 1);
  const alerts = await page.getByRole('alert').allInnerTexts();
  const body = await page.locator('body').innerText();
  // every function: walk into the hall, sit, bow, the prayer box
  await enterHall(page);
  await sitOn(page, 9);
  await page.getByRole('button', { name: 'Lạy Phật' }).click();
  await expect(panelMessage(page)).toHaveText('Bạn đã lạy Phật.');
  await page.getByRole('button', { name: 'Cầu nguyện', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Cầu nguyện' })).toBeVisible();
  await evidence(page, 'TC-104', 2);
  console.log(JSON.stringify({ early, late, alerts }));
  expect(early.diff, 'decorations moved at first (control)').toBeGreaterThan(0);
  expect(late.diff, 'decorative motion stopped').toBe(0);
  expect(alerts).toEqual([]);
  expect(body).not.toMatch(/lỗi|không tải được|chậm/i);
});
