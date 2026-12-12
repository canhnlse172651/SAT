import { expect, test } from '@playwright/test';
import { HD, MAP, PHONE, TEMPLE, closeOpened, evidence, inHall, myPrayers, newHv, openTemple, seesName, txs } from './helpers';

test.afterEach(closeOpened);

const BODY = 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.';

// V26-96: no 2D S32 any more. V26-101 (2026-12-08): Hai watches in "Chánh điện" (no courtyard).
test('[024:AC-15.1] [024:AC-15.6] TC-100 without WebGL: the "Không tải được hình 3D" screen under S32\'s top bar; others never see the HV; "Về trang chủ" → S01', async ({ browser }) => {
  test.setTimeout(150_000);
  // Học viên Hai (có 3D) đang ở "Chánh điện"
  const hai = await newHv(browser, { viewport: HD });
  await openTemple(hai.page);
  await inHall(hai.page);
  // Thẻ của Học viên Một: tắt WebGL
  const mot = await newHv(browser, { viewport: PHONE, noWebGL: true });
  const page = mot.page;
  const prayersBefore = (await myPrayers(page)).length;
  const txBefore = (await txs(page)).length;
  // 1. Một mở S32
  await page.goto(TEMPLE);
  const s32 = page.locator('[data-screen="S32"]');
  await expect(s32).toHaveAttribute('data-view', 'none');
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible();
  // 2. Đọc tiêu điểm, các nút, Tab qua màn hình
  await expect(page.getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Chùa · 寺庙 sìmiào' })).toBeVisible();
  await expect(page.locator('.temple-bar__area')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Lời cầu nguyện của tôi' })).toHaveCount(0);
  const title = page.getByRole('heading', { name: 'Không tải được hình 3D' });
  await expect(title).toBeVisible();
  await expect(title).toBeFocused();
  await expect(page.getByText(BODY, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  for (const absent of ['Thử lại', 'Lạy Phật', 'Cầu nguyện', 'Cúng dường', 'Ngồi vào bồ đoàn'])
    await expect(page.getByRole('button', { name: absent, exact: true })).toHaveCount(0);
  await expect(page.getByText('Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn dùng được đầy đủ.')).toHaveCount(0);
  await expect(page.getByRole('img', { name: /Chùa nhìn từ ngoài|Chánh điện: tượng Phật/ })).toHaveCount(0);
  await expect(page.locator('canvas')).toHaveCount(0);
  const tabs: string[] = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    // focus leaving the page's last control lands on <body> (the browser's own stop) — not an element of the screen
    tabs.push(await page.evaluate(() => (document.activeElement === document.body ? '' : ((document.activeElement as HTMLElement | null)?.innerText ?? '').trim())));
  }
  console.log('Tab', JSON.stringify(tabs));
  expect(new Set(tabs.filter(Boolean))).toEqual(new Set(['Quay lại', 'Về trang chủ']));
  await evidence(page, 'TC-100', 1);
  // 3. Hai quan sát 5 giây
  let seen = false;
  for (let i = 0; i < 20; i++) {
    seen ||= await seesName(hai.page, mot.name);
    await hai.page.waitForTimeout(250);
  }
  expect(seen, 'Hai never sees Một').toBe(false);
  await evidence(hai.page, 'TC-100', 'hai');
  // 4. Một chọn "Về trang chủ"
  await page.getByRole('button', { name: 'Về trang chủ' }).click();
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Lớp của tôi' })).toBeVisible();
  expect((await myPrayers(page)).length).toBe(prayersBefore);
  expect((await txs(page)).length).toBe(txBefore);
  await evidence(page, 'TC-100', 2);
  // 5. Một mở lại S32, chọn "Quay lại"
  await page.goto(TEMPLE);
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.locator('[data-screen="S26"]')).toBeVisible();
  await evidence(page, 'TC-100', 3);
});
