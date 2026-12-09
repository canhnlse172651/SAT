import { expect, test } from '@playwright/test';
import { S10, closeAll, evidence, loginA01, newCtx, newGv, setOwnPassword, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-4.1] [011:AC-4.2] [011:AC-4.4] TC-011 "Đổi mật khẩu" form: fields, live rules, show / hide, 001 messages, "Hủy" keeps the password', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  await setOwnPassword(browser, hv1, 'HocVien2026');
  const { page } = await newCtx(browser);
  await page.goto('/dang-nhap');
  await loginA01(page, hv1.email, 'HocVien2026');
  await expect(page).toHaveURL(/\/hv/);
  await page.goto(S10);
  const s10 = page.locator('[data-screen="S10"]');

  // 1. "Đổi mật khẩu" (row with "Các phiên khác sẽ bị đăng xuất")
  const row = s10.getByRole('region', { name: 'Bảo mật' }).getByRole('button', { name: /Đổi mật khẩu/ });
  await expect(row).toContainText('Các phiên khác sẽ bị đăng xuất');
  await row.click();
  const form = page.getByRole('dialog', { name: 'Đổi mật khẩu' });
  await expect(form).toBeVisible();
  const current = form.getByLabel('Mật khẩu hiện tại', { exact: true });
  const fresh = form.getByLabel('Mật khẩu mới', { exact: true });
  const confirm = form.getByLabel('Xác nhận mật khẩu mới', { exact: true });
  for (const f of [current, fresh, confirm]) await expect(f).toHaveAttribute('type', 'password');
  await expect(form.getByRole('button', { name: 'Hiện ký tự đã nhập' })).toHaveCount(3);
  await expect(form.getByRole('button', { name: 'Lưu mật khẩu' })).toBeVisible();
  await expect(form.getByRole('button', { name: 'Hủy', exact: true })).toBeVisible();
  const rules = form.getByRole('list', { name: 'Quy tắc mật khẩu' });
  await expect(rules.getByRole('listitem')).toHaveText([/8–64 ký tự\s*— chưa đạt/, /Có ít nhất một chữ cái và một chữ số\s*— chưa đạt/]);
  // show / hide of each field: a tap on the eye button inside each field shows the typed characters, a second one hides them
  const eyes = form.getByRole('button', { name: 'Hiện ký tự đã nhập' });
  const fields = [current, fresh, confirm];
  for (let k = 0; k < 3; k++) {
    const b = (await eyes.nth(k).boundingBox())!;
    const hit = await page.evaluate(([x, y]) => {
      const e = document.elementFromPoint(x!, y!);
      return e ? `${e.tagName.toLowerCase()}${e.getAttribute('aria-label') ? `[${e.getAttribute('aria-label')}]` : ''}.${e.className}` : 'none';
    }, [b.x + b.width / 2, b.y + b.height / 2]);
    console.log(`[TC-011] element under eye ${k}: ${hit}`);
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await expect.soft(fields[k]!, `eye ${k}: tap shows the characters`).toHaveAttribute('type', 'text', { timeout: 2000 });
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await expect.soft(fields[k]!, `eye ${k}: second tap hides them`).toHaveAttribute('type', 'password', { timeout: 2000 });
  }
  // 2. "abc" in "Mật khẩu mới": the rules are marked while typing
  await fresh.fill('abc');
  await expect(rules.getByRole('listitem')).toHaveText([/8–64 ký tự\s*— chưa đạt/, /Có ít nhất một chữ cái và một chữ số\s*— chưa đạt/]);
  await fresh.fill('abc12345');
  await expect(rules.getByRole('listitem')).toHaveText([/8–64 ký tự\s*— đạt/, /Có ít nhất một chữ cái và một chữ số\s*— đạt/]);
  await fresh.fill('abc');
  await form.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(fresh).toHaveAccessibleDescription(/Mật khẩu phải có 8–64 ký tự, gồm ít nhất một chữ cái và một chữ số\./);
  await evidence(page, 'TC-011', 1);

  // 3. wrong current password, valid new one, different confirmation
  await current.fill('SaiMatKhau99');
  await fresh.fill('MoiMoi2026');
  await confirm.fill('KhacHan2026');
  await form.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(confirm).toHaveAccessibleDescription(/Mật khẩu xác nhận không khớp\./);
  await evidence(page, 'TC-011', 2);
  await confirm.fill('MoiMoi2026');
  await form.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(current).toHaveAccessibleDescription(/Mật khẩu hiện tại không đúng\./);
  await evidence(page, 'TC-011', 3);
  // the new one equal to the current one (001 rule)
  await current.fill('HocVien2026');
  await fresh.fill('HocVien2026');
  await confirm.fill('HocVien2026');
  await form.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(fresh).toHaveAccessibleDescription(/Mật khẩu mới phải khác mật khẩu hiện tại\./);
  await evidence(page, 'TC-011', 4);

  // 4. "Hủy", open again: empty fields; the old password still signs in
  await current.fill('HocVien2026');
  await fresh.fill('MoiMoi2026');
  await confirm.fill('MoiMoi2026');
  await form.getByRole('button', { name: 'Hủy', exact: true }).click();
  await expect(form).toHaveCount(0);
  await row.click();
  await expect(form.getByLabel('Mật khẩu hiện tại', { exact: true })).toHaveValue('');
  await expect(form.getByLabel('Mật khẩu mới', { exact: true })).toHaveValue('');
  await expect(form.getByLabel('Xác nhận mật khẩu mới', { exact: true })).toHaveValue('');
  await evidence(page, 'TC-011', 5);
  const other = await newCtx(browser);
  await other.page.goto('/dang-nhap');
  await loginA01(other.page, hv1.email, 'HocVien2026');
  await expect(other.page).toHaveURL(/\/hv/);
  await expect(other.page).not.toHaveURL(/dang-nhap/);
});
