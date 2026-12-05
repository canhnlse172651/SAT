import { expect, test } from '@playwright/test';
import { LOBBY, S25, closeOpened, evidence, newHv, openMap, openQuizFromList, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.2] TC-002 S26 → màn hình tải → sảnh chờ → "Vào chơi" mở S25 toàn cửa sổ ở "Bước 1/8"', async () => {
  const { page } = await newHv({ balance: 100 });
  await openMap(page);
  const loading = page.getByText('Đang tải AI là triệu phú…').first().waitFor({ state: 'attached', timeout: 15_000 });
  await openQuizFromList(page);
  await loading;
  await expect(page).toHaveURL(new RegExp(`${LOBBY}$`), { timeout: 20_000 });
  const settings = page.getByRole('group', { name: 'Cài đặt' });
  await expect(settings).toBeVisible({ timeout: 20_000 });
  const controls = settings.locator('input, button, select, [role="switch"]');
  await expect(controls).toHaveCount(1);
  await expect(settings.getByText('Âm thanh')).toBeVisible();
  await evidence(page, 'TC-002', 1);
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page).toHaveURL(new RegExp(`${S25}$`));
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(page.getByRole('banner')).toHaveCount(0);
  await expect(page.getByRole('complementary')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Cửa hàng/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Cửa hàng/ })).toHaveCount(0);
  const vp = page.viewportSize()!;
  const box = (await page.locator('.quiz').boundingBox())!;
  expect(Math.round(box.width)).toBe(vp.width);
  expect(Math.round(box.height)).toBe(vp.height);
  await evidence(page, 'TC-002', 2);
});
