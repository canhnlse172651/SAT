import { expect, test, type Page } from '@playwright/test';
import { clickBuilding, closeOpened, evidence, newHv, openFromList, openMap } from './helpers';

test.afterAll(closeOpened);

function watch(page: Page) {
  const seen = { loading: false, lobby: false };
  const t = setInterval(() => {
    void page
      .locator('body')
      .innerText()
      .then((body) => {
        if (/Đang tải Cửa hàng/.test(body)) seen.loading = true;
        if (/Vào chơi/.test(body)) seen.lobby = true;
      })
      .catch(() => undefined);
  }, 100);
  return { seen, stop: () => clearInterval(t) };
}

test('[017:AC-2.3] TC-011 công trình "Cửa hàng" trên S26 mở S24 ngay', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await openMap(page);
  // 1. bản đồ 3D: bấm công trình (tên nổi = công trình) → nhân vật đi tới cửa rồi mở
  let w = watch(page);
  await clickBuilding(page, 'store');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  w.stop();
  expect(w.seen).toEqual({ loading: false, lobby: false });
  await evidence(page, 'TC-011', 1);
  // 2. danh sách bàn phím "Công trình trên bản đồ"
  await openMap(page);
  w = watch(page);
  await openFromList(page, 'store');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  w.stop();
  expect(w.seen).toEqual({ loading: false, lobby: false });
  await evidence(page, 'TC-011', 2);
});
