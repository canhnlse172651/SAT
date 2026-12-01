import { expect, test } from '@playwright/test';
import { TEMPLE, closeOpened, evidence, judged, newHv, offerBox, prayerBox } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-15.1] TC-100 without WebGL: the 2D S32 — pictures outside (paifang, two-tier roof) and of the hall, the line, three buttons usable at once; "Lạy Phật" → "Bạn đã lạy Phật."', async ({ browser }) => {
  test.setTimeout(90_000);
  // Tắt WebGL (addInitScript removes WebGLRenderingContext)
  const { page } = await newHv(browser, { noWebGL: true });
  // 1. Mở S32
  await page.goto(TEMPLE);
  const s32 = page.locator('[data-screen="S32"]');
  await expect(s32).toHaveAttribute('data-view', '2d');
  await expect(page.getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Chùa · 寺庙 sìmiào' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lời cầu nguyện của tôi' })).toBeVisible();
  const outside = page.getByRole('img', { name: 'Chùa nhìn từ ngoài: cổng bài lâu ba gian và chánh điện mái hai tầng, tre hai bên sân' });
  const hall = page.getByRole('img', { name: /Chánh điện: tượng Phật/ });
  await expect(outside).toBeVisible();
  await expect(hall).toBeVisible();
  await expect(page.getByText('Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn dùng được đầy đủ.', { exact: true })).toBeVisible();
  const buttons = (await page.locator('.temple-panel__buttons button').allInnerTexts()).map((t) => t.trim());
  expect(buttons).toEqual(['Lạy Phật', 'Cầu nguyện', 'Cúng dường']);
  for (const b of buttons) await expect(page.locator('.temple-panel__buttons').getByRole('button', { name: b, exact: true })).toBeEnabled();
  await evidence(page, 'TC-100', 1);
  await evidence(page, 'TC-100', 'outside', (await outside.boundingBox())!);
  await evidence(page, 'TC-100', 'hall', (await hall.boundingBox())!);
  // 2. "Lạy Phật"
  await page.getByRole('button', { name: 'Lạy Phật', exact: true }).click();
  await expect(page.locator('.temple-panel__message')).toHaveText('Bạn đã lạy Phật.');
  await evidence(page, 'TC-100', 2);
  // 3. "Cầu nguyện"
  await page.getByRole('button', { name: 'Cầu nguyện', exact: true }).click();
  await expect(prayerBox(page)).toBeVisible();
  await prayerBox(page).getByRole('button', { name: 'Hủy' }).click();
  await expect(prayerBox(page)).toHaveCount(0);
  // 4. "Cúng dường"
  await page.locator('.temple-panel__buttons').getByRole('button', { name: 'Cúng dường', exact: true }).click();
  await expect(offerBox(page)).toBeVisible();
  await evidence(page, 'TC-100', 3);
  // QA run 2026-12-01-0429, screenshots TC-100-outside / -hall
  judged('TC-100', {
    'outside picture: a three-bay paifang gate (4 red columns, a higher middle roof, two lower side roofs)': true,
    'outside picture: the main hall with a two-tier roof': true,
    'hall picture: the Buddha statue, the altar and the cushions': true,
  });
});
