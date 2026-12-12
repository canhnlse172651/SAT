import { expect, test } from '@playwright/test';
import { STORE_ITEMS, genderLabel, itemName } from '../../../../packages/shared/src/store';
import { closeOpened, contrastFails, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-6] TC-193 mọi thông tin của gian hàng 3D có ở dạng chữ; tương phản ≥ 4,5:1', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250, owned: ['hat:beanie'] });
  await page.goto(S24);
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const seen = new Map<string, string>();
  const contrast: string[] = [];
  for (const gender of ['Nam', 'Nữ']) {
    await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: gender }).click();
    for (const group of ['Nón', 'Áo', 'Quần / Váy', 'Bộ trang phục', 'Phụ kiện', 'Giày dép']) {
      await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: group }).click();
      await page.waitForTimeout(150);
      for (const l of await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? '')))
        seen.set(l.split(', ')[0]!, l);
      contrast.push(...(await contrastFails(page, 'body')).fails);
    }
  }
  const want = STORE_ITEMS.map((i) => [itemName(i.id), i.id === 'hat:beanie' ? 'Đã sở hữu' : `${i.defaultPrice.toLocaleString('de-DE')} xu`, genderLabel(i.gender), ...(i.tier === 'premium' ? ['Cao cấp'] : [])].join(', '));
  expect([...seen.values()].sort()).toEqual([...want].sort());
  // bảng chi tiết dạng chữ
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button').first().click();
  await expect(page.locator('.store-detail__facts')).toContainText('Giới tính');
  await evidence(page, 'TC-193');
  const uniq = [...new Set(contrast)];
  console.log('contrast', JSON.stringify(uniq));
  expect(uniq).toEqual([]);
});
