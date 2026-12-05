import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

const PREMIUM = ['Vương miện', 'Nón lá', 'Đầm búp bê xòe', 'Áo dài Việt Nam', 'Cờ Việt Nam', 'Thanh kiếm', 'Tấm bằng "HSK9"', 'Áo dài khăn đóng'];

test('[017:AC-18.4] TC-082 nhãn "Cao cấp", món Cao cấp đứng sau món thường', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  await page.goto(S24);
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const pick = (r: string, v: string) => page.getByRole('radiogroup', { name: r }).getByRole('radio', { name: v }).click();
  const seen: string[] = [];
  const check = async () => {
    const labels = await shelf.getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''));
    const prem = labels.map((l) => l.endsWith(', Cao cấp'));
    const firstPrem = prem.indexOf(true);
    if (firstPrem >= 0) expect(prem.slice(firstPrem).every(Boolean), labels.join(' | ')).toBe(true);
    for (const l of labels) {
      const name = l.split(', ')[0]!;
      if (PREMIUM.includes(name)) {
        expect(l.endsWith(', Cao cấp'), l).toBe(true);
        seen.push(name);
      } else expect(l.endsWith(', Cao cấp'), l).toBe(false);
    }
    return labels;
  };
  await pick('Giới tính', 'Nữ');
  for (const g of ['Nón', 'Bộ trang phục', 'Phụ kiện']) {
    await pick('Nhóm', g);
    await page.waitForTimeout(300);
    await check();
  }
  await evidence(page, 'TC-082', 1);
  await pick('Giới tính', 'Nam');
  await pick('Nhóm', 'Bộ trang phục');
  await page.waitForTimeout(300);
  const nam = await check();
  expect(nam).toContain('Áo dài khăn đóng, 5.000 xu, Nam, Cao cấp');
  await pick('Giới tính', 'Nữ');
  await pick('Nhóm', 'Nón');
  await shelf.getByRole('button', { name: /^Vương miện,/ }).click();
  await expect(page.locator('.item-detail, section').filter({ has: page.getByRole('heading', { name: 'Vương miện' }) }).getByText('Cao cấp').first()).toBeVisible();
  // các món Cao cấp của Nữ / Chung xuất hiện đủ (Nón lá, Cờ Việt Nam… là "Chung" nên cũng có ở Nữ)
  for (const p of PREMIUM.filter((x) => x !== 'Áo dài khăn đóng')) expect(seen, p).toContain(p);
  await evidence(page, 'TC-082', 2);
});
