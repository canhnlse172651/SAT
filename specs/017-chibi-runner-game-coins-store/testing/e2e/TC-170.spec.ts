import { expect, test } from '@playwright/test';
import { closeOpened, evidence, MAP, newHv, openFromList, openMap, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-17.4] TC-170 "Quay lại" của S24 về đúng màn hình đã mở Cửa hàng', async ({ browser }) => {
  test.setTimeout(180_000);
  const { ctx, page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const back = (p = page) => p.getByRole('button', { name: 'Quay lại' }).or(p.getByRole('link', { name: 'Quay lại' })).first();
  const out: string[] = [];
  // 1. S09
  await page.goto('/hv/xep-hang');
  await page.getByRole('link', { name: 'Cửa hàng' }).click();
  await expect(page).toHaveURL(/cua-hang$/);
  await back().click();
  await page.waitForTimeout(800);
  out.push(`1 ${page.url()}`);
  const ok1 = /\/hv\/xep-hang$/.test(page.url());
  // 2. S26
  await openMap(page);
  await openFromList(page, 'store');
  await expect(page).toHaveURL(/cua-hang$/);
  await back().click();
  await page.waitForTimeout(800);
  out.push(`2 ${page.url()}`);
  const ok2 = new RegExp(`${MAP}$`).test(page.url());
  // 3. S10 "Nhân vật của tôi" → "Đến Cửa hàng"
  await page.goto('/hv/ho-so');
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  await page.getByRole('dialog', { name: 'Nhân vật của tôi' }).getByRole('button', { name: 'Đến Cửa hàng' }).click();
  await expect(page).toHaveURL(/cua-hang$/);
  await back().click();
  await page.waitForTimeout(800);
  out.push(`3 ${page.url()}`);
  const ok3 = /\/hv\/ho-so\?hop=nhan-vat$/.test(page.url()) && (await page.getByRole('dialog', { name: 'Nhân vật của tôi' }).isVisible());
  await evidence(page, 'TC-170', 3);
  // 4. thẻ mới
  const p2 = await ctx.newPage();
  await p2.goto(S24);
  await back(p2).click();
  await p2.waitForTimeout(800);
  out.push(`4 ${p2.url()}`);
  const ok4 = new RegExp(`${MAP}$`).test(p2.url());
  await evidence(p2, 'TC-170', 4);
  console.log(out.join(' | '));
  expect({ ok1, ok2, ok3, ok4 }).toEqual({ ok1: true, ok2: true, ok3: true, ok4: true });
});
