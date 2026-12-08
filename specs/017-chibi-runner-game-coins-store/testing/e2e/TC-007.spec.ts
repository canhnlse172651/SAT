import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, LOBBY, newHv, openFromList, openMap, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.1] TC-007 từ S26 mở sảnh trò chạy: đang tải rồi S27 với đủ thông tin', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female, hair: 'bun', hairColor: 'brown' });
  await wallet(page, { balance: 1250, earnedToday: 120, best: 860 });
  await openMap(page);
  const loading = page.getByText('Đang tải Chạy cùng chibi…').first();
  const seen = loading.waitFor({ state: 'attached', timeout: 15_000 }).then(() => true, () => false);
  await openFromList(page, 'runner');
  expect(await seen, 'màn hình "Đang tải Chạy cùng chibi…"').toBe(true);
  await expect(page).toHaveURL(new RegExp(`${LOBBY}$`), { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Chạy cùng chibi' })).toBeVisible();
  await expect(page.getByText('Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu.')).toBeVisible();
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await expect(page.getByText('Hôm nay: 120/300 xu')).toBeVisible();
  await expect(page.getByText('Kỷ lục: 860 m')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cách chơi' })).toBeVisible();
  const settings = page.getByRole('group', { name: 'Cài đặt' });
  await expect(settings.getByLabel('Cấp HSK')).toBeVisible();
  // V26-96: không có "Chế độ chơi"
  await expect(page.getByText('Chế độ chơi')).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản' })).toHaveCount(0);
  await expect(settings.getByRole('switch', { name: 'Âm thanh' }).or(settings.getByLabel('Âm thanh'))).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quay lại bản đồ' })).toBeVisible();
  // nhân vật Nữ tóc búi nâu, có chuyển động chờ
  const fig = page.getByRole('img', { name: /Nhân vật: Nữ/ }).first();
  await expect(fig).toHaveAttribute('aria-label', /Tóc búi màu Nâu/);
  const canvas = page.locator('.lobby__chibi canvas');
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  const a = await canvas.screenshot();
  await page.waitForTimeout(700);
  const b = await canvas.screenshot();
  expect(a.equals(b), 'nhân vật lặp chuyển động chờ (hai khung khác nhau)').toBe(false);
  await evidence(page, 'TC-007');
});
