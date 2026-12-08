import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gv, seedHv, T28, wallet } from './helpers';

test.afterAll(closeOpened);

const CONTROL = /^(Thêm|Xóa|Ẩn|Đổi tên|Đổi hình|Đổi nhóm|Tặng|Trừ xu|Cộng xu|Thêm món|Xóa món|Ẩn món)|tặng xu|trừ xu|cộng xu|thêm món|xóa món|ẩn món|đổi tên món/i;
const DATA = /Số dư|\d xu \(|Lịch sử xu|Kỷ lục|Lượt chơi|Số lượt mua|Người sở hữu|Đã sở hữu/;

test('[017:AC-15.3] TC-135 T28 và màn hình GV: không quản lý món, không tặng / trừ xu, không dữ liệu trò chơi của HV', async ({ browser }) => {
  test.setTimeout(120_000);
  const h = await seedHv(browser, 1);
  await wallet(h.page, { balance: 1250, best: 860, owned: ['shoes:leather'] });
  const { page } = await gv(browser);
  await page.goto(T28);
  await expect(page.locator('li.prices__row')).toHaveCount(34, { timeout: 20_000 });
  const btns = await page.locator('main').getByRole('button').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim()));
  const other = btns.filter((b) => !/^(Lưu giá |Khôi phục giá mặc định của )/.test(b));
  console.log('other buttons on T28', JSON.stringify(other));
  expect(btns.filter((b) => CONTROL.test(b))).toEqual([]);
  expect(await page.locator('main').innerText()).not.toMatch(DATA);
  await evidence(page, 'TC-135', 1);
  for (const p of ['/gv', '/gv/hoc-vien', `/gv/hoc-vien/${h.id}`]) {
    await page.goto(p);
    await page.waitForLoadState('networkidle');
    const text = await page.locator('main').innerText();
    expect(text, p).not.toMatch(DATA);
    const b = await page.locator('main').getByRole('button').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim()));
    // whole word "xu" only (a generated HV name such as "HV QA mxa8xu8…" must not match)
    expect(b.filter((x) => /(^|[^\p{L}\d])xu($|[^\p{L}\d])/iu.test(x)), p).toEqual([]);
  }
  await evidence(page, 'TC-135', 2);
});
