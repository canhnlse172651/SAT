import { expect, test } from '@playwright/test';
import { clickBuilding, closeOpened, endRun3d, evidence, MAP, newHv, openMap, S24, start3d, tapBody, walkToStoreFromWardrobe, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-105: no cart; "Đến Cửa hàng" of 011 opens S26 (the HV then taps the building) — "Quay lại" never returns to S10.
test('[017:AC-17.4] TC-170 "Quay lại" của S24 về đúng màn hình đã mở Cửa hàng (S26, S23 "Kết thúc lượt", S26 khi mở trực tiếp)', async ({ browser }) => {
  test.setTimeout(300_000);
  const { ctx, page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const back = (p = page) => p.getByRole('button', { name: 'Quay lại' }).or(p.getByRole('link', { name: 'Quay lại' })).first();
  const out: string[] = [];
  // 1. S26 công trình "Cửa hàng" → "Quay lại"
  await openMap(page);
  await clickBuilding(page, 'store');
  await expect(page).toHaveURL(/cua-hang$/, { timeout: 60_000 });
  await back().click();
  await page.waitForTimeout(800);
  out.push(`1 ${page.url()}`);
  const ok1 = new RegExp(`${MAP}$`).test(page.url());
  await evidence(page, 'TC-170', 1);
  // 2. lượt 3D → "Kết thúc lượt" → "Cửa hàng" → "Quay lại"
  await start3d(page);
  await page.clock.runFor(3000);
  await endRun3d(page);
  await page.clock.resume();
  const runUrl = page.url();
  await page.getByRole('dialog', { name: 'Kết thúc lượt' }).getByRole('button', { name: 'Cửa hàng' }).click();
  await expect(page).toHaveURL(/cua-hang$/);
  await back().click();
  await page.waitForTimeout(800);
  out.push(`2 ${page.url()}`);
  const ok2 = page.url() === runUrl && /\/tu-hoc\/tro-choi\/luot-choi/.test(page.url()) && (await page.getByRole('dialog', { name: 'Kết thúc lượt' }).isVisible());
  await evidence(page, 'TC-170', 2);
  // 3. thẻ mới, đường dẫn trực tiếp → "Quay lại"
  const p2 = await ctx.newPage();
  await p2.goto(S24);
  await expect(p2.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible({ timeout: 20_000 });
  await back(p2).click();
  await p2.waitForTimeout(800);
  out.push(`3 ${p2.url()}`);
  const ok3 = new RegExp(`${MAP}$`).test(p2.url());
  await evidence(p2, 'TC-170', 3);
  await p2.close();
  // 4. S10 "Nhân vật của tôi" → "Đến Cửa hàng" → nhân vật dừng ở cửa → chạm công trình "Cửa hàng" → S24 → "Quay lại"
  const w = await walkToStoreFromWardrobe(page);
  out.push(`4a ${w.finalUrl} walked=${w.walked}`);
  // chạm thân công trình (không chạm tên nổi: xem report — tên nổi sát mép cửa sổ trượt bản đồ khi nhấn)
  await tapBody(page, 'store');
  await expect(page).toHaveURL(/cua-hang$/, { timeout: 30_000 });
  await back().click();
  await page.waitForTimeout(800);
  out.push(`4 ${page.url()}`);
  const ok4 = new RegExp(`${MAP}$`).test(page.url()) && !(await page.getByRole('dialog', { name: 'Nhân vật của tôi' }).isVisible().catch(() => false));
  await evidence(page, 'TC-170', 4);
  console.log(out.join(' | '));
  expect({ ok1, ok2, ok3, ok4 }).toEqual({ ok1: true, ok2: true, ok3: true, ok4: true });
});
