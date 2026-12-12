import { expect, test } from '@playwright/test';
import { WIDE, closeAll, curriculum, evidence, hvPage, newClass, newGv, student, watch } from './part-a';

test.afterEach(closeAll);

test('[011:AC-1.1] [011:AC-15.1] [011:AC-15.3] [011:AC-15.4] TC-001 S10 from "Tài khoản" at 1280 px: wall header, two columns', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const cur1 = await curriculum(gv.page, [1], { hsk: 1 });
  const cur2 = await curriculum(gv.page, [1], { hsk: 2 });
  await newClass(gv.page, cur1.id, [hv1.id], 'TC-001 HSK1-K12', -1);
  await newClass(gv.page, cur2.id, [hv1.id], 'TC-001 HSK2-K01', -3);
  await newClass(gv.page, cur2.id, [hv1.id], 'TC-001 HSK2-K03', 5);

  const { page } = await hvPage(browser, hv1.id, WIDE);
  const errors = watch(page);
  // 1. sign in (dev session = precondition) and open the app; 2. "Tài khoản" in the sidebar
  await page.goto('/hv');
  await page.getByRole('link', { name: 'Tài khoản', exact: true }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  const s10 = page.locator('[data-screen="S10"]');
  await expect(s10.getByRole('heading', { level: 1, name: 'Học viên Một' })).toBeVisible();
  await expect(page).toHaveTitle(/Hồ sơ của tôi/);

  // header across the width: cover, round avatar on the cover's lower edge, name, class line
  const head = s10.locator('.pf-head');
  const cover = s10.getByRole('img', { name: 'Ảnh bìa của Học viên Một' });
  const avatar = s10.getByRole('img', { name: 'Ảnh đại diện của Học viên Một' });
  await expect(cover).toBeVisible();
  await expect(avatar).toBeVisible();
  await expect(s10.getByText('TC-001 HSK1-K12 · TC-001 HSK2-K01', { exact: true })).toBeVisible();
  const hb = (await head.boundingBox())!;
  const sb = (await s10.boundingBox())!;
  const cb = (await cover.boundingBox())!;
  const ab = (await avatar.boundingBox())!;
  expect(Math.abs(hb.width - sb.width), 'header spans the content width').toBeLessThanOrEqual(2);
  expect(cb.width, 'cover spans the header').toBeGreaterThanOrEqual(hb.width - 2);
  expect(ab.y, 'avatar overlaps the cover bottom edge').toBeLessThan(cb.y + cb.height);
  expect(ab.y + ab.height, 'avatar overlaps the cover bottom edge').toBeGreaterThan(cb.y + cb.height);
  const radius = await avatar.evaluate((e) => {
    const inner = (e.querySelector('img, .avatar, [class*="avatar"]') as HTMLElement | null) ?? (e as HTMLElement);
    return getComputedStyle(inner).borderRadius + ' | ' + getComputedStyle(e).borderRadius;
  });
  expect(radius, 'round avatar').toMatch(/50%|9999px|999px|\d{3,}px/);
  // S10 uses the whole content area beside the sidebar
  const nav = page.getByRole('navigation').first();
  const nb = (await nav.boundingBox())!;
  expect(sb.x, 'S10 beside the sidebar').toBeGreaterThanOrEqual(nb.x + nb.width - 2);

  // camera buttons
  await expect(s10.getByRole('button', { name: 'Đổi ảnh bìa', exact: true })).toBeVisible();
  await expect(s10.getByRole('button', { name: 'Đổi ảnh đại diện', exact: true })).toBeVisible();

  // left column: Thông tin cá nhân, Lớp đang học, Bảo mật (in this order); right column: Nhân vật của tôi
  const info = s10.getByRole('heading', { name: 'Thông tin cá nhân', exact: true });
  const classes = s10.getByRole('heading', { name: 'Lớp đang học', exact: true });
  const security = s10.getByRole('heading', { name: 'Bảo mật', exact: true });
  const figure = s10.getByRole('complementary', { name: 'Nhân vật của tôi' });
  for (const l of [info, classes, security, figure]) await expect(l).toBeVisible();
  const [ib, kb, xb, fb] = [(await info.boundingBox())!, (await classes.boundingBox())!, (await security.boundingBox())!, (await figure.boundingBox())!];
  expect(ib.y).toBeLessThan(kb.y);
  expect(kb.y).toBeLessThan(xb.y);
  expect(Math.abs(ib.x - kb.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(kb.x - xb.x)).toBeLessThanOrEqual(2);
  expect(fb.x, '"Nhân vật của tôi" is the right column').toBeGreaterThan(ib.x + 100);
  expect(fb.y, 'the figure column sits beside the left column').toBeLessThan(xb.y);
  const sec = s10.getByRole('region', { name: 'Bảo mật' });
  await expect(sec.getByRole('button', { name: /Đổi mật khẩu/ })).toBeVisible();
  await expect(sec.getByRole('button', { name: 'Đăng xuất', exact: true })).toBeVisible();
  await evidence(page, 'TC-001', 1);
  // "Đăng xuất" asks for confirmation (001 AC-5.1); cancel keeps the HV on S10
  await sec.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  const ask = page.getByRole('alertdialog').or(page.getByRole('dialog'));
  await expect(ask).toBeVisible();
  await evidence(page, 'TC-001', 2);
  await ask.getByRole('button', { name: /Hủy|Ở lại|Không/ }).first().click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  expect(errors, 'no console / server errors').toEqual([]);
});
