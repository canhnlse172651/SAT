// Reduced motion: the figure stands still on S10 and in the dialog (no automatic animation).
import { type Locator, expect, test } from '@playwright/test';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv } from './helpers';
import { area, areaImg, body, drawn, openBtn, preview, previewImg, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

async function still(img: Locator, what: string) {
  const a = await img.screenshot({ animations: 'disabled' });
  await img.page().waitForTimeout(3000);
  const b = await img.screenshot({ animations: 'disabled' });
  expect(Buffer.compare(a, b), `${what}: two shots 3 s apart are identical`).toBe(0);
}

test('[011:AC-16.16] [011:NFR-10] TC-063 reduced motion: no automatic animation on S10 or in the dialog', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE, reducedMotion: true });
  await saveFigure(page, body('female', { hair: 'twin' }));
  // 1. S10
  await page.goto(S10);
  await drawn(area(page));
  await expect(area(page)).toHaveAttribute('data-animate', 'false');
  await page.waitForTimeout(800);
  await page.mouse.move(1, 1);
  await still(areaImg(page), 'S10 area');
  await evidence(page, 'TC-063', 1);
  // 2. the dialog
  await openBtn(page).click();
  await drawn(preview(page));
  await expect(preview(page)).toHaveAttribute('data-animate', 'false');
  await page.waitForTimeout(800);
  await still(previewImg(page), 'dialog preview');
  await evidence(page, 'TC-063', 2);
});
