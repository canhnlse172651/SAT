// V26-105 (2026-12-09): "Đến Cửa hàng" of the dialog's button row walks to the Store on S26; S24 by tapping it; back to the open dialog.
import { expect, test } from '@playwright/test';
import {
  HD, PHONE, STARTER_FIGURES, WARDROBE, addresses, api, bodyPoint, bringIntoView, closeExtra, closeOpened, evidence, newHv, own,
  startRecorder, walkedToStore, wardrobe, wardrobeStoreButton,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[011:AC-16.18] [011:AC-16.11] TC-089 "Đến Cửa hàng" of the button row: S26 walk, S24 by tapping the Store, back to the open dialog (${tag})`, async ({ browser }) => {
    test.setTimeout(300_000);
    const { page } = await newHv(browser, { viewport: vp });
    await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
    await own(page, ['hat:cap']);
    const urls = addresses(page);
    // 1. /hv/ho-so?hop=nhan-vat
    await page.goto(WARDROBE);
    await expect(wardrobe(page)).toBeVisible();
    const fig = wardrobe(page).locator('[data-figure]').first();
    await expect(fig).toBeAttached({ timeout: 20_000 });
    const x = await fig.getAttribute('data-figure');
    await expect(wardrobe(page).getByText('Có thay đổi chưa lưu')).toHaveCount(0);
    // 2. "Đến Cửa hàng" of the button row: no unsaved question, S26 and the walk
    await startRecorder(page);
    await wardrobeStoreButton(page).click();
    await expect(page.getByText('Bạn có thay đổi nhân vật chưa lưu. Rời đi mà không lưu?')).toHaveCount(0);
    await walkedToStore(page, urls, `2 ${tag}`);
    await evidence(page, 'TC-089', `${tag}-arrived`);
    // 3. a tap on the "Cửa hàng" building → S24
    await bringIntoView(page, 'store');
    const [sx, sy] = await bodyPoint(page, 'store');
    await page.mouse.click(sx, sy);
    await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 10_000 });
    await page.waitForTimeout(1500);
    await evidence(page, 'TC-089', `${tag}-S24`);
    // 4. "Quay lại" of S24 → S26; "Quay lại" of S26 → S10 with the dialog open and the saved figure chosen
    await page.getByRole('button', { name: 'Quay lại' }).first().click();
    await expect(page).toHaveURL(/\/giai-tri$/, { timeout: 10_000 });
    await page.getByRole('button', { name: 'Quay lại' }).first().click();
    await expect(page).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat$/, { timeout: 10_000 });
    await expect(wardrobe(page)).toBeVisible();
    await expect.poll(async () => wardrobe(page).locator('[data-figure]').first().getAttribute('data-figure'), { timeout: 15_000 }).toBe(x);
    await expect(wardrobe(page).getByRole('button', { name: 'Lưu', exact: true })).toBeDisabled();
    await expect(wardrobe(page).getByText('Có thay đổi chưa lưu')).toHaveCount(0);
    await evidence(page, 'TC-089', `${tag}-back`);
  });
}
